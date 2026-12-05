import "./data-bulk-actions.css";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── deterministic 1,284 open tickets ───────────────────────────────── */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Prio = "Urgent" | "High" | "Normal" | "Low";
interface Ticket {
  id: number;
  subject: string;
  requester: string;
  priority: Prio;
  assignee: string | null;
  mins: number;
}

const SUBJECTS = [
  "Can't log in after password reset", "Invoice shows the wrong billing address", "Export to CSV times out",
  "SSO redirect loops on Safari", "Please add a seat to our plan", "Webhook deliveries failing with 502",
  "Charged twice this month", "Mobile app crashes when opening attachments", "How do I transfer workspace ownership?",
  "Notifications arrive hours late", "API rate limit too low for our sync", "Guest can see private project",
  "Need a copy of our DPA", "Calendar sync duplicated every event", "Search doesn't find archived issues",
  "Two-factor codes rejected", "Can we change the invoice currency?", "Dark mode text unreadable in tables",
  "Bulk import skipped 40 rows", "Request: audit log retention 2 years", "Slack integration stopped posting",
  "Comment emails go to spam", "Unable to downgrade plan", "Custom domain certificate expired",
];
const REQUESTERS = [
  "Jonas Weber", "Aiko Tanaka", "Marta Silva", "Kwame Mensah", "Elena Petrova", "Diego Alvarez", "Hannah Cole",
  "Ravi Iyer", "Sofia Rossi", "Noah Fischer", "Layla Haddad", "Owen Price", "Chloe Martin", "Yusuf Kaya",
  "Grace Liu", "Mateo Costa", "Freya Lund", "Isaac Ward",
];
const PRIOS: Prio[] = ["Urgent", "High", "High", "Normal", "Normal", "Normal", "Low"];
const TOTAL = 1284;
const PAGE = 25;
const FILTER = "Status: Open";

const TICKETS: Ticket[] = (() => {
  const r = mulberry32(1284);
  const out: Ticket[] = [];
  let mins = 3;
  for (let i = 0; i < TOTAL; i++) {
    mins += Math.floor(r() * 22) + 1;
    const a = r();
    out.push({
      id: 48210 - i,
      subject: SUBJECTS[Math.floor(r() * SUBJECTS.length)],
      requester: REQUESTERS[Math.floor(r() * REQUESTERS.length)],
      priority: PRIOS[Math.floor(r() * PRIOS.length)],
      assignee: a < 0.45 ? null : PEOPLE[Math.floor(r() * PEOPLE.length)].id,
      mins,
    });
  }
  return out;
})();

