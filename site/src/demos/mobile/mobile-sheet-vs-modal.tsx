import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type Ref, type WheelEvent } from "react";
import "./mobile-sheet-vs-modal.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { PEOPLE, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { useFinger } from "./mob-shared";

const TEAM: Person[] = [
  ...PEOPLE,
  { id: "noor", name: "Noor Haddad", initials: "NH", hue: 100, role: "Member", email: "noor@halcyon.test" },
  { id: "kai", name: "Kai Lindqvist", initials: "KL", hue: 230, role: "Member", email: "kai@halcyon.test" },
];

const ACTIVITY = [
  "Priya moved this to Todo",
  "Ada added label “mobile”",
  "Sam linked REL-130",
  "Tomás commented",
  "Mina set priority to High",
  "Leo was mentioned",
  "Priya created the issue",
];

function TaskPage({ assignee, onAssign, assignRef }: { assignee: string; onAssign: () => void; assignRef?: Ref<HTMLButtonElement> }) {
  const p = TEAM.find((x) => x.id === assignee)!;
  return (
    <>
      <header className="sm-head">
        <Icon name="chevron-left" size={22} stroke={2} />
        <b>REL-139</b>
        <Icon name="more-h" size={22} stroke={2.2} />
      </header>
      <div className="sm-body">
        <h2 className="sm-title">Onboarding checklist skips team invite step</h2>
        <dl className="sm-props">
          <div>
            <dt>Status</dt>
            <dd><StatusDot status="Todo" /> Todo</dd>
          </div>
          <div>
            <dt>Assignee</dt>
            <dd>
              <button ref={assignRef} className="sm-assign" onClick={onAssign} aria-haspopup="dialog">
                <Avatar p={p} size={22} /> {p.name}
                <Icon name="chevron-down" size={14} />
              </button>
            </dd>
          </div>
          <div>
            <dt>Project</dt>
            <dd>Mobile onboarding</dd>
          </div>
        </dl>
        <h3 className="sm-sub">Activity</h3>
        <ul className="sm-activity">
          {ACTIVITY.map((a, i) => (
            <li key={i}>
              <span className="sm-dot" /> {a}
              <span className="sm-when">{i + 1}d</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/* ── Bad: desktop modal shrunk to a phone ─────────────────────────── */
export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const finger = useFinger(rootRef, 8, 8);
  const [open, setOpen] = useState(false);
  const [assignee, setAssignee] = useState("priya");
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const leaked = useRef(false);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const flash = (s: string) => {
    setNote(s);
    timers.current.push(window.setTimeout(() => setNote(null), 3200));
  };

  const onListWheel = (e: WheelEvent<HTMLUListElement>) => {
    const el = e.currentTarget;
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    const atTop = el.scrollTop <= 0;
    if ((atEnd && e.deltaY > 0) || (atTop && e.deltaY < 0)) {
      // no overscroll-behavior: the scroll chains to the page behind
      if (pageRef.current) pageRef.current.scrollTop += e.deltaY;
      if (!leaked.current) {
        leaked.current = true;
        flash("Scroll chained to the page behind the modal.");
      }
    }
  };

  const onClose = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) return setOpen(false);
    const r = finger.land(e.clientX, e.clientY, "[data-close]");
    finger.show(r.x, r.y, r.hit ? "ok" : "miss");
    if (r.hit) setOpen(false);
    else flash("Missed the 16px ✕ in the top corner. Try again.");
  };

  return (
    <div ref={rootRef} className="sm-root">
      <div ref={pageRef} className="sm-page">
        <TaskPage assignee={assignee} onAssign={() => setOpen(true)} />
      </div>
      {open && (
        <>
          <div className="sm-dim" onClick={() => flash("Tapping outside does nothing.")} />
          <div className="sm-modal" role="dialog" aria-label="Assign to">
            <div className="sm-modal__head">
              <b>Assign to</b>
              <button className="sm-x" data-close aria-label="Close" onClick={onClose}>
                <Icon name="x" size={12} stroke={2} />
              </button>
            </div>
            <ul className="sm-modal__list" onWheel={onListWheel}>
              {TEAM.map((p) => (
                <li key={p.id}>
                  <button
                    className={`sm-mrow ${assignee === p.id ? "is-on" : ""}`}
                    onClick={() => {
                      setAssignee(p.id);
                      setOpen(false);
                    }}
                  >
                    <Avatar p={p} size={20} />
                    <span>{p.name}</span>
                    {assignee === p.id && <Icon name="check" size={14} />}
                  </button>
                </li>
              ))}
            </ul>
            <div className="sm-modal__foot">
              <button className="sm-unassign">Unassign</button>
            </div>
          </div>
        </>
      )}
      {finger.node}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good: draggable bottom sheet ─────────────────────────────────── */
export function Good() {
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [assignee, setAssignee] = useState("priya");
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const assignRef = useRef<HTMLButtonElement>(null);
  const d = useRef<{ y: number; t: number; lastY: number; lastT: number; active: boolean }>({ y: 0, t: 0, lastY: 0, lastT: 0, active: false });
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const open = phase !== "closed";

  const close = (why?: string) => {
    if (phase !== "open") return;
    setPhase("closing");
    setDrag(0);
    if (why) {
      setNote(why);
      timers.current.push(window.setTimeout(() => setNote(null), 2200));
    }
    timers.current.push(
      window.setTimeout(() => {
        setPhase("closed");
        setQ("");
        assignRef.current?.focus({ preventScroll: true });
      }, 280),
    );
  };

  useEffect(() => {
    if (phase !== "open") return;
    const raf = requestAnimationFrame(() => sheetRef.current?.querySelector<HTMLElement>('[aria-selected="true"], .sm-srow')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("input,button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    d.current = { y: e.clientY, t: performance.now(), lastY: e.clientY, lastT: performance.now(), active: true };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!d.current.active) return;
    const dy = e.clientY - d.current.y;
    // rubber-band upward, follow the finger downward
    setDrag(dy > 0 ? dy : dy / 6);
    d.current.lastY = e.clientY;
    d.current.lastT = performance.now();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!d.current.active) return;
    d.current.active = false;
    const dy = e.clientY - d.current.y;
    const dt = Math.max(1, performance.now() - d.current.t);
    const v = dy / dt; // px/ms
    if (dy > 110 || (v > 0.45 && dy > 20)) close("Swiped down to dismiss.");
    else setDrag(0);
  };

  const team = TEAM.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className={`sm-root sm-root--good ${open ? "is-open" : ""}`} onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className={`sm-page sm-page--scaled ${phase === "open" ? "is-back" : ""}`} aria-hidden={open || undefined}>
        <TaskPage assignee={assignee} onAssign={() => setPhase("open")} assignRef={assignRef} />
      </div>
      {open && (
        <>
          <div
            className={`sm-backdrop ${phase === "closing" ? "is-out" : ""}`}
            style={drag > 0 ? { opacity: Math.max(0, 1 - drag / 400) } : undefined}
            onClick={() => close("Tapped outside to dismiss.")}
          />
          <div
            ref={sheetRef}
            className={`sm-sheet ${phase === "closing" ? "is-out" : ""} ${d.current.active ? "is-dragging" : ""}`}
            style={drag ? { transform: `translateY(${drag}px)` } : undefined}
            role="dialog"
            aria-modal="true"
            aria-label="Assign to"
          >
            <div className="sm-sheet__grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <span className="sm-handle" aria-hidden />
              <div className="sm-sheet__head">
                <b>Assign to</b>
                <span className="sm-faint">{TEAM.length} teammates</span>
              </div>
              <label className="sm-search">
                <Icon name="search" size={18} />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teammates" aria-label="Search teammates" enterKeyHint="search" />
              </label>
            </div>
            <ul className="sm-sheet__list" role="listbox" aria-label="Teammates">
              {team.map((p) => (
                <li key={p.id} role="none">
                  <button
                    role="option"
                    aria-selected={assignee === p.id}
                    className="sm-srow"
                    onClick={() => {
                      setAssignee(p.id);
                      close();
                    }}
                  >
                    <Avatar p={p} size={34} />
                    <span className="sm-srow__t">
                      <span>{p.name}</span>
                      <small>{p.role} · {p.email}</small>
                    </span>
                    {assignee === p.id && <Icon name="check" size={20} stroke={2.2} />}
                  </button>
                </li>
              ))}
              {team.length === 0 && <li className="sm-empty">No teammates match “{q}”.</li>}
            </ul>
            <div className="sm-sheet__foot">
              <button className="sm-cancel" onClick={() => close()}>
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tap the assignee, scroll the list past its end, then try to close it. On Do, drag the sheet down.",
};
