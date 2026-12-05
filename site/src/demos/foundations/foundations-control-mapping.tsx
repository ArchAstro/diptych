import "./foundations-control-mapping.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PEOPLE, person, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";

type Col = "assignee" | "status" | "due" | "priority";
type Filters = Record<Col, string>; // "" = any

const DUE: Record<string, { label: string; bucket: string }> = {
  "REL-142": { label: "Dec 6", bucket: "This week" },
  "REL-141": { label: "Dec 8", bucket: "This week" },
  "REL-139": { label: "Dec 7", bucket: "This week" },
  "REL-137": { label: "Dec 9", bucket: "Next week" },
  "REL-136": { label: "Dec 12", bucket: "Next week" },
  "REL-133": { label: "Dec 10", bucket: "Next week" },
  "REL-130": { label: "Dec 2", bucket: "This week" },
  "REL-128": { label: "Dec 1", bucket: "This week" },
  "REL-125": { label: "Jan 6", bucket: "Later" },
  "REL-121": { label: "Dec 18", bucket: "Later" },
};

const OPTIONS: Record<Col, { value: string; label: string }[]> = {
  assignee: PEOPLE.map((p) => ({ value: p.id, label: p.name })),
  status: [
    { value: "open", label: "Not done" },
    { value: "Backlog", label: "Backlog" },
    { value: "Todo", label: "Todo" },
    { value: "In progress", label: "In progress" },
    { value: "In review", label: "In review" },
    { value: "Done", label: "Done" },
  ],
  due: [
    { value: "This week", label: "This week" },
    { value: "Next week", label: "Next week" },
    { value: "Later", label: "Later" },
  ],
  priority: [
    { value: "high+", label: "High & above" },
    { value: "Urgent", label: "Urgent" },
    { value: "High", label: "High" },
    { value: "Medium", label: "Medium" },
    { value: "Low", label: "Low" },
  ],
};
const COL_LABEL: Record<Col, string> = { assignee: "Assignee", status: "Status", due: "Due date", priority: "Priority" };
const TABLE_ORDER: Col[] = ["assignee", "status", "due", "priority"];
const SIDEBAR_ORDER: Col[] = ["priority", "due", "assignee", "status"];
const INITIAL: Filters = { assignee: "", status: "open", due: "This week", priority: "high+" };

function matches(i: Issue, f: Filters) {
  if (f.assignee && i.assignee !== f.assignee) return false;
  if (f.status === "open" ? i.status === "Done" : f.status && i.status !== f.status) return false;
  if (f.due && DUE[i.key].bucket !== f.due) return false;
  if (f.priority === "high+" ? !["Urgent", "High"].includes(i.priority) : f.priority && i.priority !== f.priority) return false;
  return true;
}
const optLabel = (c: Col, v: string) => OPTIONS[c].find((o) => o.value === v)?.label ?? v;

function Prio({ p }: { p: Issue["priority"] }) {
  if (p === "Urgent") return <span className="map-urgent" aria-label="Urgent">!</span>;
  const n = p === "High" ? 3 : p === "Medium" ? 2 : p === "Low" ? 1 : 0;
  return (
    <span className="map-prio" aria-label={p}>
      {[0, 1, 2].map((k) => (
        <i key={k} className={k < n ? "on" : ""} />
      ))}
    </span>
  );
}

function Row({ i }: { i: Issue }) {
  const who = person(i.assignee);
  return (
    <tr>
      <td className="map-title">
        <span className="map-key">{i.key}</span>&nbsp; {i.title}
      </td>
      <td>
        <span className="map-cell">
          <Avatar p={who} size={20} /> {who.name.split(" ")[0]}
        </span>
      </td>
      <td>
        <span className="map-cell">
          <StatusDot status={i.status} /> {i.status}
        </span>
      </td>
      <td className="dk-muted">{DUE[i.key].label}</td>
      <td>
        <span className="map-cell">
          <Prio p={i.priority} /> <span className="dk-muted">{i.priority}</span>
        </span>
      </td>
    </tr>
  );
}

