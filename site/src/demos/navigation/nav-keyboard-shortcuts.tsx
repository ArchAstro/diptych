import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import "./nav-keyboard-shortcuts.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { PEOPLE, person, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const MOD = IS_MAC ? "⌘" : "Ctrl";
const STATUSES: Status[] = ["Backlog", "Todo", "In progress", "In review", "Done"];

interface IssueState {
  assignee: string;
  status: Status;
  archived: boolean;
  trashed: boolean;
  comments: string[];
}
const INIT: IssueState = { assignee: "tomas", status: "In progress", archived: false, trashed: false, comments: [] };

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
}

function useFocusWithin() {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  return {
    ref,
    focused,
    handlers: {
      onFocus: () => setFocused(true),
      onBlur: (e: FocusEvent<HTMLDivElement>) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false),
    },
  };
}

function Chip({ focused, onClick }: { focused: boolean; onClick: () => void }) {
  if (focused) return null;
  return (
    <button className="ksc-chip" tabIndex={-1} onClick={onClick}>
      Click inside the demo, then use your keyboard
    </button>
  );
}

function Banner({ s, onRestore }: { s: IssueState; onRestore: () => void }) {
  if (!s.archived && !s.trashed) return null;
  return (
    <div className="ksc-banner">
      <Icon name={s.trashed ? "trash" : "archive"} size={14} />
      <span className="dk-grow">{s.trashed ? "This issue is in the trash." : "This issue is archived."}</span>
      <button className="dk-btn" onClick={onRestore}>{s.trashed ? "Restore" : "Unarchive"}</button>
    </div>
  );
}

