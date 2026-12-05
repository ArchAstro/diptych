import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode, type RefObject } from "react";
import "./motion-delete-exit-undo.css";
import { Icon } from "../kit/Icon";
import { Note, StatusDot } from "../kit/primitives";
import { ISSUES, type Status } from "../kit/data";
import type { DemoModule } from "../registry";
import { MoBtn, MoStrip, MoToggle, useMotionCtl, useTimers } from "./motion-shared-b";

interface Task {
  id: string;
  title: string;
  status: Status;
}
const TASKS: Task[] = Array.from({ length: 30 }, (_, i) => {
  const src = ISSUES[i % ISSUES.length];
  return { id: `REL-${160 - i}`, title: src.title, status: src.status };
});

function TopBar({ count }: { count: number }) {
  return (
    <header className="mdx-top">
      <h1>My tasks</h1>
      <span className="mdx-count">{count} tasks</span>
    </header>
  );
}

function RowBody({ t, onDelete, error, onRetry }: { t: Task; onDelete: () => void; error?: boolean; onRetry?: () => void }) {
  return (
    <>
      <div className="mdx-row__main">
        <StatusDot status={t.status} />
        <div className="mdx-row__text">
          <span className="mdx-row__title">{t.title}</span>
          {error ? (
            <span className="mdx-row__err">
              Couldn’t delete: offline.{" "}
              <button type="button" onClick={onRetry}>
                Retry
              </button>
            </span>
          ) : (
            <span className="mdx-row__key">{t.id}</span>
          )}
        </div>
      </div>
      <button type="button" className="mdx-del" aria-label={`Delete ${t.id}`} onClick={onDelete}>
        <Icon name="trash" size={18} />
      </button>
    </>
  );
}

function Tap({ at }: { at: { x: number; y: number; n: number } | null }) {
  return at ? <span key={at.n} className="mdx-tap" style={{ left: at.x, top: at.y }} aria-hidden /> : null;
}
function useTap(stageRef: RefObject<HTMLDivElement | null>) {
  const [tap, setTap] = useState<{ x: number; y: number; n: number } | null>(null);
  const tapEl = (el: Element | null | undefined) => {
    const s = stageRef.current;
    if (!el || !s) return;
    const a = el.getBoundingClientRect();
    const b = s.getBoundingClientRect();
    setTap({ x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, n: performance.now() });
  };
  return { tap, tapEl };
}

