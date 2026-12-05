import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./visual-icon-labels.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

type Action = "share" | "comment" | "history" | "export" | "duplicate" | "archive" | "star" | "present" | "settings";

const RESULT: Record<Action, string> = {
  share: "Share link copied",
  comment: "Comment mode on: select text to comment",
  history: "",
  export: "Exported “Atlas launch plan.pdf”",
  duplicate: "Created “Atlas launch plan (copy)”",
  archive: "Document archived",
  star: "",
  present: "Presenting… (press Esc to stop)",
  settings: "Opened document settings",
};

/** Shared doc + task tracker + history panel. Each variant supplies its toolbar. */
function useDoc() {
  const toast = useToast(2200);
  const [clicks, setClicks] = useState(0);
  const [found, setFound] = useState(false);
  const [history, setHistory] = useState(false);
  const [starred, setStarred] = useState(false);
  const [archived, setArchived] = useState(false);
  const run = (a: Action) => {
    if (!found) setClicks((n) => n + 1);
    if (a === "history") {
      setHistory(true);
      setFound(true);
      return;
    }
    if (a === "star") {
      setStarred((s) => !s);
      toast.show(starred ? "Removed from starred" : "Starred");
      return;
    }
    if (a === "archive") setArchived(true);
    toast.show(RESULT[a]);
  };
  return { toast, clicks, found, history, setHistory, starred, archived, setArchived, run };
}

function Page({ d, toolbar, note }: { d: ReturnType<typeof useDoc>; toolbar: ReactNode; note: ReactNode }) {
  return (
    <>
      <div className="vil-task" role="status">
        <span className="vil-task__k">Task</span> Open this doc’s version history
        <span className="vil-task__n">{d.found ? `Found in ${d.clicks} click${d.clicks === 1 ? "" : "s"}` : `${d.clicks} clicks`}</span>
      </div>
      <header className="vil-bar">
        <div className="vil-doc">
          <Icon name="file" size={16} />
          <span className="dk-truncate">Atlas launch plan</span>
        </div>
        {toolbar}
      </header>
      {d.archived && (
        <div className="vil-archived">
          <Icon name="archive" size={14} /> This document is archived.
          <button onClick={() => d.setArchived(false)}>Restore</button>
        </div>
      )}
      <article className="vil-body">
        <h1>Atlas launch plan</h1>
        <div className="vil-by">
          <Avatar id="ada" size={18} /> Ada Okafor · edited 2h ago
        </div>
        <p>Atlas ships the public status page alongside the app. Infrastructure owns probes and the incident pipeline; Design owns the page and copy; Support owns the runbook.</p>
        <p>Out of scope for this release: custom domains and historical uptime charts.</p>
      </article>
      {d.history && (
        <aside className="vil-history" aria-label="Version history">
          <div className="vil-history__h">
            Version history
            <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close history" onClick={() => d.setHistory(false)}>
              <Icon name="x" size={15} />
            </button>
          </div>
          {[
            { who: "ada", when: "Today, 9:12 AM", what: "Current version" },
            { who: "mina", when: "Yesterday, 4:40 PM", what: "Edited scope" },
            { who: "priya", when: "Dec 3, 11:02 AM", what: "Added tracks" },
          ].map((v) => (
            <div key={v.when} className="vil-history__row">
              <Avatar id={v.who} size={20} />
              <div>
                <div className="vil-history__when">{v.when}</div>
                <div className="dk-faint dk-small">{v.what}</div>
              </div>
            </div>
          ))}
        </aside>
      )}
      {d.found && note}
      {d.toast.node}
    </>
  );
}

/* ───────────── Bad: nine mystery icons, three icon sets ───────────── */
const Filled = ({ d }: { d: string }) => (
  <svg width={16} height={16} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <path d={d} />
  </svg>
);
const BAD_ICONS: { a: Action; node: ReactNode }[] = [
  { a: "share", node: <Icon name="share" size={16} stroke={1.1} /> },
  { a: "comment", node: <Filled d="M3 4h14v10H8l-4 3v-3H3Z" /> },
  { a: "history", node: <Icon name="clock" size={16} stroke={2.4} /> },
  { a: "export", node: <Icon name="download" size={16} stroke={1.1} /> },
  { a: "duplicate", node: <Icon name="copy" size={16} stroke={2.4} /> },
  { a: "archive", node: <Filled d="M2 3h16v4H2Zm1 5h14v9H3Zm5 2v2h4v-2Z" /> },
  { a: "star", node: <Icon name="star" size={16} stroke={1.1} /> },
  { a: "present", node: <Filled d="M2 3h16v11H2Zm2 2v7h12V5ZM7 16h6v2H7Z" /> },
  { a: "settings", node: <Icon name="settings" size={16} stroke={2} /> },
];