function IssueBody({
  s,
  toolbar,
  draft,
  setDraft,
  onComment,
  commentKeyDown,
}: {
  s: IssueState;
  toolbar: ReactNode;
  draft: string;
  setDraft: (v: string) => void;
  onComment: () => void;
  commentKeyDown?: (e: RKeyboardEvent<HTMLTextAreaElement>) => void;
}) {
  return (
    <div className="ksc-body">
      <h3 className="ksc-title">Invoice PDF renders wrong currency symbol</h3>
      {toolbar}
      <div className="ksc-props dk-small dk-muted">
        <span className="dk-row"><StatusDot status={s.status} /> {s.status}</span>
        <span className="dk-row"><Avatar id={s.assignee} size={18} /> {person(s.assignee).name}</span>
        <span className="dk-badge dk-badge--danger">bug</span>
      </div>
      <p className="ksc-desc">Switching a USD workspace to EUR still prints “$” on the generated PDF. Select this sentence and copy it into your comment.</p>
      {s.comments.map((c, i) => (
        <div key={i} className="ksc-comment">
          <Avatar id="mina" size={20} />
          <span>{c}</span>
        </div>
      ))}
      <div className="ksc-compose">
        <textarea
          className="dk-input"
          rows={2}
          placeholder="Leave a comment…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={commentKeyDown}
        />
        <button className="dk-btn dk-btn--primary" disabled={!draft.trim()} onClick={onComment}>
          Comment
        </button>
      </div>
    </div>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

export function Bad() {
  const [s, setS] = useState<IssueState>(INIT);
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState<"assign" | "more" | null>(null);
  const [pdf, setPdf] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const { ref, focused, handlers } = useFocusWithin();
  const toast = useToast();

  const onKey = (e: RKeyboardEvent) => {
    const typing = isTyping(e.target);
    const where = typing ? " while typing a comment" : "";
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c") {
      e.preventDefault();
      toast.show("Copied issue ID REL-142");
      setNote(`${IS_MAC ? "⌘C" : "Ctrl+C"} was overridden: it copied the issue ID, not your selected text.`);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "e") {
      setS((x) => ({ ...x, archived: true }));
      setNote(<>You pressed “e”{where}, and it archived the issue.</>);
    } else if (e.key === "a") {
      setS((x) => ({ ...x, assignee: "mina" }));
      setNote(<>You pressed “a”{where}, and it reassigned the issue to you.</>);
    } else if (e.key === "#") {
      setS((x) => ({ ...x, trashed: true }));
      setNote(<>You typed “#”{where}, and it moved the issue to the trash.</>);
    }
  };

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !(e.target as HTMLElement).closest(".ksc-menu, .ksc-anchor") && setMenu(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const toolbar = (
    <div className="ksc-toolbar">
      <button className="dk-btn" title="Status"><StatusDot status={s.status} /> Status</button>
      <span className="ksc-anchor">
        <button className="dk-btn" title="Assign" onClick={() => setMenu(menu === "assign" ? null : "assign")}>
          <Icon name="user" size={15} /> Assign
        </button>
        {menu === "assign" && (
          <div className="dk-menu ksc-menu">
            {PEOPLE.map((p) => (
              <button key={p.id} className="dk-menu__item" onClick={() => { setS((x) => ({ ...x, assignee: p.id })); setMenu(null); }}>
                <Avatar p={p} size={18} /> {p.name}
              </button>
            ))}
          </div>
        )}
      </span>
      <button className="dk-btn" title="Labels"><Icon name="hash" size={15} /> Labels</button>
      <span className="ksc-anchor">
        <button className="dk-btn dk-btn--icon" title="More" onClick={() => setMenu(menu === "more" ? null : "more")}>
          <Icon name="more-h" size={16} />
        </button>
        {menu === "more" && (
          <div className="dk-menu ksc-menu ksc-menu--r">
            {["Assign to me", "Copy issue ID", "Copy link", "Archive", "Delete"].map((x) => (
              <button key={x} className="dk-menu__item" onClick={() => { setMenu(null); toast.show(x); }}>{x}</button>
            ))}
          </div>
        )}
      </span>
    </div>
  );

  return (
    <div className="ksc-root" ref={ref} tabIndex={-1} onKeyDown={onKey} {...handlers}>
      <header className="ksc-head">
        <span className="dk-muted">Atlas launch</span>
        <Icon name="chevron-right" size={12} className="dk-faint" />
        <strong className="dk-grow">REL-142</strong>
        <button className="ksc-search"><Icon name="search" size={14} /> Search <span className="ksc-badkey">Ctrl+K</span></button>
        <button className="dk-btn dk-btn--ghost dk-btn--icon" title="Help" onClick={() => setPdf(true)}>
          <Icon name="info" size={16} />
        </button>
      </header>
      <Banner s={s} onRestore={() => setS((x) => ({ ...x, archived: false, trashed: false }))} />
      <IssueBody
        s={s}
        toolbar={toolbar}
        draft={draft}
        setDraft={setDraft}
        onComment={() => {
          setS((x) => ({ ...x, comments: [...x.comments, draft] }));
          setDraft("");
        }}
      />
      {pdf && (
        <div className="dk-backdrop" onMouseDown={() => setPdf(false)}>
          <div className="ksc-pdf" onMouseDown={(e) => e.stopPropagation()}>
            <div className="ksc-pdf__bar">
              <span className="dk-mono dk-truncate">help.relay.test/docs/Relay-Keyboard-Shortcuts-v3.pdf</span>
              <button aria-label="Close" onClick={() => setPdf(false)}><Icon name="x" size={14} /></button>
            </div>
            <div className="ksc-pdf__page">
              <b>Appendix C: Keyboard Shortcuts (rev. 2023)</b>
              <p>The following accelerators are available in the Relay web client. Shortcuts may vary by browser.</p>
              <p>Ctrl+K: Search · E: Archive · A: Assign to me · #: Delete · Ctrl+C: Copy issue ID · G then I: Inbox · ...</p>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className="ksc-pdf__line" style={{ width: `${60 + ((i * 37) % 40)}%` }} />
              ))}
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
      <Chip focused={focused} onClick={() => ref.current?.focus({ preventScroll: true })} />
      {toast.node}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

const SHEET: { area: string; items: [string, string[]][] }[] = [
  { area: "Navigation", items: [["Search / command menu", [MOD, "K"]], ["Go to inbox", ["G", "I"]], ["Go to my issues", ["G", "M"]], ["Show shortcuts", ["?"]]] },
  { area: "Issue", items: [["Assign…", ["A"]], ["Assign to me", ["I"]], ["Change status…", ["S"]], ["Archive", ["E"]], ["Copy issue ID", [MOD, "."]], ["Copy link", [MOD, "⇧", "C"]], ["Delete", [MOD, "⌫"]]] },
  { area: "Editing", items: [["Submit comment", [MOD, "↵"]], ["Bold", [MOD, "B"]], ["Cancel / close", ["Esc"]]] },
];

function Keys({ k, className = "" }: { k: string[]; className?: string }) {
  return (
    <span className={`ksc-keys ${className}`}>
      {k.map((x, i) => (
        <kbd key={i}>{x}</kbd>
      ))}
    </span>
  );
}

function Tip({ label, k, children }: { label: string; k: string[]; children: ReactNode }) {
  return (
    <span className="ksc-tipwrap">
      {children}
      <span className="ksc-tip" role="tooltip">
        {label} <Keys k={k} className="ksc-keys--dark" />
      </span>
    </span>
  );
}

type GMenu = { kind: "assign" | "status" | "more"; via: "mouse" | "key" };

export function Good() {
  const [s, setS] = useState<IssueState>(INIT);
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState<GMenu | null>(null);
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [sheetQ, setSheetQ] = useState("");
  const [palette, setPalette] = useState(false);
  const [palQ, setPalQ] = useState("");
  const [palIdx, setPalIdx] = useState(0);
  const [singleKeys, setSingleKeys] = useState(true);
  const [mouseAssigns, setMouseAssigns] = useState(0);
  const [tipShown, setTipShown] = useState(false);
  const [tip, setTip] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const [typedNoteShown, setTypedNoteShown] = useState(false);
  const { ref, focused, handlers } = useFocusWithin();
  const menuRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !(e.target as HTMLElement).closest(".ksc-menu, .ksc-anchor") && setMenu(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);
  useEffect(() => {
    if (menu) menuRef.current?.focus({ preventScroll: true });
  }, [menu]);

  const restoreFocus = () => ref.current?.focus({ preventScroll: true });
  const archive = () => {
    setS((x) => ({ ...x, archived: true }));
    toast.show(
      <>
        REL-142 archived
        <button onClick={() => { setS((x) => ({ ...x, archived: false })); toast.hide(); }}>Undo</button>
      </>,
    );
  };
  const assign = (id: string, via: "mouse" | "key") => {
    setS((x) => ({ ...x, assignee: id }));
    setMenu(null);
    restoreFocus();
    if (via === "mouse" && !tipShown) {
      const n = mouseAssigns + 1;
      setMouseAssigns(n);
      if (n >= 3) {
        setTip(true);
        setTipShown(true);
      }
    }
  };
  const openMenu = (kind: GMenu["kind"], via: GMenu["via"]) => {
    setActive(0);
    setMenu({ kind, via });
  };

  const actions: { label: string; k: string[]; run: () => void }[] = [
    { label: "Assign…", k: ["A"], run: () => openMenu("assign", "key") },
    { label: "Assign to me", k: ["I"], run: () => assign("mina", "key") },
    { label: "Change status…", k: ["S"], run: () => openMenu("status", "key") },
    { label: "Archive", k: ["E"], run: archive },
    { label: "Copy issue ID", k: [MOD, "."], run: () => toast.show("Copied REL-142") },
    { label: "Copy link", k: [MOD, "⇧", "C"], run: () => toast.show("Copied link to REL-142") },
    { label: "Show keyboard shortcuts", k: ["?"], run: () => setSheet(true) },
  ];

  const onKey = (e: RKeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      setPalette((p) => !p);
      setPalQ("");
      setPalIdx(0);
      return;
    }
    if (mod && e.key === ".") { e.preventDefault(); toast.show("Copied REL-142"); return; }
    if (mod && e.shiftKey && e.key.toLowerCase() === "c") { e.preventDefault(); toast.show("Copied link to REL-142"); return; }
    if (mod || e.altKey || menu || sheet || palette) return; // ⌘C etc. left to the browser
    if (isTyping(e.target)) {
      if (!typedNoteShown && ["a", "e", "s", "i", "#", "?"].includes(e.key)) {
        setTypedNoteShown(true);
        setNote(`You typed “${e.key}” in a text field, so it stayed text. Single-key shortcuts pause while you type.`);
      }
      return;
    }
    if (e.key === "?") { e.preventDefault(); setSheet(true); return; }
    if (!singleKeys) return;
    const k = e.key.toLowerCase();
    if (k === "a") { e.preventDefault(); openMenu("assign", "key"); }
    else if (k === "s") { e.preventDefault(); openMenu("status", "key"); }
    else if (k === "i") { e.preventDefault(); assign("mina", "key"); toast.show("Assigned to you"); }
    else if (k === "e") { e.preventDefault(); archive(); }
  };

  const menuItems: { label: ReactNode; k?: string[]; run: () => void; danger?: boolean }[] =
    menu?.kind === "assign"
      ? PEOPLE.map((p) => ({ label: <><Avatar p={p} size={18} /> {p.name}</>, run: () => assign(p.id, menu.via) }))
      : menu?.kind === "status"
        ? STATUSES.map((st) => ({ label: <><StatusDot status={st} /> {st}</>, run: () => { setS((x) => ({ ...x, status: st })); setMenu(null); restoreFocus(); } }))
        : [
            { label: "Assign to me", k: ["I"], run: () => { assign("mina", "key"); } },
            { label: "Copy issue ID", k: [MOD, "."], run: () => { setMenu(null); toast.show("Copied REL-142"); } },
            { label: "Copy link", k: [MOD, "⇧", "C"], run: () => { setMenu(null); toast.show("Copied link to REL-142"); } },
            { label: "Archive", k: ["E"], run: () => { setMenu(null); archive(); } },
            { label: "Delete…", k: [MOD, "⌫"], danger: true, run: () => { setMenu(null); toast.show("Delete confirmation opened"); } },
          ];

  const menuKey = (e: RKeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % menuItems.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + menuItems.length) % menuItems.length); }
    else if (e.key === "Enter") { e.preventDefault(); menuItems[active]?.run(); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setMenu(null); restoreFocus(); }
  };

  const renderMenu = (kind: GMenu["kind"], right = false) =>
    menu?.kind === kind && (
      <div ref={menuRef} tabIndex={-1} role="menu" className={`dk-menu ksc-menu${right ? " ksc-menu--r" : ""}`} onKeyDown={menuKey}>
        {menuItems.map((m, i) => (
          <button
            key={i}
            role="menuitem"
            tabIndex={-1}
            data-active={i === active}
            className={`dk-menu__item${m.danger ? " dk-menu__item--danger" : ""}`}
            onMouseMove={() => i !== active && setActive(i)}
            onClick={m.run}
          >
            {m.label}
            {m.k && <Keys k={m.k} className="ksc-keys--menu" />}
          </button>
        ))}
      </div>
    );

  const toolbar = (
    <div className="ksc-toolbar">
      <span className="ksc-anchor">
        <Tip label="Change status" k={["S"]}>
          <button className="dk-btn" aria-keyshortcuts="S" onClick={() => (menu?.kind === "status" ? setMenu(null) : openMenu("status", "mouse"))}>
            <StatusDot status={s.status} /> Status
          </button>
        </Tip>
        {renderMenu("status")}
      </span>
      <span className="ksc-anchor">
        <Tip label="Assign" k={["A"]}>
          <button className="dk-btn" aria-keyshortcuts="A" onClick={() => (menu?.kind === "assign" ? setMenu(null) : openMenu("assign", "mouse"))}>
            <Icon name="user" size={15} /> Assign
          </button>
        </Tip>
        {renderMenu("assign")}
      </span>
      <Tip label="Labels" k={["L"]}>
        <button className="dk-btn" aria-keyshortcuts="L"><Icon name="hash" size={15} /> Labels</button>
      </Tip>
      <span className="ksc-anchor">
        <Tip label="More actions" k={[MOD, "K"]}>
          <button className="dk-btn dk-btn--icon" aria-label="More actions" onClick={() => (menu?.kind === "more" ? setMenu(null) : openMenu("more", "mouse"))}>
            <Icon name="more-h" size={16} />
          </button>
        </Tip>
        {renderMenu("more", true)}
      </span>
    </div>
  );

  const palItems = actions.filter((a) => a.label.toLowerCase().includes(palQ.trim().toLowerCase()));
  const sheetGroups = SHEET.map((g) => ({ ...g, items: g.items.filter(([l]) => l.toLowerCase().includes(sheetQ.trim().toLowerCase())) })).filter((g) => g.items.length);

  return (
    <div className="ksc-root ksc-good" ref={ref} tabIndex={-1} onKeyDown={onKey} {...handlers}>
      <header className="ksc-head">
        <span className="dk-muted">Atlas launch</span>
        <Icon name="chevron-right" size={12} className="dk-faint" />
        <strong className="dk-grow">REL-142</strong>
        <button className="ksc-search" onClick={() => { setPalette(true); setPalQ(""); setPalIdx(0); }}>
          <Icon name="search" size={14} /> Search <Keys k={[MOD, "K"]} />
        </button>
        <Tip label="Keyboard shortcuts" k={["?"]}>
          <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Keyboard shortcuts" onClick={() => setSheet(true)}>
            <Icon name="command" size={16} />
          </button>
        </Tip>
      </header>
      <Banner s={s} onRestore={() => setS((x) => ({ ...x, archived: false, trashed: false }))} />
      <IssueBody
        s={s}
        toolbar={toolbar}
        draft={draft}
        setDraft={setDraft}
        onComment={() => {
          setS((x) => ({ ...x, comments: [...x.comments, draft] }));
          setDraft("");
        }}
        commentKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && draft.trim()) {
            e.preventDefault();
            setS((x) => ({ ...x, comments: [...x.comments, draft] }));
            setDraft("");
          }
        }}
      />

      {tip && (
        <div className="ksc-nudge" role="status">
          <Icon name="sparkle" size={14} />
          <span>Tip: press <kbd>A</kbd> to assign</span>
          <button onClick={() => { setTip(false); restoreFocus(); }}>Got it</button>
        </div>
      )}

      {palette && (
        <div className="ksc-layer" onMouseDown={() => { setPalette(false); restoreFocus(); }}>
          <div className="ksc-pal" role="dialog" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()}>
            <input
              autoFocus
              className="ksc-pal__input"
              placeholder="Type a command…"
              value={palQ}
              onChange={(e) => { setPalQ(e.target.value); setPalIdx(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setPalIdx((i) => (i + 1) % Math.max(1, palItems.length)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setPalIdx((i) => (i - 1 + palItems.length) % Math.max(1, palItems.length)); }
                else if (e.key === "Enter") { e.preventDefault(); const a = palItems[palIdx]; setPalette(false); restoreFocus(); a?.run(); }
                else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setPalette(false); restoreFocus(); }
              }}
            />
            <div className="ksc-pal__list">
              {palItems.map((a, i) => (
                <div key={a.label} className="ksc-pal__item" data-active={i === palIdx} onMouseMove={() => setPalIdx(i)} onClick={() => { setPalette(false); restoreFocus(); a.run(); }}>
                  <span className="dk-grow">{a.label}</span>
                  <Keys k={a.k} />
                </div>
              ))}
              {palItems.length === 0 && <div className="dk-pad dk-muted">No commands match.</div>}
            </div>
          </div>
        </div>
      )}

      {sheet && (
        <div className="ksc-layer ksc-layer--dim" onMouseDown={() => { setSheet(false); restoreFocus(); }}>
          <div
            className="ksc-sheet"
            role="dialog"
            aria-label="Keyboard shortcuts"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setSheet(false); restoreFocus(); } }}
          >
            <div className="ksc-sheet__head">
              <h3 className="dk-grow">Keyboard shortcuts</h3>
              <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close" onClick={() => { setSheet(false); restoreFocus(); }}><Icon name="x" size={16} /></button>
            </div>
            <input className="dk-input" autoFocus placeholder="Search shortcuts…" value={sheetQ} onChange={(e) => setSheetQ(e.target.value)} />
            <div className="ksc-sheet__body">
              {sheetGroups.map((g) => (
                <div key={g.area}>
                  <div className="ksc-sheet__area">{g.area}</div>
                  {g.items.map(([l, k]) => (
                    <div key={l} className={`ksc-sheet__row${!singleKeys && k.length === 1 && k[0].length === 1 && k[0] !== "?" ? " is-off" : ""}`}>
                      <span className="dk-grow">{l}</span>
                      <Keys k={k} />
                    </div>
                  ))}
                </div>
              ))}
              {sheetGroups.length === 0 && <div className="dk-muted dk-small">No shortcuts match “{sheetQ}”.</div>}
            </div>
            <label className="ksc-sheet__pref">
              <span className="dk-grow">
                <span className="dk-label">Single-key shortcuts</span>
                <span className="dk-hint" style={{ display: "block" }}>Turn off if you use speech input or press keys by accident.</span>
              </span>
              <button role="switch" aria-checked={singleKeys} className="ksc-switch" onClick={() => setSingleKeys((v) => !v)}>
                <span />
              </button>
            </label>
          </div>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
      <Chip focused={focused} onClick={() => ref.current?.focus({ preventScroll: true })} />
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Type “Great idea” in the comment box, try ⌘C, then press ? (Good: hover Assign, assign by mouse 3×).",
  height: 500,
};
