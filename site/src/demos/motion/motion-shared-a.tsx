// Shared helpers for motion demos (set A: modal, toasts, FLIP list, tabs, container transform, sheet).
// Not a demo itself (filename contains "shared", the registry skips it).
//
// - useMotionLab: per-pane Slow-mo (1×/5×) + simulated "Reduced motion" (OR'd with the real media query)
// - MotionLab: the dashed "demo control" strip with a technique code chip
// - Spring: tiny velocity-aware, retargetable spring integrator (research 15 §14.5)
// - rubber: iOS-style rubber-band resistance (§14.6)
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./motion-shared-a.css";

/* ── Reduced motion (real media query) ─────────────────────────────── */
const RM_QUERY = "(prefers-reduced-motion: reduce)";
export function useSystemReducedMotion() {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia(RM_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(RM_QUERY);
    const fn = () => setOn(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return on;
}

export interface Lab {
  /** time multiplier: 1 or 5 */
  k: number;
  slow: boolean;
  setSlow: (v: boolean) => void;
  /** effective reduced motion: in-demo toggle OR system setting */
  reduced: boolean;
  sysReduced: boolean;
  toggleReduced: boolean;
  setToggleReduced: (v: boolean) => void;
  /** spread on the demo root: CSS `--k` for calc() durations + data-reduced */
  rootProps: { style: CSSProperties; "data-reduced": boolean };
  /** live refs for rAF/WAAPI code that must not re-render */
  kRef: { current: number };
  reducedRef: { current: boolean };
}

export function useMotionLab(): Lab {
  const [slow, setSlow] = useState(false);
  const [toggleReduced, setToggleReduced] = useState(false);
  const sysReduced = useSystemReducedMotion();
  const k = slow ? 5 : 1;
  const reduced = toggleReduced || sysReduced;
  const kRef = useRef(k);
  const reducedRef = useRef(reduced);
  kRef.current = k;
  reducedRef.current = reduced;
  return {
    k,
    slow,
    setSlow,
    reduced,
    sysReduced,
    toggleReduced,
    setToggleReduced,
    rootProps: { style: { "--k": k } as CSSProperties, "data-reduced": reduced },
    kRef,
    reducedRef,
  };
}

/* ── The dashed control strip ──────────────────────────────────────── */
export function LabButton({ onClick, children, pressed }: { onClick: () => void; children: ReactNode; pressed?: boolean }) {
  return (
    <button type="button" className="mla-btn" onClick={onClick} aria-pressed={pressed}>
      {children}
    </button>
  );
}

export function MotionLab({
  lab,
  chip,
  children,
  compact = false,
  extra,
  className,
}: {
  lab: Lab;
  /** the technique in one line of code */
  chip: ReactNode;
  /** scenario-specific controls */
  children?: ReactNode;
  /** phone frames: shorter labels */
  compact?: boolean;
  /** optional second row (readouts, sliders) */
  extra?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mla ${compact ? "mla--compact" : ""} ${className ?? ""}`} role="group" aria-label="Demo controls">
      <div className="mla__row">
        {!compact && <span className="mla__tag">Demo</span>}
        <div className="mla__seg" role="radiogroup" aria-label="Slow motion">
          {!compact && <span className="mla__seglabel">Slow-mo</span>}
          {[1, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={lab.k === n}
              aria-label={compact ? `Slow-mo ${n}×` : undefined}
              className="mla__segbtn"
              onClick={() => lab.setSlow(n === 5)}
            >
              {n}×
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mla-switch"
          aria-pressed={lab.reduced}
          disabled={lab.sysReduced}
          title={lab.sysReduced ? "Your system asks for reduced motion" : "Simulate prefers-reduced-motion inside this demo"}
          onClick={() => lab.setToggleReduced(!lab.toggleReduced)}
        >
          <span className="mla-switch__track" aria-hidden>
            <span className="mla-switch__thumb" />
          </span>
          {compact ? "Reduce" : "Reduced motion"}
          {lab.sysReduced && <span className="mla__os">OS</span>}
        </button>
        {children}
      </div>
      {extra && <div className="mla__row mla__row--extra">{extra}</div>}
      <code className="mla__chip">{chip}</code>
    </div>
  );
}

/* ── Spring (research 15 §14.5) ────────────────────────────────────── */
export type SpringCfg = { stiffness: number; damping: number; mass?: number };
/** Apple-style perceptual params → physics (mass 1, bounce ≥ 0) */
export const fromDuration = (duration = 0.35, bounce = 0): SpringCfg => ({
  stiffness: ((2 * Math.PI) / duration) ** 2,
  damping: (4 * Math.PI * (1 - bounce)) / duration,
});

export class Spring {
  x: number;
  v = 0; // units per second
  target: number;
  private raf = 0;
  private done?: () => void;
  constructor(
    x: number,
    private cfg: SpringCfg,
    private onUpdate: (x: number) => void,
    /** slow-mo: simulated seconds advance 1/k as fast as wall time */
    private timeScale: () => number = () => 1,
  ) {
    this.x = this.target = x;
  }
  get running() {
    return this.raf !== 0;
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  set(x: number) {
    this.stop();
    this.x = this.target = x;
    this.v = 0;
    this.onUpdate(x);
  }
  /** Retarget anytime; keeps the current velocity unless one is handed over (px/s). */
  to(target: number, velocity?: number, done?: () => void) {
    this.target = target;
    this.done = done;
    if (velocity !== undefined) this.v = velocity;
    if (this.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      let dt = Math.min((now - last) / 1000, 1 / 30) / this.timeScale(); // clamp tab-switch gaps
      last = now;
      const { stiffness: k, damping: c, mass: m = 1 } = this.cfg;
      for (const h = 1 / 240; dt > 0; dt -= h) {
        const step = Math.min(h, dt);
        const a = (-k * (this.x - this.target) - c * this.v) / m; // Hooke + damping
        this.v += a * step; // semi-implicit Euler
        this.x += this.v * step;
      }
      if (Math.abs(this.v) < 2 && Math.abs(this.x - this.target) < 0.5) {
        this.x = this.target; // perceptual "done"
        this.v = 0;
        this.raf = 0;
        this.onUpdate(this.x);
        this.done?.();
        return;
      }
      this.onUpdate(this.x);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

/** Diminishing pull past a bound: (1 − 1/(d·c/dim + 1))·dim */
export const rubber = (d: number, dim: number, c = 0.55) => (1 - 1 / ((d * c) / dim + 1)) * dim;

/** Cancel running WAAPI animations on an element after freezing their current value inline. */
export function freezeAnimations(el: Element) {
  for (const a of el.getAnimations()) {
    try {
      a.commitStyles();
    } catch {
      /* element not rendered */
    }
    a.cancel();
  }
}
