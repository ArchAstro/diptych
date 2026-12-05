// Shared helpers for motion demos (set B). Not a demo: no Bad/Good exports.
// Demo-control strip (slow-mo, reduced-motion sim), technique chip, spring, PRNG, busy loop.
import { useEffect, useState, type ReactNode } from "react";
import "./motion-shared-b.css";

/* ── motion tokens (research/15-motion.md §15) ───────────────────────── */
export const EASE = {
  out: "cubic-bezier(0.23, 1, 0.32, 1)", // enter / respond
  move: "cubic-bezier(0.2, 0, 0, 1)", // on-screen move (M3 standard)
  exit: "cubic-bezier(0.3, 0, 1, 1)", // leave (M3 accelerate)
};

/* ── reduced motion: real media query + in-demo simulation ───────────── */
const MQ = "(prefers-reduced-motion: reduce)";
export function useReducedMedia() {
  const [on, setOn] = useState(() => typeof matchMedia !== "undefined" && matchMedia(MQ).matches);
  useEffect(() => {
    const mq = matchMedia(MQ);
    const f = () => setOn(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return on;
}

export interface MotionCtl {
  /** Duration multiplier: 1 or 5. Multiply every duration/delay you own by this. */
  slow: number;
  setSlow: (n: number) => void;
  simReduced: boolean;
  setSimReduced: (v: boolean) => void;
  systemReduced: boolean;
  /** true when either the OS or the in-demo toggle asks for reduced motion */
  reduced: boolean;
}
export function useMotionCtl(): MotionCtl {
  const [slow, setSlow] = useState(1);
  const [simReduced, setSimReduced] = useState(false);
  const systemReduced = useReducedMedia();
  return { slow, setSlow, simReduced, setSimReduced, systemReduced, reduced: simReduced || systemReduced };
}

/* ── UI: dashed "demo control" strip ─────────────────────────────────── */
export function MoStrip({
  ctl,
  chip,
  tone,
  reducedNote,
  children,
}: {
  ctl: MotionCtl;
  chip: ReactNode;
  tone: "bad" | "good";
  /** shown next to the toggle when the in-demo reduced sim is on (e.g. "ignored"). Not shown under the
   *  OS setting: site base.css then forces every CSS transition to ~0ms, Bad panes included. */
  reducedNote?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mob-strip" role="group" aria-label="Demo controls">
      <div className="mob-strip__row">
        <span className="mob-strip__tag" aria-hidden>
          demo
        </span>
        <code className={`mob-chip mob-chip--${tone}`} title="Technique used in this pane">
          {chip}
        </code>
      </div>
      <div className="mob-strip__row mob-strip__row--ctl">
        <MoSeg
          label="Speed"
          value={ctl.slow}
          options={[
            [1, "1×"],
            [5, "5×"],
          ]}
          onChange={ctl.setSlow}
        />
        <MoToggle on={ctl.reduced} disabled={ctl.systemReduced} onChange={ctl.setSimReduced}>
          Reduced motion{ctl.systemReduced ? " (OS)" : ""}
        </MoToggle>
        {ctl.simReduced && !ctl.systemReduced && reducedNote ? <span className="mob-strip__note">{reducedNote}</span> : null}
        {children}
      </div>
    </div>
  );
}

export function MoSeg<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <span className="mob-seg" role="radiogroup" aria-label={label}>
      <span className="mob-seg__label">{label}</span>
      {options.map(([v, l]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={v === value} className="mob-seg__opt" onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </span>
  );
}

export function MoToggle({
  on,
  onChange,
  disabled,
  children,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button type="button" className="mob-toggle" aria-pressed={on} disabled={disabled} onClick={() => onChange(!on)}>
      <span className="mob-toggle__box" aria-hidden />
      {children}
    </button>
  );
}

export function MoBtn({ act, onClick, children, disabled }: { act?: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" className="mob-btn" data-act={act} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

/* ── spring (research §14.5): velocity-aware, retargetable ───────────── */
export type SpringCfg = { stiffness: number; damping: number; mass?: number };
export const fromDuration = (duration = 0.35, bounce = 0): SpringCfg => ({
  stiffness: ((2 * Math.PI) / duration) ** 2,
  damping: (4 * Math.PI * (1 - bounce)) / duration,
});
/** Manually-stepped spring (caller owns the rAF loop so many springs share one frame). */
export class Spring {
  x: number;
  v = 0;
  target: number;
  constructor(
    x: number,
    public cfg: SpringCfg,
  ) {
    this.x = this.target = x;
  }
  step(dtSec: number) {
    let dt = Math.min(dtSec, 1 / 30); // clamp tab-switch gaps
    const { stiffness: k, damping: c, mass: m = 1 } = this.cfg;
    for (const h = 1 / 240; dt > 0; dt -= h) {
      const s = Math.min(h, dt);
      const a = (-k * (this.x - this.target) - c * this.v) / m;
      this.v += a * s;
      this.x += this.v * s;
    }
    return this.x;
  }
}

/* ── misc ────────────────────────────────────────────────────────────── */
/** Deterministic PRNG so Bad and Good panes see the same "network". */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Block the main thread (CPU-throttle simulation). */
export function busyWait(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    /* spin */
  }
}

/** Timers that are cleared on unmount. */
export function useTimers() {
  const [bag] = useState(() => new Set<number>());
  useEffect(
    () => () => {
      bag.forEach((t) => window.clearTimeout(t));
      bag.clear();
    },
    [bag],
  );
  return {
    after(ms: number, fn: () => void) {
      const t = window.setTimeout(() => {
        bag.delete(t);
        fn();
      }, ms);
      bag.add(t);
      return t;
    },
    clearAll() {
      bag.forEach((t) => window.clearTimeout(t));
      bag.clear();
    },
  };
}