export function Bad() {
  const [f, setF] = useState<Filters>(INITIAL);
  const [open, setOpen] = useState(false);
  const [noted, setNoted] = useState(false);
  const rows = ISSUES.filter((i) => matches(i, f));
  const active = (Object.keys(f) as Col[]).filter((c) => f[c]).length;

  return (
    <div className="map-root">
      <div className="map-head">
        <button className="dk-btn dk-btn--ghost map-toggle" onClick={() => { setOpen((o) => !o); setNoted(true); }} aria-expanded={open}>
          <Icon name="menu" size={16} />
          {active > 0 && <span className="map-count">({active})</span>}
        </button>
        <h3>Team tasks</h3>
      </div>
      <div className="map-main">
        {open && (
          <aside className="map-side">
            {SIDEBAR_ORDER.map((c) => (
              <label key={c}>
                {COL_LABEL[c]}
                <select value={f[c]} onChange={(e) => setF({ ...f, [c]: e.target.value })}>
                  <option value="">Any</option>
                  {OPTIONS[c].map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </aside>
        )}
        <div className="map-tablewrap">
          <table className="dk-table map-table">
            <thead>
              <tr>
                <th>Task</th>
                {TABLE_ORDER.map((c) => (
                  <th key={c}>{COL_LABEL[c]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <Row key={i.key} i={i} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {!noted && rows.length < ISSUES.length && active > 0 && (
        <Note tone="bad">Only {rows.length} of {ISSUES.length} tasks shown — but nothing on the table says so or why.</Note>
      )}
      {open && <Note tone="bad">Filters listed Priority, Due, Assignee, Status — the reverse of the columns, and far from them.</Note>}
    </div>
  );
}

export function Good() {
  const [f, setF] = useState<Filters>(INITIAL);
  const [pop, setPop] = useState<Col | null>(null);
  const [cursor, setCursor] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const rows = ISSUES.filter((i) => matches(i, f));
  const activeCols = TABLE_ORDER.filter((c) => f[c]);

  useEffect(() => {
    if (!pop) return;
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest(".map-pop") && !el.closest(".map-fbtn")) setPop(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [pop]);

  const choose = (c: Col, v: string) => {
    setF({ ...f, [c]: f[c] === v ? "" : v });
    setPop(null);
  };
  const list = (c: Col) => [{ value: "", label: "Any" }, ...OPTIONS[c]];

  const onKey = (e: KeyboardEvent) => {
    if (!pop) return;
    const items = list(pop);
    if (e.key === "Escape") { setPop(null); e.preventDefault(); }
    else if (e.key === "ArrowDown") { setCursor((c) => (c + 1) % items.length); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setCursor((c) => (c - 1 + items.length) % items.length); e.preventDefault(); }
    else if (e.key === "Enter") { choose(pop, items[cursor].value); e.preventDefault(); }
  };

  return (
    <div className="map-root" ref={rootRef} tabIndex={-1} onKeyDown={onKey} style={{ outline: "none" }}>
      <div className="map-head">
        <h3>Team tasks</h3>
        <span className="dk-badge" aria-live="polite">
          {rows.length} of {ISSUES.length}
        </span>
      </div>
      <div className="map-chips" aria-label="Active filters">
        {activeCols.length === 0 ? (
          <span className="dk-small dk-faint">No filters · use the <Icon name="filter" size={12} /> in any column header</span>
        ) : (
          <>
            {activeCols.map((c) => (
              <span className="map-chip" key={c}>
                <span className="map-chip__label">
                  {COL_LABEL[c]}: <b>{optLabel(c, f[c])}</b>
                </span>
                <button className="map-chip__x" aria-label={`Remove ${COL_LABEL[c]} filter`} onClick={() => setF({ ...f, [c]: "" })}>
                  <Icon name="x" size={12} stroke={2} />
                </button>
              </span>
            ))}
            <button className="map-clear" onClick={() => setF({ assignee: "", status: "", due: "", priority: "" })}>
              Clear all
            </button>
          </>
        )}
      </div>
      <div className="map-tablewrap">
        <table className="dk-table map-table">
          <thead>
            <tr>
              <th>Task</th>
              {TABLE_ORDER.map((c) => (
                <th key={c} style={pop === c ? { zIndex: 3 } : undefined}>
                  <span className="map-th" data-on={!!f[c]}>
                    <span>{COL_LABEL[c]}</span>
                    <button
                      className="map-fbtn"
                      data-on={!!f[c]}
                      aria-label={`Filter ${COL_LABEL[c]}${f[c] ? ` (active: ${optLabel(c, f[c])})` : ""}`}
                      aria-haspopup="menu"
                      aria-expanded={pop === c}
                      onClick={() => {
                        setPop(pop === c ? null : c);
                        setCursor(Math.max(0, list(c).findIndex((o) => o.value === f[c])));
                      }}
                    >
                      <Icon name="filter" size={13} stroke={1.9} />
                    </button>
                    {pop === c && (
                      <div className="dk-menu map-pop" style={c === "priority" ? { left: "auto", right: -8, transformOrigin: "top right" } : undefined} role="menu" aria-label={`${COL_LABEL[c]} filter`}>
                        <div className="map-pop__title">Filter by {COL_LABEL[c].toLowerCase()}</div>
                        {list(c).map((o, idx) => (
                          <button
                            key={o.value || "any"}
                            role="menuitemradio"
                            aria-checked={f[c] === o.value}
                            className="dk-menu__item"
                            data-active={idx === cursor}
                            onMouseEnter={() => setCursor(idx)}
                            onClick={() => choose(c, o.value)}
                          >
                            {c === "assignee" && o.value && <Avatar id={o.value} size={18} />}
                            {o.label}
                            {f[c] === o.value && <Icon name="check" size={14} stroke={2} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <Row key={i.key} i={i} />
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="map-empty">
            <span>No tasks match these filters.</span>
            <button className="dk-btn" onClick={() => setF({ assignee: "", status: "", due: "", priority: "" })}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  height: 440,
  hint: "Find REL-136 (Sam's proration task). Work out why it's missing and bring it back.",
};
