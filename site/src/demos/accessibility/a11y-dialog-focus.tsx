import "./a11y-dialog-focus.css";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, AppShell, Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { Kbd, SRStrip, nameOf, useScreenReader } from "./_shared";

type Variant = "bad" | "good";

interface LogEntry {
  id: number;
  key: string;
  text: string;
  tone: "in" | "out" | "info";
}

const NAV = ["Inbox", "My issues", "Projects", "Atlas launch", "Billing v2", "Settings"];
const MEMBERS = PEOPLE.slice(0, 4);

function prevent(e: { preventDefault: () => void }) {
  e.preventDefault();
}

/** The project settings page that sits behind the dialog. */
function Page({ onDelete, triggerRef }: { onDelete: () => void; triggerRef: RefObject<HTMLButtonElement | null> }) {
  return (
    <AppShell
      sidebar={
        <>
          <div className="dlg-ws">
            <span className="dlg-ws__logo" aria-hidden="true">H</span>
            Halcyon Labs
          </div>
          {NAV.map((n) => (
            <a key={n} href="#" className="dk-navitem" aria-current={n === "Atlas launch" ? "page" : undefined} onClick={prevent}>
              {n}
            </a>
          ))}
        </>
      }
      header={
        <>
          <span className="dk-muted dk-small">Projects /</span>
          <span className="dk-grow dk-truncate" style={{ fontWeight: 600 }}>
            Atlas launch
          </span>
          <button ref={triggerRef} type="button" className="dk-btn dlg-trigger" onClick={onDelete}>
            <Icon name="trash" size={15} />
            Delete project
          </button>
        </>
      }
    >
      <div className="dlg-body">
        <nav className="dlg-tabs" aria-label="Project">
          {["Overview", "Issues", "Settings"].map((t) => (
            <a key={t} href="#" className="dlg-tab" aria-current={t === "Settings" ? "page" : undefined} onClick={prevent}>
              {t}
            </a>
          ))}
        </nav>
        <section className="dk-card dlg-section">
          <h3 className="dlg-h">General</h3>
          <label className="dk-field">
            <span className="dk-label">Name</span>
            <input className="dk-input" defaultValue="Atlas launch" />
          </label>
          <div className="dlg-grid">
            <label className="dk-field">
              <span className="dk-label">Lead</span>
              <button type="button" className="dk-btn dlg-select">
                <Avatar id="ada" size={18} /> Ada Okafor
                <Icon name="chevron-down" size={14} />
              </button>
            </label>
            <label className="dk-field">
              <span className="dk-label">Target date</span>
              <input className="dk-input" defaultValue="Jan 14, 2027" />
            </label>
          </div>
          <label className="dk-field">
            <span className="dk-label">Description</span>
            <textarea className="dk-input" rows={2} defaultValue="Public launch of the Atlas workspace experience." />
          </label>
          <div>
            <button type="button" className="dk-btn dk-btn--primary">Save changes</button>
          </div>
        </section>
        <section className="dk-card dlg-section">
          <div className="dk-row">
            <h3 className="dlg-h dk-grow">Members</h3>
            <button type="button" className="dk-btn">
              <Icon name="plus" size={14} /> Invite
            </button>
          </div>
          {MEMBERS.map((m) => (
            <div key={m.id} className="dk-row dlg-member">
              <Avatar p={m} size={22} />
              <span className="dk-grow dk-truncate">{m.name}</span>
              <button type="button" className="dk-btn dk-btn--ghost dlg-role">
                {m.role} <Icon name="chevron-down" size={13} />
              </button>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}

function KeyLog({ entries, title }: { entries: LogEntry[]; title: ReactNode }) {
  return (
    <div className="dlg-log" aria-hidden="true">
      <div className="dlg-log__title">{title}</div>
      {entries.length === 0 && <div className="dlg-log__empty">Keys you press appear here.</div>}
      {entries.slice(-4).map((e) => (
        <div key={e.id} className={`dlg-log__row dlg-log__row--${e.tone}`}>
          <Kbd>{e.key}</Kbd>
          <span className="dk-truncate">{e.text}</span>
        </div>
      ))}
    </div>
  );
}

function useLog() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const seq = useRef(0);
  const add = (key: string, text: string, tone: LogEntry["tone"]) =>
    setEntries((p) => [...p, { id: ++seq.current, key, text, tone }].slice(-6));
  return { entries, add, reset: () => setEntries([]) };
}

/* ── Bad: div overlay, focus left behind, Esc ignored, focus lost on close ── */

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [tabs, setTabs] = useState(0);
  const tabsRef = useRef(0);
  const [reached, setReached] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const pendingKey = useRef<string | null>(null);
  const log = useLog();
  const sr = useScreenReader(rootRef);
  const toast = useToast();

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 2600);
    return () => window.clearTimeout(t);
  }, [note]);

  const openModal = () => {
    setOpen(true);
    setTabs(0);
    tabsRef.current = 0;
    setReached(null);
    log.reset();
    log.add("Open", "Dialog shown · focus still on “Delete project”", "out");
    // Real thing: nothing moves, so nothing is announced.
    window.setTimeout(() => sr.say("(silence: focus never moved, so the dialog isn’t announced)", "silent"), 0);
  };

  const close = (how: string) => {
    setOpen(false);
    // The focused button unmounts; focus falls back to the top of the document.
    rootRef.current?.focus();
    rootRef.current?.querySelector(".dk-shell__body")?.scrollTo({ top: 0 });
    log.add(how, "Closed. Focus dropped to the top of the page", "out");
    sr.say("(focus lost: next Tab starts from the top of the page)", "silent");
    setNote("Focus was lost. The next Tab starts back at the top of the page.");
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Tab") {
      pendingKey.current = e.shiftKey ? "⇧Tab" : "Tab";
      tabsRef.current += 1;
      setTabs(tabsRef.current);
    }
    if (e.key === "Escape") {
      log.add("Esc", "Nothing happened", "out");
      setNote("Esc did nothing. The overlay has no key handling.");
    }
  };

  const onFocus = (e: FocusEvent) => {
    if (!open || !pendingKey.current) return;
    const el = e.target as HTMLElement;
    const inside = !!modalRef.current?.contains(el);
    const name = nameOf(el) || el.tagName.toLowerCase();
    log.add(pendingKey.current, inside ? `${name} (in dialog)` : `${name} (behind the dialog)`, inside ? "in" : "out");
    if (inside) setReached((r) => r ?? tabsRef.current);
    pendingKey.current = null;
  };

  return (
    <div ref={rootRef} className="dlg-root" tabIndex={-1} onKeyDown={onKeyDown} onFocus={onFocus}>
      <div className="dlg-stage">
        <Page onDelete={openModal} triggerRef={triggerRef} />
        {open && (
          <div className="dk-backdrop">
            <div ref={modalRef} className="dk-dialog dlg-modal">
              <div className="dlg-modal__title">Delete “Atlas”?</div>
              <p className="dk-muted">
                This permanently deletes the project, its 38 issues and their history. This can’t be undone.
              </p>
              <div className="dlg-modal__foot">
                <button type="button" className="dk-btn" onClick={() => close("Click")}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="dk-btn dk-btn--danger"
                  onClick={() => {
                    close("Click");
                    toast.show("“Atlas” moved to trash");
                  }}
                >
                  Delete project
                </button>
              </div>
              <div className="dlg-modal__x" onClick={() => close("Click")}>
                <Icon name="x" size={16} />
              </div>
            </div>
          </div>
        )}
        {open && (
          <div className={`dlg-counter ${reached !== null ? "dlg-counter--done" : ""}`} aria-hidden="true">
            {reached !== null ? (
              <>Reached the dialog after {reached} Tabs</>
            ) : (
              <>
                <Kbd>Tab</Kbd> × {tabs} · focus is behind the dialog
              </>
            )}
          </div>
        )}
        {open && <KeyLog entries={log.entries} title="Key log" />}
        {note && <Note tone="bad">{note}</Note>}
        {toast.node}
      </div>
      <SRStrip lines={sr.lines} empty="Tab to “Delete project” and press Enter." />
    </div>
  );
}

