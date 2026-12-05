import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./motion-list-reorder-flip.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, person } from "../kit/data";
import type { DemoModule } from "../registry";
import { LabButton, MotionLab, useMotionLab } from "./motion-shared-a";

const ROWS = ISSUES.slice(0, 7);
const BY_KEY = new Map(ROWS.map((i) => [i.key, i]));
const INITIAL = ROWS.map((i) => i.key);
const MOVER = person("priya");
// remote moves (from index → to index), cycled
const MOVES: [number, number][] = [
  [5, 1],
  [2, 6],
  [6, 0],
  [0, 4],
  [3, 1],
  [1, 5],
];
const DELAY = 1500;

const moveIn = (order: string[], from: number, to: number) => {
  const next = [...order];
  const [k] = next.splice(from, 1);
  next.splice(to, 0, k);
  return { next, moved: k };
};

function Row({ k, moved, onOpen }: { k: string; moved?: boolean; onOpen: (k: string) => void }) {
  const i = BY_KEY.get(k)!;
  return (
    <li data-id={k} className="mlr-row" data-moved={moved || undefined}>
      <span className="mlr-tint" aria-hidden>
        <span className="mlr-by">
          <Avatar p={MOVER} size={16} /> moved by {MOVER.name.split(" ")[0]}
        </span>
      </span>
      <button type="button" className="mlr-hit" onClick={() => onOpen(k)}>
        <Icon name="drag" size={13} className="mlr-grip" />
        <StatusDot status={i.status} />
        <span className="mlr-key">{i.key}</span>
        <span className="mlr-title">{i.title}</span>
        <Avatar id={i.assignee} size={18} />
      </button>
    </li>
  );
}

function useSchedule() {
  const ts = useRef<number[]>([]);
  useEffect(() => () => ts.current.forEach((t) => window.clearTimeout(t)), []);
  return {
    add: (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      ts.current.push(id);
      return id;
    },
    clear: (id?: number) => window.clearTimeout(id),
  };
}

function Readout({ armed }: { armed: boolean }) {
  return (
    <span className="mla__readout mlr-stack" aria-live="polite">
      <span data-on={armed}>arrives in 1.5s · hover a row</span>
      <span data-on={!armed}>&nbsp;</span>
    </span>
  );
}

/* ───────────── Bad: re-render in the new order, rows teleport under the pointer ───────────── */
export function Bad() {
  const lab = useMotionLab();
  const [order, setOrder] = useState(INITIAL);
  const [opened, setOpened] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const step = useRef(0);
  const orderRef = useRef(order);
  orderRef.current = order;
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const underBefore = useRef<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const sched = useSchedule();

  const keyAt = () => {
    const p = pointer.current;
    if (!p) return null;
    return (document.elementFromPoint(p.x, p.y)?.closest("[data-id]") as HTMLElement | null)?.dataset.id ?? null;
  };
  const apply = () => {
    const [f, t] = MOVES[step.current++ % MOVES.length];
    underBefore.current = keyAt();
    setOrder(moveIn(orderRef.current, f, t).next);
  };
  useLayoutEffect(() => {
    const before = underBefore.current;
    underBefore.current = null;
    const after = keyAt();
    if (before && after && before !== after) setNote(`Under your cursor: ${before} became ${after} in one frame.`);
  }, [order]);

  return (
    <div className="mlr-root" {...lab.rootProps}>
      <div className="mlr-app">
        <div className="mlr-head">
          <b>Sprint 14</b>
          <span className="dk-faint">· priority order</span>
          <span className="mlr-status">{opened ? <>Opened {opened}</> : <span className="dk-faint">Priya is viewing</span>}</span>
        </div>
        <ol
          ref={listRef}
          className="mlr-list"
          onPointerMove={(e) => (pointer.current = { x: e.clientX, y: e.clientY })}
          onPointerLeave={() => (pointer.current = null)}
        >
          {order.map((k) => (
            <Row key={k} k={k} onOpen={setOpened} />
          ))}
        </ol>
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          <>
            setOrder(next) → rows <b>teleport</b> 44px in one frame · no FLIP, no deferral
          </>
        }
      >
        <span className="mlr-remote">
          <LabButton
            onClick={() => {
              setArmed(true);
              sched.add(() => {
                setArmed(false);
                apply();
              }, DELAY);
            }}
          >
            Simulate remote move
          </LabButton>
        </span>
        <LabButton onClick={() => [0, 1, 2, 3, 4].forEach((i) => sched.add(apply, i * 120))}>Spam 5 moves</LabButton>
        <Readout armed={armed} />
      </MotionLab>
    </div>
  );
}

