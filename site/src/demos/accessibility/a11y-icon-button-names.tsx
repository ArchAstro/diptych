import "./a11y-icon-button-names.css";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { SRStrip, readAll, useScreenReader } from "./_shared";

interface Comment {
  id: string;
  author: string;
  ago: string;
  body: string;
}

const COMMENTS: Comment[] = [
  { id: "c1", author: "tomas", ago: "2h", body: "The symbol comes from the workspace locale, not the invoice currency. Fix incoming." },
  { id: "c2", author: "mina", ago: "1h", body: "Can we add a regression test with a EUR invoice from a US workspace?" },
  { id: "c3", author: "priya", ago: "20m", body: "Reproduced on staging with GBP too." },
];

const MENU_ITEMS = ["Copy link", "Pin to top", "Report"];

/** Plays a read-all transcript into the screen reader strip, one phrase at a time. */
function useReader(say: (t: string, tone?: "normal" | "warn" | "live" | "silent") => void) {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  return (el: Element | null) => {
    if (!el) return;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = readAll(el).map((line, i) => window.setTimeout(() => say(line.text, line.warn ? "warn" : "normal"), i * 520));
  };
}

function useComments() {
  const [list, setList] = useState(COMMENTS);
  const [editing, setEditing] = useState<string | null>(null);
  const removed = useRef<{ c: Comment; i: number } | null>(null);
  const remove = (id: string) => {
    const i = list.findIndex((c) => c.id === id);
    removed.current = { c: list[i], i };
    setList(list.filter((c) => c.id !== id));
  };
  const undo = () => {
    const r = removed.current;
    if (!r) return;
    setList((l) => [...l.slice(0, r.i), r.c, ...l.slice(r.i)]);
    removed.current = null;
  };
  const save = (id: string, body: string) => {
    setList((l) => l.map((c) => (c.id === id ? { ...c, body } : c)));
    setEditing(null);
  };
  return { list, editing, setEditing, remove, undo, save };
}

function CardBody({ c, editing, onSave, onCancel }: { c: Comment; editing: boolean; onSave: (b: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(c.body);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing) {
      setDraft(c.body);
      ref.current?.focus();
    }
  }, [editing, c.body]);
  if (!editing) return <p className="ib-text">{c.body}</p>;
  return (
    <div className="dk-col">
      <textarea ref={ref} className="dk-input" rows={2} aria-label="Edit comment" value={draft} onChange={(e) => setDraft(e.target.value)} />
      <div className="dk-row">
        <button type="button" className="dk-btn dk-btn--primary" onClick={() => onSave(draft)}>
          Save
        </button>
        <button type="button" className="dk-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function Meta({ c }: { c: Comment }) {
  const p = person(c.author);
  return (
    <>
      <span aria-hidden="true">
        <Avatar p={p} size={24} />
      </span>
      <span className="ib-author">{p.name}</span>
      <span className="dk-faint dk-small">{c.ago}</span>
    </>
  );
}

/* ── Bad: div + raw SVG "buttons" ────────────────────────────────────────── */

const RAW: Record<string, string> = {
  edit: "M12.5 4.5 15.5 7.5 7 16H4v-3Z",
  trash: "M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6",
  more: "M4.5 10h.01M10 10h.01M15.5 10h.01",
};