/* ── Good: dialog semantics, initial focus, trap, Esc, focus return ───────── */

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const pendingKey = useRef<string | null>(null);
  const log = useLog();
  const sr = useScreenReader(rootRef);
  const toast = useToast();

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 2600);
    return () => window.clearTimeout(t);
  }, [note]);

  useEffect(() => {
    if (open) {
      pendingKey.current = "open";
      cancelRef.current?.focus();
    }
  }, [open]);

  const openModal = () => {
    log.reset();
    setOpen(true);
  };

  const close = (how: string, then?: () => void) => {
    setOpen(false);
    pendingKey.current = how;
    // Return focus to the element that opened the dialog (after React removes inert).
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
      then?.();
    });
    setNote("Focus returned to “Delete project”, right where you left off.");
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close("Esc");
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    pendingKey.current = e.shiftKey ? "⇧Tab" : "Tab";
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onFocus = (e: FocusEvent) => {
    const key = pendingKey.current;
    if (!key) return;
    pendingKey.current = null;
    const el = e.target as HTMLElement;
    const name = nameOf(el);
    if (key === "open") log.add("Open", `Dialog opened · focus → ${name}`, "in");
    else if (key === "Esc" || key === "Click") log.add(key, `Closed · focus returned → ${name}`, "info");
    else log.add(key, `${name} (in dialog)`, "in");
  };

  return (
    <div ref={rootRef} className="dlg-root dlg-root--good" tabIndex={-1} onFocus={onFocus}>
      <div className="dlg-stage">
        <div className="dlg-inertable" inert={open}>
          <Page onDelete={openModal} triggerRef={triggerRef} />
        </div>
        {open && (
          <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close("Click")}>
            <dialog
              ref={dialogRef}
              open
              className="dk-dialog dlg-modal dlg-dialog"
              aria-modal="true"
              aria-labelledby="dlg-good-title"
              aria-describedby="dlg-good-desc"
              onKeyDown={onDialogKeyDown}
            >
              <h2 id="dlg-good-title" className="dlg-modal__title">
                Delete “Atlas”?
              </h2>
              <p id="dlg-good-desc" className="dk-muted">
                This permanently deletes the project, its 38 issues and their history. This can’t be undone.
              </p>
              <div className="dlg-modal__foot">
                <button ref={cancelRef} type="button" className="dk-btn" onClick={() => close("Click")}>
                  Cancel
                </button>
                <button type="button" className="dk-btn dk-btn--danger" onClick={() => close("Click", () => toast.show("“Atlas” moved to trash"))}>
                  Delete project
                </button>
              </div>
              <button type="button" className="dlg-modal__x dlg-modal__x--btn" aria-label="Close" onClick={() => close("Click")}>
                <Icon name="x" size={16} />
              </button>
            </dialog>
          </div>
        )}
        {(open || log.entries.length > 0) && <KeyLog entries={log.entries} title="Key log" />}
        {note && !open && <Note tone="good">{note}</Note>}
        {toast.node}
      </div>
      <SRStrip lines={sr.lines} empty="Tab to “Delete project” and press Enter." />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tab to “Delete project”, press Enter, then keep pressing Tab and Esc.",
  height: 500,
};
