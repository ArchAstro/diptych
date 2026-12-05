import { useRef, useState } from "react";
import "./feedback-toast-error-timing.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ISSUES, PROJECTS, type Priority } from "../kit/data";
import type { DemoModule } from "../registry";
import { DrainBar, Spinner, useCountdown, useTimeouts } from "./fb-shared";

interface Row {
  key: string;
  title: string;
  priority: Priority;
  project: string;
  assignee: string;
  labels: string[];
}
const OTHER = ["billing", "mobile", "infra"];
const ATLAS_AT = new Set([7, 23, 41]);
const ROWS: Row[] = Array.from({ length: 50 }, (_, i) => {
  const base = ISSUES[i % ISSUES.length];
  return {
    key: `REL-${190 - i}`,
    title: base.title,
    priority: base.priority === "Urgent" ? "Urgent" : (["Medium", "Low", "None"] as Priority[])[i % 3],
    project: ATLAS_AT.has(i) ? "atlas" : OTHER[i % 3],
    assignee: base.assignee,
    labels: [],
  };
});
const BLOCKED = new Set(ROWS.filter((r) => r.project === "atlas").map((r) => r.key));
const projName = (id: string) => PROJECTS.find((p) => p.id === id)!.name;

type Action = "priority" | "label";

function useRows() {
  const [rows, setRows] = useState(ROWS);
  const apply = (a: Action) =>
    setRows((rs) =>
      rs.map((r) => {
        if (a === "priority") return BLOCKED.has(r.key) ? r : { ...r, priority: "High" };
        return r.labels.includes("q1") ? r : { ...r, labels: [...r.labels, "q1"] };
      }),
    );
  return { rows, apply };
}

function Header() {
  return (
    <header className="dk-shell__header tet-header">
      <h3 className="tet-h">Issues</h3>
      <span className="dk-faint">· All projects</span>
      <div className="tet-presence" aria-label="Also here: Ada, Tomás, Priya, Sam">
        {["ada", "tomas", "priya", "sam"].map((id) => (
          <Avatar key={id} id={id} size={24} ring="#fff" />
        ))}
      </div>
      <button className="dk-btn">
        <Icon name="share" size={14} /> Share
      </button>
    </header>
  );
}

function BulkBar({ busy, onRun, disabled }: { busy: Action | null; onRun: (a: Action) => void; disabled?: boolean }) {
  return (
    <div className="tet-bulk">
      <span className="tet-check is-on" aria-hidden>
        <Icon name="check" size={12} stroke={2.4} />
      </span>
      <b>50 selected</b>
      <span className="dk-grow" />
      <button className="dk-btn" disabled={!!busy || disabled} onClick={() => onRun("priority")}>
        {busy === "priority" ? <Spinner size={12} /> : <Icon name="arrow-up" size={14} />} Set priority: High
      </button>
      <button className="dk-btn" disabled={!!busy || disabled} onClick={() => onRun("label")}>
        {busy === "label" ? <Spinner size={12} /> : <Icon name="hash" size={14} />} Add label q1
      </button>
    </div>
  );
}

