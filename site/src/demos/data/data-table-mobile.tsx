import "./data-table-mobile.css";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PROJECTS, person, type Issue, type Priority } from "../kit/data";
import type { DemoModule } from "../registry";

const NOW = Date.UTC(2026, 11, 5, 11, 0);

const EXTRA: Issue[] = [
  { key: "REL-119", title: "Workspace switcher loses scroll position after switching back", status: "In progress", priority: "Medium", assignee: "leo", project: "mobile", estimate: 2, updated: "2026-11-27T12:00:00Z", labels: ["bug"] },
  { key: "REL-117", title: "Billing contact can't download receipts from the invoices page", status: "Todo", priority: "High", assignee: "tomas", project: "billing", estimate: 3, updated: "2026-11-26T08:30:00Z", labels: ["bug"] },
  { key: "REL-114", title: "Rotate staging database credentials", status: "Done", priority: "Urgent", assignee: "mina", project: "infra", estimate: 1, updated: "2026-11-25T19:10:00Z", labels: ["security"] },
];
const ROWS = [...ISSUES, ...EXTRA];

function ago(iso: string) {
  const m = Math.max(1, Math.round((NOW - Date.parse(iso)) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}
const absDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" });

const PRIO_ICON: Record<Priority, string> = { Urgent: "alert", High: "arrow-up", Medium: "minus", Low: "chevron-down", None: "more-h" };

/* ── Bad: desktop table squeezed to 278px ───────────────────────────── */

export function Bad() {
  const [rows, setRows] = useState(ROWS);
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const flash = (msg: string) => {
    setNote(msg);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setNote(null), 3200);
  };

  return (
    <div className="dtm-root dtm-bad">
      <div className="dtm-bad__head">
        <span className="dtm-bad__logo">Relay</span>
        <span>Issues</span>
      </div>
      <div className="dtm-bad__scroll">
        <table className="dtm-bad__table">
          <thead>
            <tr>
              <th>Title</th>
              <th>ID</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th>Updated</th>
              <th>Est.</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.key}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest(".dtm-bad__acts")) return;
                  flash("Tapped a row. Nothing happens: Edit / Assign / Delete only appear on hover, and a touch screen can't hover.");
                }}
              >
                <td className="dtm-bad__title">{r.title}</td>
                <td>{r.key}</td>
                <td>{r.status}</td>
                <td>{r.priority}</td>
                <td>{person(r.assignee).name}</td>
                <td>{r.updated.slice(0, 10)}</td>
                <td>{r.estimate}</td>
                <td className="dtm-bad__acts">
                  <a onClick={() => flash("Edit opened. (You only found it because a mouse can hover.)")}>Edit</a>
                  <a onClick={() => flash("Assign opened. (Touch users never see this link.)")}>Assign</a>
                  <a
                    onClick={() => {
                      setRows((rs) => rs.filter((x) => x.key !== r.key));
                      flash(`${r.key} deleted. No confirm, and on a phone you'd never have found it.`);
                    }}
                  >
                    Delete
                  </a>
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

/* ── Good: card list + horizontal-scroll table fallback ─────────────── */

