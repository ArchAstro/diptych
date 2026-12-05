import "./forms-inline-edit.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── data & dates ─────────────────────────────────────────── */

const TODAY = new Date(Date.UTC(2026, 11, 5)); // Sat 5 Dec 2026, the demo's "now"
const CONFLICT_KEY = "REL-136"; // Sam is editing this row at the same time
const SAM_VALUE = "2026-12-22";

interface Row { key: string; title: string; assignee: string; status: string; due: string }

const DUES = ["2026-12-08", "2026-12-11", "2026-12-09", "2026-12-15", "2026-12-12", "2026-12-17", "2026-12-07", "2026-12-19", "2026-12-23", "2026-12-14"];
const ROWS: Row[] = ISSUES.map((i, n) => ({ key: i.key, title: i.title, assignee: i.assignee, status: i.status, due: DUES[n] }));

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const fromIso = (s: string) => new Date(s + "T00:00:00Z");
const show = (s: string) => {
  if (!s) return "—";
  const d = fromIso(s);
  return `${DAYS[d.getUTCDay()][0].toUpperCase()}${DAYS[d.getUTCDay()].slice(1)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()][0].toUpperCase()}${MONTHS[d.getUTCMonth()].slice(1)}`;
};
const dmy = (s: string) => {
  if (!s) return "";
  const d = fromIso(s);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
};
const sortByDue = (rows: Row[]) => [...rows].sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));

function valid(y: number, m: number, d: number) {
  const dt = new Date(Date.UTC(y, m, d));
  return dt.getUTCMonth() === m && dt.getUTCDate() === d ? dt : null;
}

/** Forgiving parser for the good version: 19/12/2026, 19/12, 2026-12-19, 19 Dec, Dec 19, today, tomorrow, fri, next fri. */
function parseGood(raw: string): string | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!s) return null;
  if (s === "today") return iso(TODAY);
  if (s === "tomorrow") return iso(new Date(TODAY.getTime() + 864e5));
  let m = s.match(/^(?:next )?(sun|mon|tue|wed|thu|fri|sat)[a-z]*$/);
  if (m) {
    const target = DAYS.indexOf(m[1]);
    const diff = (target - TODAY.getUTCDay() + 7) % 7 || 7;
    return iso(new Date(TODAY.getTime() + diff * 864e5));
  }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return ((d) => (d ? iso(d) : null))(valid(+m[1], +m[2] - 1, +m[3]));
  m = s.match(/^(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2,4}))?$/);
  if (m) {
    const y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : 2026;
    const d = valid(y, +m[2] - 1, +m[1]);
    return d ? iso(d) : null;
  }
  m = s.match(/^(\d{1,2}) ([a-z]{3})[a-z]*(?: (\d{4}))?$/);
  if (m && MONTHS.includes(m[2])) {
    const d = valid(m[3] ? +m[3] : 2026, MONTHS.indexOf(m[2]), +m[1]);
    return d ? iso(d) : null;
  }
  m = s.match(/^([a-z]{3})[a-z]* (\d{1,2})(?:,? (\d{4}))?$/);
  if (m && MONTHS.includes(m[1])) {
    const d = valid(m[3] ? +m[3] : 2026, MONTHS.indexOf(m[1]), +m[2]);
    return d ? iso(d) : null;
  }
  return null;
}

function Cells({ r }: { r: Row }) {
  const p = person(r.assignee);
  return (
    <>
      <td className="fie-title">
        <span className="dk-faint dk-mono fie-key">{r.key}</span>
        {r.title}
      </td>
      <td>
        <span className="dk-row fie-who"><Avatar p={p} size={18} /> <span className="dk-truncate">{p.name.split(" ")[0]}</span></span>
      </td>
      <td>
        <span className="dk-row fie-status"><StatusDot status={r.status} /> <span className="dk-truncate">{r.status}</span></span>
      </td>
    </>
  );
}

/* ── Bad ──────────────────────────────────────────────────── */