function RawSvg({ d }: { d: string }) {
  // No aria-hidden, no title: exposed as an unnamed image.
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const firstCard = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const read = useReader(sr.say);
  const toast = useToast();
  const cm = useComments();
  const [menu, setMenu] = useState<string | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const tabbed = useRef(false);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 3000);
    return () => window.clearTimeout(t);
  }, [note]);

  return (
    <div
      ref={rootRef}
      className="ib-root"
      tabIndex={-1}
      onKeyDown={(e) => {
        tabbed.current = e.key === "Tab";
      }}
      onFocus={(e) => {
        if (tabbed.current && (e.target as HTMLElement).classList.contains("ib-reply")) {
          setNote("Tab skipped the edit, delete and more icons. Divs can’t take focus.");
        }
        tabbed.current = false;
      }}
      onClick={() => setMenu(null)}
    >
      <div className="ib-stage">
        <div className="ib-head">
          <span className="dk-mono dk-faint">REL-142</span>
          <span className="dk-truncate">Invoice PDF renders wrong currency symbol</span>
        </div>
        <div className="ib-list">
          {cm.list.map((c, i) => (
            <div key={c.id} ref={i === 0 ? firstCard : undefined} className="dk-card ib-card">
              <div className="ib-top">
                <Meta c={c} />
                <span className="dk-grow" />
                <div className="ib-actions">
                  <div className="ib-icon" data-sr-clickable onClick={() => cm.setEditing(c.id)}>
                    <RawSvg d={RAW.edit} />
                  </div>
                  <div
                    className="ib-icon"
                    data-sr-clickable
                    title="Delete"
                    onClick={() => {
                      cm.remove(c.id);
                      toast.show(
                        <>
                          Comment deleted <button onClick={cm.undo}>Undo</button>
                        </>,
                      );
                    }}
                  >
                    <RawSvg d={RAW.trash} />
                  </div>
                  <div
                    className="ib-icon"
                    data-sr-clickable
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenu(menu === c.id ? null : c.id);
                    }}
                  >
                    <RawSvg d={RAW.more} />
                  </div>
                  {menu === c.id && (
                    <div className="dk-menu ib-menu">
                      {MENU_ITEMS.map((m) => (
                        <div key={m} className="dk-menu__item" onClick={() => toast.show(m === "Copy link" ? "Link copied" : `${m}: done`)}>
                          {m}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <CardBody c={c} editing={cm.editing === c.id} onSave={(b) => cm.save(c.id, b)} onCancel={() => cm.setEditing(null)} />
              <button type="button" className="ib-reply">
                Reply
              </button>
            </div>
          ))}
        </div>
        {note && <Note tone="bad">{note}</Note>}
        {toast.node}
      </div>
      <SRStrip
        lines={sr.lines}
        empty="Press Tab to reach the icons, or read the first comment aloud."
        action={
          <button type="button" className="a11y-btn-dark" onClick={() => read(firstCard.current)}>
            Read comment
          </button>
        }
      />
    </div>
  );
}

/* ── Good: <button aria-label> + matching tooltip, real menu button ───────── */

function IconButton({ label, icon, onClick, btnRef, ...rest }: {
  label: string;
  icon: string;
  onClick: () => void;
  btnRef?: RefObject<HTMLButtonElement | null>;
  "aria-haspopup"?: "menu";
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  danger?: boolean;
}) {
  const { danger, ...aria } = rest;
  return (
    <button ref={btnRef} type="button" className={`ib-btn ${danger ? "ib-btn--danger" : ""}`} aria-label={label} onClick={onClick} {...aria}>
      <Icon name={icon} size={16} />
      <span className="ib-tip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

function GoodMenu({ id, onPick, onClose }: { id: string; onPick: (m: string) => void; onClose: (refocus: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, []);
  const onKeyDown = (e: KeyboardEvent) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      items[(n + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose(true);
    } else if (e.key === "Tab") onClose(false);
  };
  return (
    <div ref={ref} id={id} className="dk-menu ib-menu" role="menu" aria-label="More actions" onKeyDown={onKeyDown}>
      {MENU_ITEMS.map((m) => (
        <button key={m} type="button" role="menuitem" tabIndex={-1} className="dk-menu__item" onClick={() => onPick(m)}>
          {m}
        </button>
      ))}
    </div>
  );
}

function GoodCard({ c, cm, toast, cardRef }: {
  c: Comment;
  cm: ReturnType<typeof useComments>;
  toast: ReturnType<typeof useToast>;
  cardRef?: RefObject<HTMLElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const menuId = `ib-menu-${c.id}`;
  const p = person(c.author);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!moreRef.current?.parentElement?.contains(t)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <article ref={cardRef} className="dk-card ib-card" aria-label={`Comment by ${p.name}`}>
      <div className="ib-top">
        <Meta c={c} />
        <span className="dk-grow" />
        <div className="ib-actions">
          <IconButton label="Edit comment" icon="edit" btnRef={editRef} onClick={() => cm.setEditing(c.id)} />
          <IconButton
            label="Delete comment"
            icon="trash"
            danger
            onClick={() => {
              cm.remove(c.id);
              toast.show(
                <>
                  Comment deleted <button onClick={cm.undo}>Undo</button>
                </>,
              );
            }}
          />
          <IconButton
            label="More actions"
            icon="more-h"
            btnRef={moreRef}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onClick={() => setOpen((o) => !o)}
          />
          {open && (
            <GoodMenu
              id={menuId}
              onPick={(m) => {
                setOpen(false);
                moreRef.current?.focus();
                toast.show(m === "Copy link" ? "Link copied" : `${m}: done`);
              }}
              onClose={(refocus) => {
                setOpen(false);
                if (refocus) moreRef.current?.focus();
              }}
            />
          )}
        </div>
      </div>
      <CardBody
        c={c}
        editing={cm.editing === c.id}
        onSave={(b) => {
          cm.save(c.id, b);
          window.requestAnimationFrame(() => editRef.current?.focus());
        }}
        onCancel={() => {
          cm.setEditing(null);
          window.requestAnimationFrame(() => editRef.current?.focus());
        }}
      />
      <button type="button" className="ib-reply">
        Reply
      </button>
    </article>
  );
}

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const firstCard = useRef<HTMLElement>(null);
  const sr = useScreenReader(rootRef);
  const read = useReader(sr.say);
  const toast = useToast();
  const cm = useComments();

  return (
    <div ref={rootRef} className="ib-root ib-good" tabIndex={-1}>
      <div className="ib-stage">
        <div className="ib-head">
          <span className="dk-mono dk-faint">REL-142</span>
          <span className="dk-truncate">Invoice PDF renders wrong currency symbol</span>
        </div>
        <div className="ib-list">
          {cm.list.map((c, i) => (
            <GoodCard key={c.id} c={c} cm={cm} toast={toast} cardRef={i === 0 ? firstCard : undefined} />
          ))}
        </div>
        {toast.node}
      </div>
      <SRStrip
        lines={sr.lines}
        empty="Press Tab to reach the icons, or read the first comment aloud."
        action={
          <button type="button" className="a11y-btn-dark" onClick={() => read(firstCard.current)}>
            Read comment
          </button>
        }
      />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press Tab to reach the icon buttons, then click “Read comment”.",
  height: 460,
};