export function Good() {
  const [view, setView] = useState<"cards" | "table">("cards");
  const [open, setOpen] = useState<Issue | null>(null);
  const [rows, setRows] = useState(ROWS);
  const [sheet, setSheet] = useState(false);
  const toast = useToast();

  if (open) {
    const proj = PROJECTS.find((p) => p.id === open.project)!;
    return (
      <div className="dtm-root dtm-good dtm-detail">
        <div className="dtm-detail__bar">
          <button className="dtm-back" onClick={() => setOpen(null)}>
            <Icon name="chevron-left" size={20} stroke={2} /> Issues
          </button>
          <span className="dk-mono dk-faint">{open.key}</span>
          <button className="dtm-iconbtn" aria-label="More actions" onClick={() => setSheet(true)}>
            <Icon name="more-h" size={20} stroke={2.2} />
          </button>
        </div>
        <div className="dtm-detail__body">
          <h2 className="dtm-detail__title">{open.title}</h2>
          <dl className="dtm-props">
            <dt>Status</dt>
            <dd>
              <StatusDot status={open.status} /> {open.status}
            </dd>
            <dt>Priority</dt>
            <dd>
              <Icon name={PRIO_ICON[open.priority]} size={14} stroke={2} /> {open.priority}
            </dd>
            <dt>Assignee</dt>
            <dd>
              <Avatar id={open.assignee} size={20} /> {person(open.assignee).name}
            </dd>
            <dt>Project</dt>
            <dd>
              <span className="dtm-projdot" style={{ background: `oklch(0.65 0.14 ${proj.color})` }} /> {proj.name}
            </dd>
            <dt>Estimate</dt>
            <dd className="dtm-tab">{open.estimate} pts</dd>
            <dt>Updated</dt>
            <dd>
              <time dateTime={open.updated} title={absDate(open.updated)}>
                {ago(open.updated)}
              </time>
            </dd>
          </dl>
        </div>
        <div className="dtm-detail__actions">
          <button className="dtm-act" onClick={() => toast.show("Editing " + open.key)}>
            <Icon name="edit" size={16} /> Edit
          </button>
          <button className="dtm-act" onClick={() => toast.show("Assign " + open.key)}>
            <Icon name="user" size={16} /> Assign
          </button>
          <button className="dtm-act dtm-act--danger" onClick={() => setSheet(true)}>
            <Icon name="trash" size={16} /> Delete
          </button>
        </div>
        {sheet && (
          <div className="dk-sheet-wrap">
            <div className="dk-sheet-backdrop" onClick={() => setSheet(false)} />
            <div className="dk-sheet" role="dialog" aria-label="Delete issue">
              <div className="dk-sheet__grabber" />
              <p className="dtm-sheet__msg">
                Delete <b>{open.key}</b>? You can restore it from Trash for 30 days.
              </p>
              <button
                className="dtm-sheet__btn dtm-sheet__btn--danger"
                onClick={() => {
                  const k = open.key;
                  setRows((rs) => rs.filter((x) => x.key !== k));
                  setSheet(false);
                  setOpen(null);
                  toast.show(`${k} moved to Trash`);
                }}
              >
                Delete issue
              </button>
              <button className="dtm-sheet__btn" onClick={() => setSheet(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
        {toast.node}
      </div>
    );
  }

  return (
    <div className="dtm-root dtm-good">
      <div className="dtm-good__head">
        <h1>Issues</h1>
        <span className="dtm-good__count">{rows.length}</span>
      </div>
      <div className="dtm-segwrap">
        <div className="dtm-seg" role="tablist" aria-label="Layout">
          {(["cards", "table"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} className="dtm-seg__btn" onClick={() => setView(v)}>
              <Icon name={v === "cards" ? "list" : "grid"} size={14} /> {v === "cards" ? "Cards" : "Table"}
            </button>
          ))}
        </div>
      </div>

      {view === "cards" ? (
        <ul className="dtm-cards" aria-label="Issues">
          {rows.map((r) => (
            <li key={r.key}>
              <button className="dtm-card" onClick={() => setOpen(r)}>
                <span className="dtm-card__main">
                  <span className="dtm-card__title">{r.title}</span>
                  <span className="dtm-card__meta">
                    <span className="dk-mono">{r.key}</span>
                    <span className="dtm-sep">·</span>
                    <StatusDot status={r.status} />
                    <span>{r.status}</span>
                    <span className="dtm-sep">·</span>
                    <Icon name={PRIO_ICON[r.priority]} size={12} stroke={2.2} />
                    <span>{r.priority}</span>
                  </span>
                </span>
                <span className="dtm-card__side">
                  <Avatar id={r.assignee} size={22} />
                  <time dateTime={r.updated} title={absDate(r.updated)}>
                    {ago(r.updated)}
                  </time>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="dtm-tablewrap" role="region" aria-label="Issues table, scroll horizontally for more columns" tabIndex={0}>
          <table className="dtm-table">
            <thead>
              <tr>
                <th className="dtm-freeze">Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th className="dtm-r">Est.</th>
                <th>Updated</th>
                <th>ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} onClick={() => setOpen(r)}>
                  <td className="dtm-freeze">
                    <span className="dtm-table__title">{r.title}</span>
                  </td>
                  <td>
                    <span className="dtm-inline">
                      <StatusDot status={r.status} /> {r.status}
                    </span>
                  </td>
                  <td>{r.priority}</td>
                  <td>
                    <span className="dtm-inline">
                      <Avatar id={r.assignee} size={18} /> {person(r.assignee).name.split(" ")[0]}
                    </span>
                  </td>
                  <td className="dtm-r dtm-tab">{r.estimate}</td>
                  <td>{ago(r.updated)}</td>
                  <td className="dk-mono dk-faint">{r.key}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to read an issue and delete one. Then flip the good side to Table and swipe sideways.",
};