const fmtAgo = (m: number) => (m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`);
const n = (x: number) => x.toLocaleString("en-US");

interface Store {
  status: Map<number, string>; // anything set here is no longer "Open"
  assignee: Map<number, string>;
}
const emptyStore = (): Store => ({ status: new Map(), assignee: new Map() });
const assigneeOf = (s: Store, t: Ticket) => (s.assignee.has(t.id) ? s.assignee.get(t.id)! : t.assignee);

function PrioTag({ p }: { p: Prio }) {
  return <span className={`dba-prio dba-prio--${p.toLowerCase()}`}>{p}</span>;
}

function useFlash(ms = 3400) {
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return {
    note,
    flash: (m: string) => {
      setNote(m);
      window.clearTimeout(t.current);
      t.current = window.setTimeout(() => setNote(null), ms);
    },
  };
}

/* ── Bad ─────────────────────────────────────────────────────────────── */

export function Bad() {
  const [store, setStore] = useState<Store>(emptyStore);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const { note, flash } = useFlash();

  const visible = useMemo(() => TICKETS.filter((t) => !store.status.has(t.id)), [store]);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE));
  const rows = visible.slice(page * PAGE, page * PAGE + PAGE);
  const allOnPage = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const none = sel.size === 0;

  const go = (p: number) => {
    if (sel.size) flash(`Selection silently cleared: the ${sel.size} rows you picked were dropped when you changed page.`);
    setSel(new Set());
    setPage(Math.max(0, Math.min(pages - 1, p)));
  };

  const removeSel = (status: string) => {
    const status2 = new Map(store.status);
    sel.forEach((id) => status2.set(id, status));
    setStore({ ...store, status: status2 });
    setSel(new Set());
  };

  return (
    <div className="dba-root dba-bad">
      <div className="dba-bad__toolbar">
        <b className="dba-bad__h">Tickets</b>
        <span className="dba-bad__filter">{FILTER}</span>
        <div className="dk-grow" />
        <button className="dba-bad__btn" disabled={none} onClick={() => {
          const a = new Map(store.assignee);
          sel.forEach((id) => a.set(id, "mina"));
          setStore({ ...store, assignee: a });
          setSel(new Set());
        }}>
          Assign
        </button>
        <button className="dba-bad__btn" disabled={none} onClick={() => removeSel("Closed")}>
          Close
        </button>
        <button
          className="dba-bad__btn"
          disabled={none}
          onClick={() => {
            const c = sel.size;
            removeSel("Deleted");
            flash(`${c} tickets deleted instantly. No count, no confirmation, no undo.`);
          }}
        >
          Delete
        </button>
      </div>
      <div className="dba-scroll">
        <table className="dba-table">
          <thead>
            <tr>
              <th className="dba-cbcell">
                <input
                  type="checkbox"
                  checked={allOnPage}
                  onChange={() => setSel(allOnPage ? new Set() : new Set(rows.map((r) => r.id)))}
                />
              </th>
              <th>Subject</th>
              <th>Requester</th>
              <th>Priority</th>
              <th>Assignee</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const a = assigneeOf(store, t);
              return (
                <tr key={t.id}>
                  <td className="dba-cbcell">
                    <input
                      type="checkbox"
                      checked={sel.has(t.id)}
                      onChange={() => {
                        const s = new Set(sel);
                        if (s.has(t.id)) s.delete(t.id);
                        else s.add(t.id);
                        setSel(s);
                      }}
                    />
                  </td>
                  <td className="dba-subj">#{t.id} {t.subject}</td>
                  <td>{t.requester}</td>
                  <td>{t.priority}</td>
                  <td>{a ? person(a).name : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="dba-bad__pager">
        <button className="dba-bad__btn" onClick={() => go(page - 1)} disabled={page === 0}>
          ‹ Prev
        </button>
        <span>Page {page + 1}</span>
        <button className="dba-bad__btn" onClick={() => go(page + 1)} disabled={page >= pages - 1}>
          Next ›
        </button>
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good ────────────────────────────────────────────────────────────── */

interface Job {
  verb: string;
  total: number;
  done: number;
}

export function Good() {
  const [store, setStore] = useState<Store>(emptyStore);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<{ all: boolean; ids: Set<number> }>({ all: false, ids: new Set() });
  const [menu, setMenu] = useState<null | "assign" | "status" | "more">(null);
  const [job, setJob] = useState<Job | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [failures, setFailures] = useState<Ticket[] | null>(null);
  const [showFailures, setShowFailures] = useState(false);
  const lastIdx = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const doneTimer = useRef<number | undefined>(undefined);
  const toast = useToast(7000);
  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      window.clearTimeout(doneTimer.current);
    },
    [],
  );

  const visible = useMemo(() => TICKETS.filter((t) => !store.status.has(t.id)), [store]);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE));
  const safePage = Math.min(page, pages - 1);
  const rows = visible.slice(safePage * PAGE, safePage * PAGE + PAGE);
  const isSel = (id: number) => sel.all || sel.ids.has(id);
  const count = sel.all ? visible.length : sel.ids.size;
  const pageSelCount = rows.filter((r) => isSel(r.id)).length;
  const allOnPage = rows.length > 0 && pageSelCount === rows.length;
  const someOnPage = pageSelCount > 0 && !allOnPage;
  const active = count > 0;

  const headRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (headRef.current) headRef.current.indeterminate = someOnPage;
  }, [someOnPage]);

  const clear = () => {
    setSel({ all: false, ids: new Set() });
    setMenu(null);
    lastIdx.current = null;
  };

  const toggleRow = (t: Ticket, idx: number, shift: boolean) => {
    const base = sel.all ? new Set(visible.map((v) => v.id)) : new Set(sel.ids);
    const target = !isSel(t.id);
    if (shift && lastIdx.current !== null) {
      const [a, b] = [Math.min(lastIdx.current, idx), Math.max(lastIdx.current, idx)];
      for (let i = a; i <= b; i++) {
        if (target) base.add(rows[i].id);
        else base.delete(rows[i].id);
      }
    } else if (target) base.add(t.id);
    else base.delete(t.id);
    lastIdx.current = idx;
    setSel({ all: false, ids: base });
  };

  const toggleHead = () => {
    if (allOnPage) {
      if (sel.all) return clear();
      const ids = new Set(sel.ids);
      rows.forEach((r) => ids.delete(r.id));
      setSel({ all: false, ids });
    } else {
      const ids = new Set(sel.ids);
      rows.forEach((r) => ids.add(r.id));
      setSel({ all: false, ids });
    }
  };

  const targets = () => (sel.all ? visible.map((v) => v.id) : [...sel.ids]);

  /** Run a bulk change with progress for large sets, partial failures, and undo. */
  const run = (verb: (k: number) => string, apply: (s: Store, ids: number[]) => Store) => {
    const ids = targets();
    const before = store;
    const failed = ids.length > 100 ? ids.filter((_, i) => i % 401 === 137).slice(0, 3) : [];
    const ok = ids.filter((id) => !failed.includes(id));
    setMenu(null);
    clear();

    const finish = () => {
      setStore((s) => apply(s, ok));
      setJob(null);
      const failedTickets = TICKETS.filter((t) => failed.includes(t.id));
      setFailures(failedTickets.length ? failedTickets : null);
      toast.show(
        <span className="dba-toast">
          <span>
            {verb(ok.length)}
            {failed.length ? <span className="dba-toast__warn"> · {failed.length} failed</span> : null}
          </span>
          {failed.length > 0 && <button onClick={() => setShowFailures(true)}>View failures</button>}
          <button
            onClick={() => {
              setStore(before);
              setFailures(null);
              toast.show("Undone. Tickets restored.");
            }}
          >
            Undo
          </button>
        </span>,
      );
    };

    if (ids.length <= 100) return finish();
    setJob({ verb: "Updating", total: ids.length, done: 0 });
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      setJob((j) => {
        if (!j) return j;
        const done = Math.min(j.total, j.done + Math.ceil(j.total / 18));
        return { ...j, done };
      });
    }, 70);
    doneTimer.current = window.setTimeout(() => {
      window.clearInterval(timer.current);
      finish();
    }, 70 * 19 + 60);
  };

  const assignTo = (pid: string) =>
    run(
      (k) => `${n(k)} ticket${k === 1 ? "" : "s"} assigned to ${person(pid).name.split(" ")[0]}`,
      (s, ids) => {
        const a = new Map(s.assignee);
        ids.forEach((id) => a.set(id, pid));
        return { ...s, assignee: a };
      },
    );
  const setStatus = (st: string, verb: string) =>
    run(
      (k) => `${n(k)} ticket${k === 1 ? "" : "s"} ${verb}`,
      (s, ids) => {
        const m = new Map(s.status);
        ids.forEach((id) => m.set(id, st));
        return { ...s, status: m };
      },
    );

  const onKey = (e: RKeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (confirmDelete || showFailures) {
      setConfirmDelete(false);
      setShowFailures(false);
    } else if (menu) setMenu(null);
    else if (active) clear();
  };

  const from = visible.length ? safePage * PAGE + 1 : 0;
  const to = Math.min(visible.length, safePage * PAGE + PAGE);

  return (
    <div className={`dba-root dba-good${active ? " has-sel" : ""}`} tabIndex={-1} onKeyDown={onKey}>
      {job ? (
        <div className="dba-bar dba-bar--job" role="status">
          <span className="dba-spin" aria-hidden />
          <span>
            {job.verb} <b className="dba-tab">{n(job.done)}</b> of <span className="dba-tab">{n(job.total)}</span>…
          </span>
          <div className="dba-progress">
            <div className="dba-progress__fill" style={{ transform: `scaleX(${job.done / job.total})` }} />
          </div>
        </div>
      ) : active ? (
        <div className="dba-bar dba-bar--sel" role="toolbar" aria-label="Bulk actions">
          <button className="dba-x" aria-label="Clear selection" onClick={clear}>
            <Icon name="x" size={15} stroke={2} />
          </button>
          <span className="dba-bar__count">
            <b className="dba-tab">{n(count)}</b> selected
          </span>
          <span className="dba-bar__div" />
          <div className="dba-anchor">
            <button className="dba-barbtn" aria-haspopup="menu" aria-expanded={menu === "assign"} onClick={() => setMenu(menu === "assign" ? null : "assign")}>
              <Icon name="user" size={14} /> Assign
            </button>
            {menu === "assign" && (
              <div className="dk-menu dba-menu" role="menu">
                <div className="dba-menu__label">Assign {n(count)} to…</div>
                {PEOPLE.filter((p) => p.role !== "Guest").map((p) => (
                  <button key={p.id} className="dk-menu__item" role="menuitem" onClick={() => assignTo(p.id)}>
                    <Avatar p={p} size={18} /> {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="dba-anchor">
            <button className="dba-barbtn" aria-haspopup="menu" aria-expanded={menu === "status"} onClick={() => setMenu(menu === "status" ? null : "status")}>
              <Icon name="refresh" size={14} /> <span className="dba-hide-sm">Change</span> status
            </button>
            {menu === "status" && (
              <div className="dk-menu dba-menu" role="menu">
                {[
                  ["Pending", "set to Pending"],
                  ["On hold", "put on hold"],
                  ["Solved", "marked Solved"],
                ].map(([st, verb]) => (
                  <button key={st} className="dk-menu__item" role="menuitem" onClick={() => setStatus(st, verb)}>
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="dba-barbtn" onClick={() => setStatus("Closed", "closed")}>
            <Icon name="check" size={14} /> Close
          </button>
          <div className="dba-anchor">
            <button className="dba-barbtn dba-barbtn--icon" aria-label="More bulk actions" aria-haspopup="menu" aria-expanded={menu === "more"} onClick={() => setMenu(menu === "more" ? null : "more")}>
              <Icon name="more-h" size={16} stroke={2.2} />
            </button>
            {menu === "more" && (
              <div className="dk-menu dba-menu dba-menu--right" role="menu">
                <button className="dk-menu__item" role="menuitem" onClick={() => { setMenu(null); toast.show(`Exporting ${n(count)} tickets as CSV…`); }}>
                  <Icon name="download" size={15} /> Export CSV
                </button>
                <div className="dk-menu__sep" />
                <button className="dk-menu__item dk-menu__item--danger" role="menuitem" onClick={() => { setMenu(null); setConfirmDelete(true); }}>
                  <Icon name="trash" size={15} /> Delete {n(count)}…
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="dba-bar">
          <h3 className="dba-title">Tickets</h3>
          <span className="dba-chip">
            <Icon name="filter" size={13} /> {FILTER}
          </span>
          <div className="dk-grow" />
          <span className="dk-faint dk-small dba-hide-sm">Shift-click to select a range</span>
        </div>
      )}

      {!job && active && !sel.all && allOnPage && sel.ids.size === rows.length && visible.length > rows.length && (
        <div className="dba-banner">
          All <b className="dba-tab">{rows.length}</b> on this page are selected.{" "}
          <button className="dba-link" onClick={() => setSel({ all: true, ids: new Set() })}>
            Select all {n(visible.length)} matching '{FILTER}'
          </button>
        </div>
      )}
      {!job && sel.all && (
        <div className="dba-banner">
          All <b className="dba-tab">{n(visible.length)}</b> tickets matching '{FILTER}' are selected.{" "}
          <button className="dba-link" onClick={clear}>
            Clear selection
          </button>
        </div>
      )}

      <div className="dba-scroll" onClick={() => menu && setMenu(null)}>
        <table className="dba-table dba-table--good" aria-multiselectable="true">
          <thead>
            <tr>
              <th className="dba-cbcell">
                <input
                  ref={headRef}
                  type="checkbox"
                  className="dba-cb dba-cb--head"
                  aria-label={allOnPage ? "Deselect all rows on this page" : "Select all rows on this page"}
                  checked={allOnPage}
                  onChange={toggleHead}
                />
              </th>
              <th>Subject</th>
              <th className="dba-hide-sm">Requester</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th className="dba-r">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t, i) => {
              const a = assigneeOf(store, t);
              const s = isSel(t.id);
              return (
                <tr key={t.id} aria-selected={s} className={s ? "is-sel" : undefined} onClick={(e) => {
                  if ((e.target as HTMLElement).closest("input")) return;
                  if (active) toggleRow(t, i, e.shiftKey);
                }}>
                  <td className="dba-cbcell">
                    <input
                      type="checkbox"
                      className="dba-cb"
                      aria-label={`Select ticket ${t.id}`}
                      checked={s}
                      onChange={(e) => toggleRow(t, i, (e.nativeEvent as MouseEvent).shiftKey === true)}
                    />
                  </td>
                  <td className="dba-subj">
                    <span className="dba-id">#{t.id}</span> {t.subject}
                  </td>
                  <td className="dba-hide-sm dk-muted">{t.requester}</td>
                  <td>
                    <PrioTag p={t.priority} />
                  </td>
                  <td>
                    {a ? (
                      <span className="dba-who">
                        <Avatar id={a} size={18} /> <span className="dba-hide-sm">{person(a).name.split(" ")[0]}</span>
                      </span>
                    ) : (
                      <span className="dk-faint">Unassigned</span>
                    )}
                  </td>
                  <td className="dba-r dk-faint dba-tab">{fmtAgo(t.mins)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="dba-foot">
        <span className="dk-muted dba-tab">
          {n(from)}–{n(to)} of {n(visible.length)}
        </span>
        <div className="dk-grow" />
        <button className="dk-btn dk-btn--icon" aria-label="Previous page" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
          <Icon name="chevron-left" size={16} />
        </button>
        <button className="dk-btn dk-btn--icon" aria-label="Next page" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>
          <Icon name="chevron-right" size={16} />
        </button>
      </div>

      {confirmDelete && (
        <div className="dk-backdrop" onClick={() => setConfirmDelete(false)}>
          <div className="dk-dialog" role="alertdialog" aria-label="Delete tickets" onClick={(e) => e.stopPropagation()}>
            <h3>Delete {n(count)} tickets?</h3>
            <p className="dk-muted">They'll move to Trash and requesters won't be notified. You can undo for 10 seconds.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" autoFocus onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--danger" onClick={() => { setConfirmDelete(false); setStatus("Deleted", "deleted"); }}>
                Delete {n(count)}
              </button>
            </div>
          </div>
        </div>
      )}
      {showFailures && failures && (
        <div className="dk-backdrop" onClick={() => setShowFailures(false)}>
          <div className="dk-dialog" role="dialog" aria-label="Failed updates" onClick={(e) => e.stopPropagation()}>
            <h3>{failures.length} tickets weren't updated</h3>
            <ul className="dba-fails">
              {failures.map((f) => (
                <li key={f.id}>
                  <span className="dba-id">#{f.id}</span> <span className="dk-truncate">{f.subject}</span>
                  <span className="dk-faint dk-small">Locked by SLA automation</span>
                </li>
              ))}
            </ul>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setShowFailures(false)}>
                Close
              </button>
              <button
                className="dk-btn dk-btn--primary"
                onClick={() => {
                  setShowFailures(false);
                  setSel({ all: false, ids: new Set(failures.map((f) => f.id)) });
                }}
              >
                Select these {failures.length}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Select all with the header checkbox, go to page 2, then Delete (left) or Assign (right).",
  height: 480,
};