function Table({ rows, showLocks }: { rows: Row[]; showLocks?: boolean }) {
  return (
    <table className="dk-table tet-table">
      <thead>
        <tr>
          <th style={{ width: 28 }} />
          <th>Issue</th>
          <th>Priority</th>
          <th className="tet-proj">Project</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const locked = showLocks && BLOCKED.has(r.key);
          return (
            <tr key={r.key} className={locked ? "tet-locked" : undefined}>
              <td>
                <span className="tet-check is-on" aria-hidden>
                  <Icon name="check" size={12} stroke={2.4} />
                </span>
              </td>
              <td className="tet-title">
                <div className="tet-tcell">
                  <span className="dk-mono dk-faint">{r.key}</span>
                  <span className="dk-truncate">{r.title}</span>
                  {r.labels.map((l) => (
                    <span key={l} className="dk-badge dk-badge--accent">
                      {l}
                    </span>
                  ))}
                </div>
              </td>
              <td>
                {locked ? (
                  <span className="tet-lock">
                    <Icon name="lock" size={13} /> No edit access
                  </span>
                ) : (
                  <span className={`tet-prio tet-prio--${r.priority.toLowerCase()}`}>{r.priority}</span>
                )}
              </td>
              <td className="tet-proj dk-muted">{projName(r.project)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const { rows, apply } = useRows();
  const [busy, setBusy] = useState<Action | null>(null);
  const [toast, setToast] = useState<{ n: number; kind: "err" | "ok" } | null>(null);
  const [fading, setFading] = useState(false);
  const [note, setNote] = useState(false);
  const later = useTimeouts();
  const seq = useRef(0);

  const run = (a: Action) => {
    setBusy(a);
    later(() => {
      setBusy(null);
      apply(a);
      const n = ++seq.current;
      setToast({ n, kind: a === "priority" ? "err" : "ok" });
      setFading(false);
      later(() => setFading((f) => (seq.current === n ? true : f)), 2600);
      later(() => {
        if (seq.current !== n) return;
        setToast(null);
        if (a === "priority") {
          setNote(true);
          later(() => setNote(false), 4200);
        }
      }, 3000);
    }, 800);
  };

  return (
    <div className="tet">
      <Header />
      <BulkBar busy={busy} onRun={run} />
      <div className="tet-body">
        <Table rows={rows} />
      </div>
      {toast && (
        <div className={`tet-badtoast tet-badtoast--${toast.kind} ${fading ? "is-fading" : ""}`} key={toast.n}>
          <Icon name={toast.kind === "err" ? "alert" : "check"} size={15} />
          {toast.kind === "err" ? "Error: 403" : "Success!"}
        </div>
      )}
      {note && <Note tone="bad">It’s gone. Did anything save? Which issues failed, and why? Scroll 50 rows to find out.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const { rows, apply } = useRows();
  const [busy, setBusy] = useState<Action | null>(null);
  const [flag, setFlag] = useState(false);
  const [toast, setToast] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState(false);
  const later = useTimeouts();
  const seq = useRef(0);
  useCountdown(toast, 6000, paused, () => setToast(null));

  const run = (a: Action) => {
    setBusy(a);
    later(() => {
      setBusy(null);
      apply(a);
      if (a === "priority") {
        setToast(null);
        setFlag(true);
      } else {
        setToast(++seq.current);
        setPaused(false);
      }
    }, 800);
  };

  const visible = filter ? rows.filter((r) => BLOCKED.has(r.key)) : rows;
  return (
    <div className="tet">
      <Header />
      {filter ? (
        <div className="tet-bulk tet-filterbar">
          <Icon name="lock" size={14} />
          <span>
            <b>3 issues</b> weren’t updated · you need edit access in Atlas launch
          </span>
          <span className="dk-grow" />
          <button className="dk-btn">Request access</button>
          <button className="dk-btn dk-btn--ghost" onClick={() => setFilter(false)}>
            <Icon name="x" size={14} /> Clear filter
          </button>
        </div>
      ) : (
        <BulkBar busy={busy} onRun={run} />
      )}
      <div className="tet-body">
        <Table rows={visible} showLocks={flag || filter} />
      </div>

      <div className="tet-region" aria-live="polite">
        {flag && (
          <div className="tet-flag" role="status">
            <span className="tet-flag__icon">
              <Icon name="alert" size={16} />
            </span>
            <div className="dk-grow">
              <b>47 of 50 issues updated.</b>
              <p className="dk-muted">3 couldn’t be changed: you don’t have edit access in Project Atlas.</p>
              <div className="dk-row tet-flag__actions">
                <button
                  className="dk-btn"
                  onClick={() => {
                    setFilter(true);
                    setFlag(false);
                  }}
                >
                  View 3 issues
                </button>
                <button className="dk-btn dk-btn--ghost" onClick={() => setFlag(false)}>
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}
        {toast !== null && !flag && (
          <div
            key={toast}
            className="tet-toast"
            role="status"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <Icon name="check" size={15} /> Updated 50 issues
            <DrainBar ms={6000} paused={paused} />
          </div>
        )}
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click “Set priority: High” (3 issues will fail), then try to work out which ones.",
  height: 480,
};
