import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import "./motion-toast-stacking.css";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, person, type Status } from "../kit/data";
import type { DemoModule } from "../registry";
import { LabButton, MotionLab, rubber, useMotionLab } from "./motion-shared-a";

/* ── shared content ─────────────────────────────────────────────── */
const EVENTS = [
  { who: "tomas", text: "moved REL-142 to In review" },
  { who: "priya", text: "moved REL-139 to In progress" },
  { who: "ada", text: "moved REL-137 to Done" },
  { who: "sam", text: "moved REL-121 to In progress" },
  { who: "leo", text: "moved REL-128 to Todo" },
  { who: "mina", text: "moved REL-133 to In review" },
];
type T = { id: number; who: string; text: string };
/** Each pane gets its own feed so both sides receive the same toasts in the same order. */
function useFeed() {
  const seq = useRef(0);
  return (): T => {
    const e = EVENTS[seq.current % EVENTS.length];
    return { id: ++seq.current, ...e };
  };
}
const LIFE = 4000;

const COLS: Status[] = ["Todo", "In progress", "In review"];
function Board() {
  return (
    <div className="mts-board">
      {COLS.map((c) => (
        <div key={c} className="mts-col">
          <div className="mts-colhead">
            <StatusDot status={c} /> {c}
          </div>
          {ISSUES.filter((i) => i.status === c)
            .slice(0, 3)
            .map((i) => (
              <div key={i.key} className="mts-card">
                <div className="mts-cardkey">{i.key}</div>
                <div className="mts-cardtitle">{i.title}</div>
                <Avatar id={i.assignee} size={18} />
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

function ToastBody({ t }: { t: T }) {
  const p = person(t.who);
  return (
    <>
      <Avatar p={p} size={26} />
      <div className="mts-tbody">
        <div className="mts-ttitle">
          <b>{p.name.split(" ")[0]}</b> {t.text}
        </div>
        <div className="mts-tsub">Atlas board · just now</div>
      </div>
    </>
  );
}

function useTimers() {
  const ts = useRef<number[]>([]);
  useEffect(() => () => ts.current.forEach((t) => window.clearTimeout(t)), []);
  return {
    add: (fn: () => void, ms: number) => void ts.current.push(window.setTimeout(fn, ms)),
  };
}

/* ───────────── Bad: keyframes + top offsets + key-by-index + blind timers ───────────── */
export function Bad() {
  const lab = useMotionLab();
  const next = useFeed();
  const [toasts, setToasts] = useState<T[]>(() => [next(), next()]);
  const hovered = useRef<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const timers = useTimers();

  const add = () => {
    const t = next();
    setToasts((cur) => [t, ...cur]);
    // 4s, no matter what: hover, hidden tab, nothing pauses it
    timers.add(() => {
      if (hovered.current === t.id) setNote("That toast vanished while you were reading it.");
      setToasts((cur) => cur.filter((x) => x.id !== t.id));
    }, LIFE);
  };
  useEffect(() => {
    toasts.forEach((t) =>
      timers.add(() => {
        if (hovered.current === t.id) setNote("That toast vanished while you were reading it.");
        setToasts((cur) => cur.filter((x) => x.id !== t.id));
      }, LIFE + 2000),
    );
    // seed only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const burst = () => {
    for (let i = 0; i < 5; i++) timers.add(add, i * 200);
  };

  return (
    <div className="mts-root mts-root--bad" {...lab.rootProps}>
      <div className="mts-app">
        <div className="mts-head">
          <b>Atlas launch</b> <span className="dk-faint">Board</span>
        </div>
        <Board />
        <div className="mts-bad-toaster" aria-live="polite">
          {toasts.map((t, i) => (
            // key includes the index: every new toast remounts the whole stack and restarts every keyframe
            <div
              key={`${t.id}:${i}`}
              className="mts-toast mts-bad-toast"
              style={{ bottom: i * 72 }}
              onPointerEnter={() => (hovered.current = t.id)}
              onPointerLeave={() => (hovered.current = null)}
            >
              <ToastBody t={t} />
            </div>
          ))}
        </div>
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          <>
            <b>@keyframes</b> slideUp 300ms · position: <b>bottom: i × 72px</b> · key={"{"}id+index{"}"} · setTimeout(4000) ignores hover
          </>
        }
      >
        <span className="mts-fire">
          <LabButton onClick={burst}>Fire 5 toasts in 1s</LabButton>
        </span>
      </MotionLab>
    </div>
  );
}

/* ───────────── Good: Sonner-style transform stack, transitions, paused timers, swipe ───────────── */
type GT = T & { removing?: boolean; swiped?: boolean; left: number };
const GAP = 8;
const VISIBLE = 3;

export function Good() {
  const lab = useMotionLab();
  const next = useFeed();
  const [toasts, setToasts] = useState<GT[]>(() => [next(), next()].map((t) => ({ ...t, left: LIFE + 2000 })));
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const toastsRef = useRef(toasts);
  toastsRef.current = toasts;
  const paused = expanded || hidden;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const timers = useTimers();
  const [swipeNote, setSwipeNote] = useState<string | null>(null);

  // Timers pause while hovered and while the tab is hidden.
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    let last = performance.now();
    const iv = window.setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (pausedRef.current) return;
      const expired: number[] = [];
      for (const t of toastsRef.current) {
        if (t.removing) continue;
        t.left -= dt;
        if (t.left <= 0) expired.push(t.id);
      }
      if (expired.length) remove(expired);
    }, 100);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(iv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = (ids: number[], swiped = false) => {
    setToasts((cur) => cur.map((t) => (ids.includes(t.id) ? { ...t, removing: true, swiped } : t)));
    timers.add(() => setToasts((cur) => cur.filter((t) => !ids.includes(t.id))), 400 * lab.kRef.current);
  };
  const add = () => setToasts((cur) => [{ ...next(), left: LIFE }, ...cur]);
  const burst = () => {
    for (let i = 0; i < 5; i++) timers.add(add, i * 200);
  };

  const live = toasts.filter((t) => !t.removing);
  const frontH = heights[live[0]?.id] ?? 52;
  let acc = 0;
  const offsets = new Map<number, number>();
  live.forEach((t) => {
    offsets.set(t.id, acc);
    acc += (heights[t.id] ?? 52) + GAP;
  });

  return (
    <div className="mts-root mts-root--good" {...lab.rootProps}>
      <div className="mts-app">
        <div className="mts-head">
          <b>Atlas launch</b> <span className="dk-faint">Board</span>
        </div>
        <Board />
        <ol
          className="mts-toaster"
          data-expanded={expanded}
          aria-live="polite"
          aria-label="Notifications"
          style={{ "--front-h": `${frontH}px`, height: expanded ? acc - GAP : frontH + 2 * 14 } as CSSProperties}
          onPointerEnter={() => setExpanded(true)}
          onPointerLeave={() => setExpanded(false)}
        >
          {toasts.map((t) => {
            const i = t.removing ? -1 : live.indexOf(t);
            return (
              <GoodToast
                key={t.id}
                t={t}
                index={i}
                offset={offsets.get(t.id) ?? 0}
                onHeight={(h) => setHeights((cur) => (cur[t.id] === h ? cur : { ...cur, [t.id]: h }))}
                onSwipe={(v) => {
                  setSwipeNote(`Swiped away at ${v.toFixed(2)} px/ms`);
                  remove([t.id], true);
                }}
              />
            );
          })}
        </ol>
        {swipeNote && <Note tone="good">{swipeNote}</Note>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          lab.reduced ? (
            <>
              reduced: <i>opacity 400ms</i> in place, no translate · timers still pause on hover
            </>
          ) : (
            <>
              transition: <i>transform 400ms ease</i> · translateY(<i>-14px×i</i>) scale(<i>1−.05×i</i>) · @starting-style {"{"} translateY(100%) {"}"}
            </>
          )
        }
      >
        <span className="mts-fire">
          <LabButton onClick={burst}>Fire 5 toasts in 1s</LabButton>
        </span>
        <span className="mla__readout" aria-live="polite">
          <span className="mts-stack">
            <span data-on={!paused}>timers running</span>
            <span data-on={paused}>timers paused</span>
          </span>
        </span>
      </MotionLab>
    </div>
  );
}

function GoodToast({
  t,
  index,
  offset,
  onHeight,
  onSwipe,
}: {
  t: GT;
  index: number;
  offset: number;
  onHeight: (h: number) => void;
  onSwipe: (v: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y0: number; t0: number; id: number } | null>(null);
  // A leaving toast fades where it is: keep its last slot instead of jumping to the front.
  const slot = useRef({ index, offset });
  if (!t.removing) slot.current = { index, offset };
  const pos = slot.current;
  useEffect(() => {
    if (ref.current) onHeight(ref.current.offsetHeight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const down = (e: RPointerEvent) => {
    if (t.removing) return;
    drag.current = { y0: e.clientY, t0: e.timeStamp, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (card.current) card.current.style.transition = "none";
  };
  const move = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d || !card.current) return;
    const dy = e.clientY - d.y0;
    // 1:1 toward the exit edge, resistance the other way
    const y = dy >= 0 ? dy : -rubber(-dy, 60);
    card.current.style.transform = `translateY(${y}px)`;
  };
  const up = (e: RPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !card.current) return;
    const dy = e.clientY - d.y0;
    const v = Math.abs(dy) / Math.max(1, e.timeStamp - d.t0); // px/ms, Sonner-style average
    card.current.style.transition = "";
    if (dy > 45 || (dy > 4 && v > 0.11)) {
      card.current.style.transform = "";
      onSwipe(v);
    } else card.current.style.transform = "";
  };

  return (
    <li
      ref={ref}
      className="mts-gt"
      data-front={pos.index === 0}
      data-hidden={pos.index >= VISIBLE}
      data-removing={!!t.removing}
      data-swiped={!!t.swiped}
      style={{ "--i": Math.max(0, pos.index), "--offset": `${pos.offset}px` } as CSSProperties}
    >
      <div ref={card} className="mts-toast mts-gcard" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <ToastBody t={t} />
      </div>
    </li>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Fire 5 toasts in 1s on both sides. On the right, hover the stack to read it (timers pause), or flick a toast down.",
  height: 460,
  frame: "browser",
};