export function Bad() {
  const d = useDoc();
  return (
    <div className="vil-root vil-bad">
      <Page
        d={d}
        toolbar={
          <div className="vil-bad-icons">
            {BAD_ICONS.map((b) => (
              <button key={b.a} className={`vil-bad-icon${b.a === "star" && d.starred ? " is-on" : ""}`} onClick={() => d.run(b.a)}>
                {b.node}
              </button>
            ))}
          </div>
        }
        note={d.clicks > 1 ? <Note tone="bad">{d.clicks} clicks of trial and error, and some of them did things (archived? exported?).</Note> : null}
      />
    </div>
  );
}

/* ───────────── Good: label what matters, overflow the rest ───────────── */
const MORE: { a: Action; icon: string; label: string; kbd: string }[] = [
  { a: "history", icon: "clock", label: "Version history", kbd: "⌥⌘H" },
  { a: "export", icon: "download", label: "Export as PDF", kbd: "⌘⇧E" },
  { a: "duplicate", icon: "copy", label: "Duplicate", kbd: "⌘D" },
  { a: "archive", icon: "archive", label: "Archive", kbd: "" },
  { a: "settings", icon: "settings", label: "Document settings", kbd: "⌘," },
];

const Monitor = () => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 4h14v9H3ZM7 16.5h6M10 13v3.5" />
  </svg>
);

function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const on = () => {
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setShow(true), 400);
  };
  const off = () => {
    window.clearTimeout(t.current);
    setShow(false);
  };
  return (
    <span className="vil-tip-wrap" onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off}>
      {children}
      {show && (
        <span className="vil-tip" role="tooltip">
          {label}
        </span>
      )}
    </span>
  );
}

export function Good() {
  const d = useDoc();
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".vil-more-menu") && !t.closest(".vil-more")) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onRootKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key.toLowerCase() === "s" && !e.metaKey && !e.ctrlKey && !e.altKey) d.run("star");
    if (e.key === "Escape" && open) {
      setOpen(false);
      moreRef.current?.focus();
    }
  };
  const onMenuKey = (e: KeyboardEvent) => {
    const i = items.current.findIndex((el) => el === document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items.current[(i + (e.key === "ArrowDown" ? 1 : -1) + MORE.length) % MORE.length]?.focus();
    }
  };

  return (
    <div className="vil-root vil-good" tabIndex={-1} onKeyDown={onRootKey}>
      <Page
        d={d}
        toolbar={
          <div className="vil-good-bar">
            <button className="dk-btn dk-btn--ghost" onClick={() => d.run("comment")}>
              <Icon name="message" size={20} stroke={1.5} /> Comment
            </button>
            <button className="dk-btn dk-btn--ghost" onClick={() => d.run("present")}>
              <Monitor /> Present
            </button>
            <Tooltip label="Star · S">
              <button
                className="dk-btn dk-btn--ghost dk-btn--icon vil-star"
                aria-label="Star"
                aria-pressed={d.starred}
                aria-keyshortcuts="S"
                onClick={() => d.run("star")}
              >
                <Icon name="star" size={20} stroke={1.5} />
              </button>
            </Tooltip>
            <div className="vil-more-wrap">
              <Tooltip label="More actions">
                <button
                  ref={moreRef}
                  className="dk-btn dk-btn--ghost dk-btn--icon vil-more"
                  aria-label="More actions"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  onClick={() => setOpen((o) => !o)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setOpen(true);
                      requestAnimationFrame(() => items.current[0]?.focus());
                    }
                  }}
                >
                  <Icon name="more-h" size={20} stroke={2.2} />
                </button>
              </Tooltip>
              {open && (
                <div className="dk-menu vil-more-menu" role="menu" onKeyDown={onMenuKey}>
                  {MORE.map((m, i) => (
                    <button
                      key={m.a}
                      ref={(el) => void (items.current[i] = el)}
                      role="menuitem"
                      className="dk-menu__item"
                      onClick={() => {
                        setOpen(false);
                        d.run(m.a);
                      }}
                    >
                      <Icon name={m.icon} size={16} stroke={1.5} /> {m.label}
                      {m.kbd && <span className="dk-menu__kbd">{m.kbd}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button className="dk-btn dk-btn--primary" onClick={() => d.run("share")}>
              Share
            </button>
          </div>
        }
        note={<Note tone="good">Found by reading, not guessing: “Version history” is a labeled row in More.</Note>}
      />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Do the task in each: open the doc’s version history. Count your clicks.",
  height: 440,
};