/* ───────────── Good: FLIP via WAAPI, retargets from current rects, defers while hovered ───────────── */
export function Good() {
  const lab = useMotionLab();
  const [order, setOrder] = useState(INITIAL);
  const [moved, setMoved] = useState<{ key: string; n: number } | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const step = useRef(0);
  const orderRef = useRef(order);
  orderRef.current = order;
  const listRef = useRef<HTMLOListElement>(null);
  const first = useRef<Map<string, number> | null>(null);
  const hovering = useRef(false);
  const queued = useRef<(() => void) | null>(null);
  const maxWait = useRef<number | undefined>(undefined);
  const sched = useSchedule();

  /** F: read every row's *current* rect (includes in-flight transforms → motion continues from where the eye is). */
  const measure = () => {
    const m = new Map<string, number>();
    listRef.current?.querySelectorAll<HTMLElement>(":scope > [data-id]").forEach((el) => m.set(el.dataset.id!, el.getBoundingClientRect().top));
    return m;
  };
  const apply = () => {
    const [f, t] = MOVES[step.current++ % MOVES.length];
    const { next, moved: key } = moveIn(orderRef.current, f, t);
    first.current = measure();
    orderRef.current = next;
    setOrder(next);
    setMoved((m) => ({ key, n: (m?.n ?? 0) + 1 }));
  };
  const flush = () => {
    sched.clear(maxWait.current);
    const q = queued.current;
    queued.current = null;
    setWaiting(false);
    q?.();
  };
  /** Remote change: if the pointer is over the list, hold it (max 3s) so the target never changes under the cursor. */
  const remote = () => {
    if (!hovering.current) return apply();
    queued.current = apply;
    setWaiting(true);
    setNote("Held Priya's move while your pointer is on the list. It lands when you leave (max 3s).");
    maxWait.current = sched.add(flush, 3000);
  };

  useLayoutEffect(() => {
    const f = first.current;
    first.current = null;
    const list = listRef.current;
    if (!f || !list) return;
    const k = lab.kRef.current;
    const reduce = lab.reducedRef.current;
    const rows = [...list.querySelectorAll<HTMLElement>(":scope > [data-id]")];
    rows.forEach((el) => el.getAnimations().forEach((a) => a.cancel())); // retarget: drop old FLIPs first
    const last = rows.map((el) => el.getBoundingClientRect().top); // L: all reads before any write
    rows.forEach((el, i) => {
      const dy = (f.get(el.dataset.id!) ?? last[i]) - last[i]; // I
      if (!dy || reduce) return;
      el.animate({ transform: [`translateY(${dy}px)`, "none"] }, { duration: 300 * k, easing: "cubic-bezier(0.2, 0, 0, 1)" }); // P
    });
    const m = moved && list.querySelector<HTMLElement>(`[data-id="${moved.key}"] .mlr-tint`);
    if (m) {
      m.getAnimations().forEach((a) => a.cancel());
      m.animate({ opacity: [0, 1, 1, 0], offset: [0, 0.1, 0.6, 1] }, { duration: 1500 * k, easing: "linear" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  return (
    <div className="mlr-root" {...lab.rootProps}>
      <div className="mlr-app">
        <div className="mlr-head">
          <b>Sprint 14</b>
          <span className="dk-faint">· priority order</span>
          <span className="mlr-status mlr-stack">
            <span data-on={waiting} className="mlr-wait">
              <Avatar p={MOVER} size={16} /> Priya moved an issue · waiting for you
            </span>
            <span data-on={!waiting && !!opened}>Opened {opened}</span>
            <span data-on={!waiting && !opened} className="dk-faint">
              Priya is viewing
            </span>
          </span>
        </div>
        <ol
          ref={listRef}
          className="mlr-list"
          style={{ "--mover": `oklch(0.94 0.05 ${MOVER.hue})`, "--mover-ink": `oklch(0.42 0.1 ${MOVER.hue})` } as CSSProperties}
          onPointerEnter={() => (hovering.current = true)}
          onPointerLeave={() => {
            hovering.current = false;
            if (queued.current) flush();
          }}
        >
          {order.map((k) => (
            <Row key={k} k={k} moved={moved?.key === k} onOpen={setOpened} />
          ))}
        </ol>
        {note && <Note tone="good">{note}</Note>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          lab.reduced ? (
            <>
              reduced: rows swap <i>instantly</i>, moved row flashes Priya's tint · still deferred while hovered
            </>
          ) : (
            <>
              FLIP: getBoundingClientRect → reorder → el.animate(<i>translateY(Δ)→none</i>, <i>300ms cubic-bezier(.2,0,0,1)</i>)
            </>
          )
        }
      >
        <span className="mlr-remote">
          <LabButton
            onClick={() => {
              setArmed(true);
              sched.add(() => {
                setArmed(false);
                remote();
              }, DELAY);
            }}
          >
            Simulate remote move
          </LabButton>
        </span>
        <LabButton onClick={() => [0, 1, 2, 3, 4].forEach((i) => sched.add(apply, i * 120))}>Spam 5 moves</LabButton>
        <Readout armed={armed} />
      </MotionLab>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click Simulate remote move, then rest your pointer on row 3 before it lands. Then try Spam 5 moves at 5×.",
  height: 460,
};
