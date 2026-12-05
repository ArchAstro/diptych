import { useEffect, useRef, useState, type RefObject } from "react";
import "./feedback-long-running-job.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { Spinner, trapKeys, useInterval, useModalFocus, useTimeouts } from "./fb-shared";

const TOTAL = 12400;
const FAIL_AT = 8031;
type View = "issues" | "inbox" | "projects";

function Side({ view, onView, inboxCount }: { view: View; onView?: (v: View) => void; inboxCount?: number }) {
  const item = (v: View, icon: string, label: string, badge?: number) => (
    <button className="dk-navitem" aria-current={view === v ? "page" : undefined} onClick={() => onView?.(v)}>
      <Icon name={icon} size={16} /> {label}
      {badge ? <span className="lrj-badge">{badge}</span> : null}
    </button>
  );
  return (
    <>
      <div className="dk-navsection">Halcyon Labs</div>
      {item("inbox", "inbox", "Inbox", inboxCount)}
      {item("issues", "list", "Issues")}
      {item("projects", "folder", "Projects")}
    </>
  );
}

function Main({ view, inbox, onExport, exportBtn }: { view: View; inbox: string[]; onExport?: () => void; exportBtn?: RefObject<HTMLButtonElement | null> }) {
  if (view === "inbox")
    return (
      <>
        <header className="dk-shell__header">
          <h3 className="lrj-h">Inbox</h3>
        </header>
        <div className="dk-shell__body">
          {inbox.length === 0 ? (
            <div className="lrj-empty">No notifications.</div>
          ) : (
            <ul className="lrj-list">
              {inbox.map((t, i) => (
                <li key={i} className="lrj-row lrj-inboxrow">
                  <span className="lrj-ic">
                    <Icon name="download" size={15} />
                  </span>
                  <div className="dk-grow">
                    <div>{t}</div>
                    <div className="dk-faint dk-small">atlas-launch-issues.csv · 2.1 MB</div>
                  </div>
                  <button className="dk-btn">Download</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </>
    );
  if (view === "projects")
    return (
      <>
        <header className="dk-shell__header">
          <h3 className="lrj-h">Projects</h3>
        </header>
        <div className="dk-shell__body">
          <ul className="lrj-list">
            {PROJECTS.map((p) => (
              <li key={p.id} className="lrj-row">
                <span className="lrj-swatch" style={{ background: `oklch(0.7 0.13 ${p.color})` }} />
                <span className="dk-grow">{p.name}</span>
                <span className="dk-faint dk-small">{p.id === "atlas" ? "12,400 issues" : "—"}</span>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  return (
    <>
      <header className="dk-shell__header">
        <h3 className="lrj-h">Atlas launch</h3>
        <span className="dk-faint dk-small">12,400 issues</span>
        <span className="dk-grow" />
        <button ref={exportBtn} className="dk-btn" onClick={onExport}>
          <Icon name="download" size={14} /> Export
        </button>
      </header>
      <div className="dk-shell__body">
        <ul className="lrj-list">
          {ISSUES.map((i) => (
            <li key={i.key} className="lrj-row lrj-issue" tabIndex={0}>
              <StatusDot status={i.status} />
              <span className="dk-mono dk-faint lrj-key">{i.key}</span>
              <span className="dk-truncate dk-grow">{i.title}</span>
              <Avatar id={i.assignee} size={20} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function ExportDialog({
  onCancel,
  onExport,
  good,
}: {
  onCancel: () => void;
  onExport: (fail: boolean) => void;
  good?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const [fail, setFail] = useState(false);
  useModalFocus(!!good, ref, primary);
  return (
    <div className="dk-backdrop" onMouseDown={(e) => good && e.target === e.currentTarget && onCancel()}>
      <div
        ref={ref}
        className="dk-dialog lrj-dlg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lrj-dlg-t"
        onKeyDown={good ? (e) => trapKeys(e, ref.current, onCancel) : undefined}
      >
        <h3 id="lrj-dlg-t">Export Atlas launch</h3>
        <div className="lrj-opts">
          <label className="lrj-opt is-on">
            <input type="radio" name="fmt" defaultChecked /> CSV
          </label>
          <label className="lrj-opt">
            <input type="radio" name="fmt" /> JSON
          </label>
        </div>
        <p className="dk-muted dk-small">12,400 rows · usually takes about 2 minutes.</p>
        {good && (
          <p className="dk-small lrj-reassure">
            <Icon name="info" size={14} /> You can keep working. We’ll also email you the link, so it’s fine to close this tab.
          </p>
        )}
        <div className="dk-row">
          {good && (
            <label className="lrj-demo">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Demo: fail midway
            </label>
          )}
          <span className="dk-grow" />
          <button className="dk-btn" onClick={onCancel}>
            Cancel
          </button>
          <button ref={primary} className="dk-btn dk-btn--primary" autoFocus={!good} onClick={() => onExport(fail)}>
            Export
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

const BAD_MS = 14000;

export function Bad() {
  const [view, setView] = useState<View>("issues");
  const [dialog, setDialog] = useState(false);
  const [locked, setLocked] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();

  const start = () => {
    setDialog(false);
    setLocked(true);
    later(() => setNote("No percentage, no cancel, no ETA. Around here most people reload — which kills the export."), 5000);
    later(() => setNote(null), 10000);
    later(() => {
      setLocked(false);
      setNote("Finished (14 s here, ~2 min for real). You couldn’t touch the app the whole time.");
      later(() => setNote(null), 4000);
    }, BAD_MS);
  };

  return (
    <div className="lrj">
      <div className="dk-shell">
        <aside className="dk-shell__side lrj-side">
          <Side view={view} onView={setView} />
        </aside>
        <div className="dk-shell__main">
          <Main view={view} inbox={[]} onExport={() => setDialog(true)} />
        </div>
      </div>
      {dialog && <ExportDialog onCancel={() => setDialog(false)} onExport={start} />}
      {locked && (
        <div className="lrj-lock" role="alert" aria-busy="true">
          <Spinner size={28} />
          <span>Loading…</span>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const GOOD_MS = 8000;
type Job = { state: "running" | "done" | "failed" | "canceled"; rows: number; fail: boolean; n: number };

export function Good() {
  const [view, setView] = useState<View>("issues");
  const [dialog, setDialog] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [inbox, setInbox] = useState<string[]>([]);
  const [unread, setUnread] = useState(0);
  const exportBtn = useRef<HTMLButtonElement>(null);
  const later = useTimeouts();
  const seq = useRef(0);

  useInterval(
    () => {
      setJob((j) => {
        if (!j || j.state !== "running") return j;
        const step = (TOTAL / (GOOD_MS / 120)) * (0.7 + Math.random() * 0.6);
        const rows = Math.min(TOTAL, Math.round(j.rows + step));
        if (j.fail && rows >= FAIL_AT) return { ...j, rows: FAIL_AT, state: "failed" };
        if (rows >= TOTAL) return { ...j, rows: TOTAL, state: "done" };
        return { ...j, rows };
      });
    },
    job?.state === "running" ? 120 : null,
  );

  // Delivery: when a job finishes, drop an inbox item and let the "ready" chip linger 9 s.
  const doneN = job?.state === "done" ? job.n : null;
  useEffect(() => {
    if (doneN == null) return;
    setInbox((x) => ["Your export is ready (expires in 7 days)", ...x]);
    setUnread((u) => u + 1);
    const t = window.setTimeout(() => setJob((cur) => (cur && cur.n === doneN && cur.state === "done" ? null : cur)), 9000);
    return () => window.clearTimeout(t);
  }, [doneN]);

  const start = (fail: boolean) => {
    setDialog(false);
    setJob({ state: "running", rows: 0, fail, n: ++seq.current });
  };
  const pct = job ? Math.floor((job.rows / TOTAL) * 100) : 0;

  return (
    <div className="lrj">
      <div className="dk-shell">
        <aside className="dk-shell__side lrj-side">
          <Side
            view={view}
            inboxCount={unread}
            onView={(v) => {
              setView(v);
              if (v === "inbox") setUnread(0);
            }}
          />
        </aside>
        <div className="dk-shell__main">
          <Main view={view} inbox={inbox} onExport={() => setDialog(true)} exportBtn={exportBtn} />
        </div>
      </div>
      {dialog && <ExportDialog good onCancel={() => setDialog(false)} onExport={start} />}

      <div className="lrj-jobs" aria-live="polite">
        {job?.state === "running" && (
          <div className="lrj-chip" role="status">
            <Spinner size={13} />
            <div className="dk-grow lrj-chip__txt">
              <div className="dk-truncate">
                <b>Exporting Atlas launch</b> · {job.rows.toLocaleString("en-US")} / {TOTAL.toLocaleString("en-US")} rows · {pct}%
              </div>
              <div className="lrj-bar">
                <span style={{ transform: `scaleX(${job.rows / TOTAL})` }} />
              </div>
            </div>
            <button
              className="lrj-chip__btn"
              onClick={() => {
                setJob({ ...job, state: "canceled" });
                later(() => setJob((j) => (j?.state === "canceled" ? null : j)), 2500);
              }}
            >
              Cancel
            </button>
          </div>
        )}
        {job?.state === "done" && (
          <div className="lrj-chip lrj-chip--done" role="status">
            <Icon name="check" size={15} />
            <span className="dk-grow">
              <b>Export ready</b> · also in your Inbox
            </span>
            <button className="lrj-chip__btn">
              <Icon name="download" size={13} /> Download
            </button>
            <button className="lrj-chip__x" aria-label="Dismiss" onClick={() => setJob(null)}>
              <Icon name="x" size={13} />
            </button>
          </div>
        )}
        {job?.state === "failed" && (
          <div className="lrj-chip lrj-chip--fail" role="alert">
            <Icon name="alert" size={15} />
            <span className="dk-grow">
              <b>Export failed at row 8,031</b> · connection to storage dropped
            </span>
            <button className="lrj-chip__btn" onClick={() => start(false)}>
              <Icon name="refresh" size={13} /> Retry
            </button>
            <button className="lrj-chip__x" aria-label="Dismiss" onClick={() => setJob(null)}>
              <Icon name="x" size={13} />
            </button>
          </div>
        )}
        {job?.state === "canceled" && (
          <div className="lrj-chip" role="status">
            <Icon name="x" size={14} /> Export canceled
          </div>
        )}
      </div>
      {job?.state === "running" && pct > 20 && pct < 60 && view !== "issues" && (
        <Note tone="good">You navigated away. The export keeps going and the chip follows you.</Note>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Export the project (a “2-minute” job, sped up), then try to keep working while it runs.",
  height: 480,
};
