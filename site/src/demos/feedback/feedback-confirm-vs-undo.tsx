import { useRef, useState, type KeyboardEvent } from "react";
import "./feedback-confirm-vs-undo.css";
import { Icon } from "../kit/Icon";
import { AppShell, Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";
import { DrainBar, useCountdown, useTimeouts } from "./fb-shared";

const LIST = ISSUES.slice(0, 7);

function Sidebar({ view, onView, archivedCount }: { view: string; onView?: (v: string) => void; archivedCount?: number }) {
  return (
    <>
      <div className="dk-navsection">Halcyon Labs</div>
      <button className="dk-navitem" aria-current={view === "issues" ? "page" : undefined} onClick={() => onView?.("issues")}>
        <Icon name="list" size={16} /> Issues
      </button>
      <button className="dk-navitem">
        <Icon name="inbox" size={16} /> Inbox
      </button>
      {archivedCount !== undefined && (
        <button className="dk-navitem" aria-current={view === "archived" ? "page" : undefined} onClick={() => onView?.("archived")}>
          <Icon name="archive" size={16} /> Archived
          {archivedCount > 0 && <span className="dk-badge cvu-count">{archivedCount}</span>}
        </button>
      )}
    </>
  );
}

function Row({
  issue,
  onArchive,
  leaving,
  flash,
  btnRef,
}: {
  issue: Issue;
  onArchive: (viaKeyboard: boolean) => void;
  leaving?: boolean;
  flash?: boolean;
  btnRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <li className={`cvu-rowwrap ${leaving ? "is-leaving" : ""}`}>
      <div className="cvu-clip">
      <div className={`cvu-row ${flash ? "is-flash" : ""}`}>
        <StatusDot status={issue.status} />
        <span className="dk-mono dk-faint cvu-key">{issue.key}</span>
        <span className="dk-truncate dk-grow">{issue.title}</span>
        <Avatar id={issue.assignee} size={20} />
        <button
          ref={btnRef}
          className="dk-btn dk-btn--ghost cvu-archive"
          onClick={(e) => onArchive(e.detail === 0)}
          aria-label={`Archive ${issue.key}`}
        >
          <Icon name="archive" size={15} /> Archive
        </button>
      </div>
      </div>
    </li>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [archived, setArchived] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const noteTimer = useRef<number | undefined>(undefined);

  const doArchive = () => {
    if (!confirming) return;
    const next = [...archived, confirming];
    setArchived(next);
    setConfirming(null);
    window.clearTimeout(noteTimer.current);
    setNote(
      next.length >= 3
        ? `${next.length} dialogs, ${next.length} reflexive Enters. Which issues did you just archive? There's no undo to find out.`
        : `${confirming} is gone. No undo, no Archived view.`,
    );
    noteTimer.current = later(() => setNote(null), 4200);
  };

  const rows = LIST.filter((i) => !archived.includes(i.key));
  return (
    <div className="cvu" style={{ height: "100%" }}>
      <AppShell sidebar={<Sidebar view="issues" />} header={<h3 className="cvu-h">Issues</h3>}>
        <ul className="cvu-list">
          {rows.map((i) => (
            <Row key={i.key} issue={i} onArchive={() => setConfirming(i.key)} />
          ))}
          {rows.length === 0 && <li className="cvu-empty dk-muted">No issues.</li>}
        </ul>
      </AppShell>
      {confirming && (
        <div className="dk-backdrop">
          <div className="dk-dialog cvu-baddlg" role="dialog" aria-label="Are you sure?">
            <h3>Are you sure?</h3>
            <p className="dk-muted">This action cannot be undone.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setConfirming(null)}>
                No
              </button>
              {/* Yes is auto-focused: Enter confirms without reading. */}
              <button className="dk-btn dk-btn--primary" autoFocus onClick={doArchive}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const TOAST_MS = 8000;

export function Good() {
  const [archived, setArchived] = useState<string[]>([]); // stack, last = most recent
  const [leaving, setLeaving] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [toast, setToast] = useState<{ key: string; n: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState("issues");
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const btns = useRef(new Map<string, HTMLButtonElement>());
  const rootRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  useCountdown(toast ? toast.n : null, TOAST_MS, paused, () => {
    setToast(null);
    setPaused(false);
  });

  const archive = (key: string, viaKeyboard: boolean) => {
    if (leaving) return;
    const visible = LIST.filter((i) => !archived.includes(i.key));
    const idx = visible.findIndex((i) => i.key === key);
    const nextKey = (visible[idx + 1] ?? visible[idx - 1])?.key;
    setLeaving(key);
    later(() => {
      setArchived((a) => [...a, key]);
      setLeaving(null);
      setToast({ key, n: ++seq.current });
      // Keyboard users continue down the list; pointer users keep focus on the app so ⌘Z works.
      if (viaKeyboard && nextKey) btns.current.get(nextKey)?.focus({ preventScroll: true });
      else rootRef.current?.focus({ preventScroll: true });
    }, 200);
  };

  const restore = (key: string, via: string) => {
    setArchived((a) => a.filter((k) => k !== key));
    setToast(null);
    setPaused(false);
    setFlash(key);
    setNote(`${key} restored in place ${via}.`);
    later(() => setFlash((f) => (f === key ? null : f)), 1600);
    later(() => setNote(null), 2600);
  };

  const undoLast = (via: string) => {
    const key = archived[archived.length - 1];
    if (!key) return;
    setView("issues");
    restore(key, via);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undoLast("with ⌘Z");
    }
  };

  const rows = LIST.filter((i) => !archived.includes(i.key));
  const toastIssue = toast ? LIST.find((i) => i.key === toast.key) : undefined;
  const archivedIssues = [...archived].reverse().map((k) => LIST.find((i) => i.key === k)!);

  return (
    <div className="cvu" ref={rootRef} tabIndex={-1} onKeyDown={onKeyDown} style={{ height: "100%", outline: "none" }}>
      <AppShell
        sidebar={<Sidebar view={view} onView={setView} archivedCount={archived.length} />}
        header={
          <>
            <h3 className="cvu-h">{view === "issues" ? "Issues" : "Archived"}</h3>
            {view === "issues" && <span className="dk-faint dk-small cvu-kbdhint">⌘Z undoes the last archive</span>}
          </>
        }
      >
        {view === "issues" ? (
          <ul className="cvu-list">
            {rows.map((i) => (
              <Row
                key={i.key}
                issue={i}
                leaving={leaving === i.key}
                flash={flash === i.key}
                onArchive={(kb) => archive(i.key, kb)}
                btnRef={(el) => {
                  if (el) btns.current.set(i.key, el);
                  else btns.current.delete(i.key);
                }}
              />
            ))}
            {rows.length === 0 && (
              <li className="cvu-empty">
                <Icon name="check" size={20} />
                <span>Inbox zero for issues. Archived items are in Archived for 30 days.</span>
              </li>
            )}
          </ul>
        ) : (
          <div className="cvu-archived">
            <p className="dk-faint dk-small cvu-archnote">Archived issues are kept for 30 days, then deleted.</p>
            {archivedIssues.length === 0 ? (
              <div className="cvu-empty">
                <Icon name="archive" size={20} />
                <span>Nothing archived yet.</span>
              </div>
            ) : (
              <ul className="cvu-list">
                {archivedIssues.map((i) => (
                  <li key={i.key} className="cvu-row">
                    <StatusDot status={i.status} />
                    <span className="dk-mono dk-faint cvu-key">{i.key}</span>
                    <span className="dk-truncate dk-grow">{i.title}</span>
                    <span className="dk-faint dk-small">30 days left</span>
                    <button className="dk-btn" onClick={() => restore(i.key, "from Archived")}>
                      <Icon name="undo" size={14} /> Restore
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </AppShell>

      {toast && toastIssue && (
        <div
          key={toast.n}
          className="cvu-toast"
          role="status"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <Icon name="archive" size={15} />
          <span className="cvu-toast__msg">
            Archived <b>{toastIssue.key}</b> <span className="cvu-toast__title">“{toastIssue.title}”</span>
          </span>
          <button className="cvu-toast__undo" onClick={() => undoLast("from the toast")}>
            Undo <kbd>⌘Z</kbd>
          </button>
          <DrainBar ms={TOAST_MS} paused={paused} />
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Archive three issues as fast as you can, then try to get the first one back.",
  height: 440,
};