export function Bad() {
  const [rows, setRows] = useState<Row[]>(ROWS);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const commit = () => {
    if (!editing) return;
    const key = editing;
    const v = /^\d{4}-\d{2}-\d{2}$/.test(draft.trim()) ? draft.trim() : "";
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, due: v } : r)));
    setEditing(null);
    if (!v) setNote(`“${draft.trim() || "(empty)"}” was saved as blank, and the row jumped to the bottom of the list.`);
    else setNote(null);
    if (key === CONFLICT_KEY) {
      timers.current.push(
        window.setTimeout(() => {
          setRows((rs) => rs.map((r) => (r.key === key ? { ...r, due: SAM_VALUE } : r)));
          setNote("Sam saved the same row a moment later and silently replaced your date.");
        }, 1800),
      );
    }
  };

  const view = sortByDue(rows);
  return (
    <div className="fie-root">
      <div className="fie-bar">
        <h2>Tasks</h2>
        <span className="dk-badge">{rows.length}</span>
        <span className="dk-grow" />
        <span className="dk-small dk-faint">Sorted by Due</span>
      </div>
      <div className="fie-scroll">
        <table className="dk-table fie-table">
          <colgroup><col /><col style={{ width: 96 }} /><col style={{ width: 112 }} /><col style={{ width: 120 }} /></colgroup>
          <thead><tr><th>Title</th><th>Assignee</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.key}>
                <Cells r={r} />
                <td className="fie-bad-due" onDoubleClick={() => { setEditing(r.key); setDraft(r.due); }}>
                  {editing === r.key ? (
                    <input
                      className="fie-raw"
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onBlur={commit}
                      onKeyDown={(e) => e.key === "Enter" && commit()}
                    />
                  ) : (
                    <span className={r.due ? "" : "dk-faint"}>{r.due || "—"}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good ─────────────────────────────────────────────────── */

type Phase = "saving" | "saved";

export function Good() {
  const [rows, setRows] = useState<Row[]>(ROWS);
  const [order, setOrder] = useState<string[]>(() => sortByDue(ROWS).map((r) => r.key));
  const [sorted, setSorted] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);
  const [phase, setPhase] = useState<Record<string, Phase>>({});
  const [conflict, setConflict] = useState<{ key: string; mine: string } | null>(null);
  const [conflictDone, setConflictDone] = useState(false);
  const [samHere, setSamHere] = useState(true);
  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));

  const focusCell = (key: string) => requestAnimationFrame(() => cellRefs.current[key]?.focus());

  const start = (r: Row) => {
    setEditing(r.key);
    setDraft(dmy(r.due));
    setError(false);
  };
  const cancel = () => {
    const k = editing;
    setEditing(null);
    setError(false);
    if (k) focusCell(k);
  };
  const flash = (key: string) => {
    setPhase((p) => ({ ...p, [key]: "saved" }));
    later(() => setPhase((p) => {
      const n = { ...p };
      if (n[key] === "saved") delete n[key];
      return n;
    }), 1600);
  };
  const save = () => {
    if (!editing) return;
    const v = parseGood(draft);
    if (!v) {
      setError(true);
      return;
    }
    const key = editing;
    setEditing(null);
    setError(false);
    setSorted(false); // keep the row where the user is looking
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, due: v } : r)));
    setPhase((p) => ({ ...p, [key]: "saving" }));
    focusCell(key);
    later(() => {
      if (key === CONFLICT_KEY && !conflictDone) {
        setPhase((p) => {
          const n = { ...p };
          delete n[key];
          return n;
        });
        setConflict({ key, mine: v });
        setSamHere(false);
        return;
      }
      flash(key);
    }, 600);
  };

  const resolve = (keepMine: boolean) => {
    if (!conflict) return;
    const { key, mine } = conflict;
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, due: keepMine ? mine : SAM_VALUE } : r)));
    setConflict(null);
    setConflictDone(true);
    flash(key);
    focusCell(key);
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); save(); }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancel(); }
  };

  const toggleSort = () => {
    if (sorted) return setSorted(false);
    setOrder(sortByDue(rows).map((r) => r.key));
    setSorted(true);
  };

  return (
    <div className="fie-root">
      <div className="fie-bar">
        <h2>Tasks</h2>
        <span className="dk-badge">{rows.length}</span>
        <span className="dk-grow" />
        {!sorted && (
          <button className="dk-btn dk-btn--ghost fie-resort" onClick={toggleSort}>
            <Icon name="sort" size={14} /> Re-sort by Due
          </button>
        )}
      </div>
      <div className="fie-scroll">
        <table className="dk-table fie-table">
          <colgroup><col /><col style={{ width: 96 }} /><col style={{ width: 112 }} /><col style={{ width: 168 }} /></colgroup>
          <thead>
            <tr>
              <th>Title</th><th>Assignee</th><th>Status</th>
              <th aria-sort={sorted ? "ascending" : "none"}>
                <button className="fie-th" onClick={toggleSort}>
                  Due {sorted && <Icon name="arrow-up" size={12} />}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {order.map((k) => {
              const r = byKey[k];
              const isEditing = editing === r.key;
              const ph = phase[r.key];
              return [
                <tr key={r.key} className={conflict?.key === r.key ? "fie-tr--conflict" : undefined}>
                  <Cells r={r} />
                  <td className="fie-due-td">
                    {isEditing ? (
                      <div className="fie-edit">
                        <div className="fie-edit__row">
                          <input
                            className="dk-input fie-edit__input"
                            autoFocus
                            onFocus={(e) => e.target.select()}
                            value={draft}
                            aria-label={`Due date for ${r.key}`}
                            aria-invalid={error}
                            aria-describedby={error ? `fie-err-${r.key}` : undefined}
                            onChange={(e) => { setDraft(e.target.value); setError(false); }}
                            onKeyDown={onInputKey}
                          />
                          <button className="fie-ic fie-ic--ok" aria-label="Save" onClick={save}><Icon name="check" size={14} stroke={2.2} /></button>
                          <button className="fie-ic" aria-label="Cancel" onClick={cancel}><Icon name="x" size={14} stroke={2} /></button>
                        </div>
                        {error && <div className="fie-err" id={`fie-err-${r.key}`} role="alert">Enter a date like 19/12/2026</div>}
                      </div>
                    ) : (
                      <button
                        ref={(el) => { cellRefs.current[r.key] = el; }}
                        className="fie-cell"
                        aria-label={`Due ${show(r.due)}. Edit due date`}
                        onClick={() => start(r)}
                      >
                        <span>{show(r.due)}</span>
                        {r.key === CONFLICT_KEY && samHere && (
                          <span className="fie-presence" title="Sam is editing this row"><Avatar id="sam" size={16} ring="#fff" /></span>
                        )}
                        <span className="fie-cell__aff" aria-hidden>
                          {ph === "saving" ? <span className="fie-spin" /> : ph === "saved" ? <span className="fie-ok"><Icon name="check" size={14} stroke={2.4} /></span> : <Icon name="edit" size={13} />}
                        </span>
                      </button>
                    )}
                  </td>
                </tr>,
                conflict?.key === r.key ? (
                  <tr key={r.key + "-c"} className="fie-conflict-tr">
                    <td colSpan={4}>
                      <div className="fie-conflict" role="alert">
                        <Avatar id="sam" size={18} />
                        <span className="dk-grow">Sam changed this to <b>{show(SAM_VALUE)}</b> while you were editing.</span>
                        <button className="dk-btn" onClick={() => resolve(true)}>Keep yours ({show(conflict.mine)})</button>
                        <button className="dk-btn" onClick={() => resolve(false)}>Use Sam’s</button>
                      </div>
                    </td>
                  </tr>
                ) : null,
              ];
            })}
          </tbody>
        </table>
      </div>
      <span className="fie-sr" role="status">{Object.values(phase).includes("saved") ? "Due date saved" : ""}</span>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Change the Due date on “Proration preview” (Sam’s row) to “next fri”. In Bad, double-click the cell.",
  height: 460,
};