/* ───────────── Bad: confirm dialog, then the row vanishes and the list jumps ───────────── */
export function Bad() {
  const ctl = useMotionCtl();
  const [tasks, setTasks] = useState(TASKS);
  const [confirm, setConfirm] = useState<Task | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const [dialogs, setDialogs] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const timers = useTimers();
  const { tap, tapEl } = useTap(stageRef);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const ask = (t: Task) => {
    setConfirm(t);
    setDialogs((n) => n + 1);
  };
  const doDelete = (t: Task) => {
    setConfirm(null);
    setTasks((ts) => ts.filter((x) => x.id !== t.id)); // gone in one frame
    setNote(<>Row vanished in 1 frame. Every row below jumped 56px under your thumb, and there’s no way back.</>);
  };
  const macroDelete = (idx: number, at: number) => {
    timers.after(at, () => {
      const t = tasksRef.current[idx];
      if (!t) return;
      tapEl(stageRef.current?.querySelector(`[data-id="${t.id}"] .mdx-del`));
      ask(t);
    });
    timers.after(at + 650, () => {
      tapEl(stageRef.current?.querySelector(".mdx-confirm-del"));
    });
    timers.after(at + 750, () => {
      const t = tasksRef.current[idx];
      if (t) doDelete(t);
    });
  };

  return (
    <div className="mob-root mdx-root" style={{ "--slow": ctl.slow } as CSSProperties}>
      <div className="mob-stage" ref={stageRef}>
        <TopBar count={tasks.length} />
        <div className="mdx-scroll">
          {tasks.map((t) => (
            <div key={t.id} className="mdx-row mdx-row--bad" data-id={t.id}>
              <div className="mdx-row__inner">
                <div className="mdx-row__fg">
                  <RowBody t={t} onDelete={() => ask(t)} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {confirm && (
          <div className="dk-backdrop mdx-backdrop">
            <div className="dk-dialog mdx-dialog" role="alertdialog" aria-label="Delete task?">
              <h3>Delete task?</h3>
              <p className="dk-muted">
                “{confirm.title}” will be permanently deleted. This can’t be undone.
              </p>
              <div className="mdx-dialog__btns">
                <button type="button" className="dk-btn" onClick={() => setConfirm(null)}>
                  Cancel
                </button>
                <button type="button" className="dk-btn dk-btn--danger mdx-confirm-del" onClick={() => doDelete(confirm)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
        <Tap at={tap} />
        {note && !confirm && <Note tone="bad">{note}</Note>}
      </div>
      <MoStrip ctl={ctl} tone="bad" chip="confirm() → splice(i, 1): no exit, no collapse, no undo" reducedNote="no motion to reduce">
        <MoBtn
          act="del4"
          onClick={() => {
            timers.clearAll();
            macroDelete(3, 0);
          }}
        >
          Delete row 4
        </MoBtn>
        <MoBtn
          act="del3"
          onClick={() => {
            timers.clearAll();
            [0, 1, 2].forEach((k) => macroDelete(3, k * 900));
          }}
        >
          Delete 3 quickly
        </MoBtn>
        <span className="mob-strip__stat">dialogs: {dialogs}</span>
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: fade+slide, then grid-rows collapse, undo toast, rollback ───────────── */
type Phase = "in" | "removing" | "entering";
interface Row extends Task {
  phase: Phase;
  exitX: number; // px the row slides on exit (16 for a tap, full width for a swipe)
  error?: boolean;
}
const FADE = 120;
const COLLAPSE = 200;

export function Good() {
  const ctl = useMotionCtl();
  const slow = ctl.slow;
  const reduced = ctl.reduced;
  const [rows, setRows] = useState<Row[]>(() => TASKS.map((t) => ({ ...t, phase: "in", exitX: -16 })));
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const [fail, setFail] = useState(false);
  const failRef = useRef(fail);
  failRef.current = fail;
  const [toast, setToast] = useState<{ ids: { t: Task; idx: number }[]; open: boolean }>({ ids: [], open: false });
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const [note, setNote] = useState<ReactNode>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const timers = useTimers();
  const toastTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const { tap, tapEl } = useTap(stageRef);

  const patch = (id: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const armToast = () => {
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, open: false })), 5000 * slow);
  };

  /** Reinsert with the reverse animation: gap opens, then the row fades in. */
  const reinsert = (items: { t: Task; idx: number }[], error = false) => {
    setRows((rs) => {
      const next = [...rs];
      [...items]
        .sort((a, b) => a.idx - b.idx)
        .forEach(({ t, idx }) => {
          if (next.some((r) => r.id === t.id)) return;
          next.splice(Math.min(idx, next.length), 0, { ...t, phase: "entering", exitX: -16, error });
        });
      return next;
    });
    // two frames: commit the collapsed state, then let the transition run
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setRows((rs) => rs.map((r) => (r.phase === "entering" ? { ...r, phase: "in" } : r)))),
    );
  };

  const remove = (id: string, exitX = -16) => {
    const idx = rowsRef.current.findIndex((r) => r.id === id);
    const row = rowsRef.current[idx];
    if (!row || row.phase === "removing") return;
    patch(id, { phase: "removing", exitX, error: false });
    setNote(null);
    const task: Task = { id: row.id, title: row.title, status: row.status };
    // optimistic: toast now, request in flight
    const batch = toastRef.current.open ? [...toastRef.current.ids, { t: task, idx }] : [{ t: task, idx }];
    setToast({ ids: batch, open: true });
    armToast();
    timers.after((reduced ? FADE : FADE + COLLAPSE) * slow, () => setRows((rs) => rs.filter((r) => r.id !== id)));
    if (failRef.current) {
      timers.after(700 * slow, () => {
        setToast((tt) => ({ ids: tt.ids.filter((x) => x.t.id !== id), open: tt.ids.length > 1 && tt.open }));
        reinsert([{ t: task, idx }], true);
        setNote(<>Server said no: the row animated back to where it was, with the error inline.</>);
      });
    }
  };
  const undo = () => {
    const items = toastRef.current.ids;
    setToast({ ids: [], open: false });
    window.clearTimeout(toastTimer.current);
    reinsert(items);
  };

  /* swipe to delete (past 40% of the width) */
  const drag = useRef<{ id: string; x0: number; dx: number; w: number; el: HTMLElement } | null>(null);
  const onDown = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    drag.current = { id, x0: e.clientX, dx: 0, w: el.getBoundingClientRect().width, el };
    el.style.transition = "none";
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    d.dx = Math.min(0, e.clientX - d.x0);
    d.el.style.transform = `translateX(${d.dx}px)`;
    d.el.parentElement?.style.setProperty("--reveal", String(Math.min(1, -d.dx / (d.w * 0.4))));
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (-d.dx > d.w * 0.4) {
      d.el.style.transition = "";
      d.el.style.transform = "";
      remove(d.id, d.dx - d.w * 0.6); // keeps travelling in the swipe direction
      return;
    }
    // below threshold: settle back, interruptible, no delay
    d.el.style.transition = `transform ${200 * slow}ms cubic-bezier(0.23, 1, 0.32, 1)`;
    d.el.style.transform = "";
    d.el.parentElement?.style.setProperty("--reveal", "0");
    const el = d.el;
    timers.after(200 * slow, () => {
      if (drag.current?.el !== el) el.style.transition = "";
    });
  };

  const macroTap = (idx: number, at: number) =>
    timers.after(at, () => {
      const live = rowsRef.current.filter((r) => r.phase !== "removing");
      const r = live[idx];
      if (!r) return;
      tapEl(stageRef.current?.querySelector(`[data-id="${r.id}"] .mdx-del`));
      remove(r.id);
    });

  const count = rows.filter((r) => r.phase !== "removing").length;
  return (
    <div
      className={`mob-root mdx-root${reduced ? " is-reduced" : ""}`}
      style={{ "--slow": slow, "--fade": `${FADE * slow}ms`, "--collapse": `${COLLAPSE * slow}ms` } as CSSProperties}
    >
      <div className="mob-stage" ref={stageRef}>
        <TopBar count={count} />
        <div className="mdx-scroll">
          {rows.map((r) => (
            <div
              key={r.id}
              className="mdx-row mdx-row--good"
              data-id={r.id}
              data-phase={r.phase}
              data-error={r.error || undefined}
              style={{ "--exit-x": `${r.exitX}px` } as CSSProperties}
              aria-hidden={r.phase === "removing" || undefined}
            >
              <div className="mdx-row__inner">
                <div className="mdx-row__under" aria-hidden>
                  <Icon name="trash" size={18} />
                </div>
                <div className="mdx-row__fg" onPointerDown={(e) => onDown(e, r.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
                  <RowBody t={r} error={r.error} onDelete={() => remove(r.id)} onRetry={() => remove(r.id)} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className={`mdx-toast${toast.open ? " is-open" : ""}`} role="status" aria-live="polite">
          <span>{toast.ids.length > 1 ? `${toast.ids.length} tasks deleted` : "Task deleted"}</span>
          <button type="button" onClick={undo} tabIndex={toast.open ? 0 : -1}>
            Undo
          </button>
        </div>
        <Tap at={tap} />
        {note && <Note tone="good">{note}</Note>}
      </div>
      <MoStrip ctl={ctl} tone="good" chip="fade+slide 120ms → grid-template-rows 1fr→0fr 200ms · undo toast">
        <MoBtn act="del4" onClick={() => macroTap(3, 0)}>
          Delete row 4
        </MoBtn>
        <MoBtn
          act="del3"
          onClick={() => {
            [0, 1, 2].forEach((k) => macroTap(3, k * 160));
          }}
        >
          Delete 3 quickly
        </MoBtn>
        <MoToggle on={fail} onChange={setFail}>
          Fail server
        </MoToggle>
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Delete a task with the trash icon (or swipe a Good row left), then try deleting three in a row and hit Undo.",
};
