import "./data-view-switch.css";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ME, PEOPLE, type Priority, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── 60 deterministic tasks; 19 have no due date ─────────── */

const STATUSES: Status[] = ["Backlog", "Todo", "In progress", "In review", "Done"];
const VERBS = ["Fix", "Design", "Write", "Review", "Ship", "Audit", "Refactor", "Test", "Document", "Migrate"];
const NOUNS = [
  "invoice PDF export", "SSO settings page", "onboarding checklist", "launch hero copy", "proration preview",
  "API rate limits", "push pre-prompt", "press kit page", "dunning emails", "audit log CSV", "billing webhooks", "team invites",
];
const PRIS: Priority[] = ["High", "Medium", "Low", "Medium", "Urgent", "None"];

interface Task {
  id: string;
  title: string;
  status: Status;
  assignee: string;
  due: number | null; // day of Dec 2026
  priority: Priority;
}

const TASKS0: Task[] = Array.from({ length: 60 }, (_, i) => ({
  id: `T-${101 + i}`,
  title: `${VERBS[i % VERBS.length]} ${NOUNS[(i * 5) % NOUNS.length]}`,
  status: STATUSES[(i * 3 + Math.floor(i / 7)) % 5],
  assignee: PEOPLE[i % PEOPLE.length].id,
  due: (i * 7) % 60 < 19 ? null : 1 + ((i * 11) % 31),
  priority: PRIS[i % PRIS.length],
}));

type View = "list" | "board" | "calendar";
const fmtDue = (d: number | null) => (d === null ? "—" : `Dec ${d}`);

/* ── List ─────────────────────────────────────────────────── */

function ListView({ tasks }: { tasks: Task[] }) {
  return (
    <div className="dvs-scroll">
      <table className="dk-table dvs-table">
        <thead>
          <tr>
            <th>Title</th>
            <th style={{ width: 104 }}>Status</th>
            <th style={{ width: 44 }} aria-label="Assignee" />
            <th style={{ width: 64 }}>Due</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td className="dk-truncate">
                <span className="dk-faint dk-mono dvs-id">{t.id}</span> {t.title}
              </td>
              <td>
                <span className="dk-row" style={{ gap: 6 }}>
                  <StatusDot status={t.status} />
                  <span className="dk-truncate">{t.status}</span>
                </span>
              </td>
              <td>
                <Avatar id={t.assignee} size={20} />
              </td>
              <td className={t.due === null ? "dk-faint" : undefined}>{fmtDue(t.due)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Board ────────────────────────────────────────────────── */

function BoardView({ tasks, onMove }: { tasks: Task[]; onMove?: (id: string, s: Status) => void }) {
  const [over, setOver] = useState<Status | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  return (
    <div className="dvs-board">
      {STATUSES.map((s) => {
        const col = tasks.filter((t) => t.status === s);
        return (
          <section
            key={s}
            className={`dvs-col ${over === s ? "is-over" : ""}`}
            aria-label={`${s}, ${col.length}`}
            onDragOver={(e) => {
              if (!onMove) return;
              e.preventDefault();
              setOver(s);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const id = e.dataTransfer.getData("text/plain");
              if (id && onMove) onMove(id, s);
            }}
          >
            <header className="dvs-col__head">
              <StatusDot status={s} />
              <span>{s}</span>
              <span className="dk-faint">{col.length}</span>
            </header>
            <div className="dvs-col__body">
              {col.map((t) => (
                <article
                  key={t.id}
                  className={`dvs-card ${dragId === t.id ? "is-dragging" : ""}`}
                  draggable={!!onMove}
                  onDragStart={(e: DragEvent) => {
                    e.dataTransfer.setData("text/plain", t.id);
                    e.dataTransfer.effectAllowed = "move";
                    setDragId(t.id);
                  }}
                  onDragEnd={() => setDragId(null)}
                >
                  <span className="dvs-card__title">{t.title}</span>
                  <span className="dk-row" style={{ gap: 6 }}>
                    <span className="dk-faint dk-mono dvs-id">{t.id}</span>
                    <span className="dk-grow" />
                    {t.due !== null && <span className="dk-faint dk-tiny">{fmtDue(t.due)}</span>}
                    <Avatar id={t.assignee} size={18} />
                  </span>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ── Calendar ─────────────────────────────────────────────── */

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FIRST_DOW = 2; // Dec 1 2026 is a Tuesday

function CalendarView({
  tasks,
  onSetDue,
  tray,
}: {
  tasks: Task[];
  onSetDue?: (id: string, day: number) => void;
  tray?: Task[];
}) {
  const [over, setOver] = useState<number | null>(null);
  const [trayOver, setTrayOver] = useState(false);
  const cells = Array.from({ length: 35 }, (_, i) => i - FIRST_DOW + 1);
  const drag = (t: Task) => ({
    draggable: !!onSetDue,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData("text/plain", t.id);
      e.dataTransfer.effectAllowed = "move";
    },
  });
  return (
    <div className="dvs-cal-wrap">
      <div className="dvs-cal">
        <div className="dvs-cal__dow">
          {DOW.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="dvs-cal__grid">
          {cells.map((day, i) => {
            const valid = day >= 1 && day <= 31;
            const items = valid ? tasks.filter((t) => t.due === day) : [];
            return (
              <div
                key={i}
                className={`dvs-day ${valid ? "" : "is-out"} ${over === day ? "is-over" : ""} ${day === 5 ? "is-today" : ""}`}
                onDragOver={(e) => {
                  if (!onSetDue || !valid) return;
                  e.preventDefault();
                  setOver(day);
                }}
                onDragLeave={() => setOver((o) => (o === day ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const id = e.dataTransfer.getData("text/plain");
                  if (id && onSetDue && valid) onSetDue(id, day);
                }}
              >
                {valid && <span className="dvs-day__n">{day}</span>}
                {items.slice(0, 2).map((t) => (
                  <span key={t.id} className="dvs-chip" title={t.title} {...drag(t)}>
                    {t.title}
                  </span>
                ))}
                {items.length > 2 && <span className="dvs-more">+{items.length - 2}</span>}
              </div>
            );
          })}
        </div>
      </div>
      {tray && (
        <aside
          className={`dvs-tray ${trayOver ? "is-over" : ""}`}
          aria-label={`${tray.length} without due date`}
          onDragOver={(e) => {
            e.preventDefault();
            setTrayOver(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setTrayOver(false);
          }}
          onDrop={() => setTrayOver(false)}
        >
          <header className="dvs-tray__head">
            <Icon name="calendar" size={14} />
            <span>
              <b>{tray.length}</b> without due date
            </span>
          </header>
          <p className="dvs-tray__hint">Drag onto a day to schedule.</p>
          <div className="dvs-tray__list">
            {tray.map((t) => (
              <span key={t.id} className="dvs-tray__item" {...drag(t)}>
                <Icon name="drag" size={12} className="dvs-grip" />
                <span className="dk-truncate">{t.title}</span>
              </span>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

/* ── Tabs ─────────────────────────────────────────────────── */

function Tabs({ view, setView, counts }: { view: View; setView: (v: View) => void; counts?: Record<View, number> }) {
  const items: [View, string, string][] = [
    ["list", "List", "list"],
    ["board", "Board", "board"],
    ["calendar", "Calendar", "calendar"],
  ];
  return (
    <div className="dvs-tabs" role="tablist" aria-label="Views">
      {items.map(([id, label, icon]) => (
        <button key={id} role="tab" aria-selected={view === id} className="dvs-tab" onClick={() => setView(id)}>
          <Icon name={icon} size={14} />
          {label}
          {counts && <span className="dvs-tab__count">{counts[id]}</span>}
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────── BAD ─────────────────────────── */

export function Bad() {
  const [view, setView] = useState<View>("list");
  const [note, setNote] = useState<string | null>(null);
  const seen = useRef<Set<View>>(new Set(["list"]));
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (v: View) => {
    setView(v);
    if (!seen.current.has(v)) {
      seen.current.add(v);
      const msg =
        v === "board"
          ? "Board shows 10 of 60 tasks: Tomás saved “Assignee = me” on this shared view. Nothing on screen says so."
          : v === "calendar"
            ? "19 tasks have no due date. The calendar just drops them."
            : null;
      if (msg) {
        setNote(msg);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setNote(null), 4200);
      }
    }
  };

  return (
    <div className="dvs-root">
      <header className="dvs-head">
        <h3>Q4 Sprint</h3>
        <span className="dk-grow" />
        <Tabs view={view} setView={go} />
      </header>
      <div className="dvs-body">
        {view === "list" && <ListView tasks={TASKS0} />}
        {view === "board" && <BoardView tasks={TASKS0.filter((t) => t.assignee === ME.id)} />}
        {view === "calendar" && <CalendarView tasks={TASKS0} />}
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

export function Good() {
  const [view, setView] = useState<View>("list");
  const [tasks, setTasks] = useState<Task[]>(TASKS0);
  const [mine, setMine] = useState(false);
  const [dirty, setDirty] = useState(false);
  const toast = useToast(4500);

  const boardTasks = mine ? tasks.filter((t) => t.assignee === ME.id) : tasks;
  const dated = tasks.filter((t) => t.due !== null);
  const undated = tasks.filter((t) => t.due === null);
  const counts: Record<View, number> = { list: tasks.length, board: boardTasks.length, calendar: dated.length };

  const update = (id: string, patch: Partial<Task>, msg: string) => {
    const before = tasks.find((t) => t.id === id);
    if (!before) return;
    const prev: Partial<Task> = {};
    (Object.keys(patch) as (keyof Task)[]).forEach((k) => ((prev as Record<string, unknown>)[k] = before[k]));
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    toast.show(
      <>
        <span>{msg}</span>
        <button
          onClick={() => {
            setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...prev } : t)));
            toast.hide();
          }}
        >
          Undo
        </button>
      </>,
    );
  };

  const chips =
    view === "list" ? (
      <>
        <span className="dvs-fchip">
          <span className="dk-faint">Sort</span> Due date
        </span>
        <span className="dvs-fchip dvs-fchip--muted">No filters</span>
      </>
    ) : view === "board" ? (
      <>
        <span className="dvs-fchip">
          <span className="dk-faint">Group by</span> Status
        </span>
        <button className={`dvs-fchip dvs-fchip--btn ${mine ? "is-on" : ""}`} aria-pressed={mine} onClick={() => (setMine(!mine), setDirty(true))}>
          <span className="dk-faint">Assignee</span> {mine ? "Mina Park (me)" : "Anyone"}
          <Icon name="chevron-down" size={12} />
        </button>
      </>
    ) : (
      <>
        <span className="dvs-fchip">
          <span className="dk-faint">Date field</span> Due date
        </span>
        <span className="dvs-fchip">
          <span className="dk-faint">Month</span> December 2026
        </span>
      </>
    );

  return (
    <div className="dvs-root">
      <header className="dvs-head">
        <h3>Q4 Sprint</h3>
        <span className="dk-grow" />
        <Tabs view={view} setView={setView} counts={counts} />
      </header>
      <div className="dvs-filters">
        {chips}
        <span className="dk-grow" />
        {view === "board" && dirty && (
          <span className="dvs-dirty" role="status">
            <span className="dk-faint">Changes only visible to you ·</span>
            <button
              className="dvs-link"
              onClick={() => {
                setDirty(false);
                toast.show("Board view saved for everyone in Halcyon Labs");
              }}
            >
              Save for everyone
            </button>
            <button
              className="dvs-link dvs-link--muted"
              onClick={() => {
                setMine(false);
                setDirty(false);
              }}
            >
              Reset
            </button>
          </span>
        )}
      </div>
      <div className="dvs-body">
        {view === "list" && <ListView tasks={[...tasks].sort((a, b) => (a.due ?? 99) - (b.due ?? 99))} />}
        {view === "board" && (
          <BoardView
            tasks={boardTasks}
            onMove={(id, s) => {
              const t = tasks.find((x) => x.id === id);
              if (t && t.status !== s) update(id, { status: s }, `${id} moved to ${s}`);
            }}
          />
        )}
        {view === "calendar" && (
          <CalendarView
            tasks={dated}
            tray={undated}
            onSetDue={(id, day) => {
              const t = tasks.find((x) => x.id === id);
              if (t && t.due !== day) update(id, { due: day }, `Due date set to Dec ${day}`);
            }}
          />
        )}
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Compare List, Board and Calendar. In Good, drag a card to “In review” and an undated task onto a day.",
  height: 520,
};
