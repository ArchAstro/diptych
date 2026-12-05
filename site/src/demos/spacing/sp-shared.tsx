// Shared helpers for the spacing demos. Not a demo itself (no Bad/Good exports).
// Spacing is invisible, so every demo reveals it with overlays computed from the
// real DOM (getBoundingClientRect / getComputedStyle). Numbers shown are true.
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import "./sp-shared.css";

/** The 4px-based scale every spacing demo is judged against. */
export const SCALE = [0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96];
/** Atlassian-style numeric token names (space-100 = 8). */
export const TOKEN: Record<number, string> = {
  2: "space-025",
  4: "space-050",
  6: "space-075",
  8: "space-100",
  12: "space-150",
  16: "space-200",
  20: "space-250",
  24: "space-300",
  32: "space-400",
  40: "space-500",
  48: "space-600",
  64: "space-800",
  80: "space-1000",
};
export const onScale = (v: number) => SCALE.includes(Math.round(v));

/** `#/capture/<id>?overlay=1` starts demos with overlays on (for review screenshots). */
export const OVERLAY_DEFAULT = typeof location !== "undefined" && /[?&]overlay=1\b/.test(location.hash);

// ── measuring ──────────────────────────────────────────────────────────
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  b: number;
}
export interface Ctx {
  host: HTMLElement;
  /** CSS-px scale the site applied to the frame (1 when not scaled). */
  fs: number;
  /** Border box of el in host-local, unscaled CSS px. */
  box(el: { getBoundingClientRect(): DOMRect }): Box;
  q(sel: string): HTMLElement | null;
  qa(sel: string): HTMLElement[];
}

function makeCtx(host: HTMLElement): Ctx {
  const hr = host.getBoundingClientRect();
  const fs = host.offsetWidth ? hr.width / host.offsetWidth : 1;
  return {
    host,
    fs,
    box(el) {
      const r = el.getBoundingClientRect();
      const x = (r.left - hr.left) / fs;
      const y = (r.top - hr.top) / fs;
      const w = r.width / fs;
      const h = r.height / fs;
      return { x, y, w, h, r: x + w, b: y + h };
    },
    q: (sel) => host.querySelector<HTMLElement>(sel),
    qa: (sel) => Array.from(host.querySelectorAll<HTMLElement>(sel)),
  };
}

/**
 * Re-runs `compute` against the live DOM whenever the overlay is on and the host
 * resizes, scrolls, fonts load, or `deps` change. Returns null while disabled.
 */
export function useMeasure<T>(hostRef: RefObject<HTMLElement | null>, enabled: boolean, compute: (c: Ctx) => T, deps: unknown[]): T | null {
  const [val, setVal] = useState<T | null>(null);
  const fn = useRef(compute);
  fn.current = compute;
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!enabled || !host) {
      setVal(null);
      return;
    }
    let raf = 0;
    let alive = true;
    const runNow = () => {
      if (alive) setVal(fn.current(makeCtx(host)));
    };
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(runNow);
    };
    runNow();
    const ro = new ResizeObserver(run);
    ro.observe(host);
    host.querySelectorAll("[data-ro]").forEach((el) => ro.observe(el));
    host.addEventListener("scroll", run, true);
    window.addEventListener("resize", run);
    document.fonts?.ready.then(run).catch(() => {});
    // transitions (e.g. density) settle after a frame or two
    const t = window.setTimeout(run, 320);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      ro.disconnect();
      host.removeEventListener("scroll", run, true);
      window.removeEventListener("resize", run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);
  return val;
}

export type Tone = "pink" | "inner" | "outer" | "gap" | "margin" | "pad";

/** One measured span of space, positioned in host coords. */
export interface Span {
  axis: "x" | "y";
  x: number;
  y: number;
  w: number;
  h: number;
  v: number;
  tone: Tone;
  tag?: string;
  /** label placement for y spans: right side of the band (default) or left */
  side?: "start" | "end" | "mid";
  flagOff?: boolean;
  hideTag?: boolean;
}

interface SpanOpts {
  tone?: Tone;
  tag?: string | ((v: number) => string | undefined);
  side?: Span["side"];
  /** divide measured px by this (inner zoom) */
  zoom?: number;
  flagOff?: boolean;
  /** pin the band to a cross-axis extent instead of the overlap */
  cross?: [number, number];
}

const tagOf = (o: SpanOpts, v: number) => (typeof o.tag === "function" ? o.tag(v) : o.tag);

/** Space between two boxes along an axis (a before b). */
export function gap(c: Ctx, a: Element | null, b: Element | null, axis: "x" | "y", o: SpanOpts = {}): Span | null {
  if (!a || !b) return null;
  const A = c.box(a);
  const B = c.box(b);
  const z = o.zoom ?? 1;
  if (axis === "y") {
    const y = A.b;
    const h = B.y - A.b;
    let x0 = Math.max(A.x, B.x);
    let x1 = Math.min(A.r, B.r);
    if (x1 - x0 < 8) [x0, x1] = [Math.min(A.x, B.x), Math.max(A.r, B.r)];
    if (o.cross) [x0, x1] = o.cross;
    const v = Math.round(h / z);
    return { axis, x: x0, y, w: x1 - x0, h, v, tone: o.tone ?? "pink", tag: tagOf(o, v), side: o.side, flagOff: o.flagOff ?? true };
  }
  const x = A.r;
  const w = B.x - A.r;
  let y0 = Math.max(A.y, B.y);
  let y1 = Math.min(A.b, B.b);
  if (y1 - y0 < 6) [y0, y1] = [Math.min(A.y, B.y), Math.max(A.b, B.b)];
  if (o.cross) [y0, y1] = o.cross;
  const v = Math.round(w / z);
  return { axis, x, y: y0, w, h: y1 - y0, v, tone: o.tone ?? "pink", tag: tagOf(o, v), side: o.side, flagOff: o.flagOff ?? true };
}

/** Inset between outer's padding edge (inside its border) and inner's border box. */
export function inset(c: Ctx, outer: Element | null, inner: Element | null, side: "top" | "right" | "bottom" | "left", o: SpanOpts = {}): Span | null {
  if (!outer || !inner) return null;
  const O = c.box(outer);
  const I = c.box(inner);
  const cs = getComputedStyle(outer);
  const bw = (s: string) => parseFloat(cs.getPropertyValue(`border-${s}-width`)) || 0;
  const z = o.zoom ?? 1;
  const tone = o.tone ?? "pad";
  const fo = o.flagOff ?? true;
  if (side === "top" || side === "bottom") {
    const y = side === "top" ? O.y + bw("top") : I.b;
    const h = side === "top" ? I.y - y : O.b - bw("bottom") - I.b;
    const [x0, x1] = o.cross ?? [I.x, I.r];
    const v = Math.round(h / z);
    return { axis: "y", x: x0, y, w: x1 - x0, h, v, tone, tag: tagOf(o, v), side: o.side, flagOff: fo };
  }
  const x = side === "left" ? O.x + bw("left") : I.r;
  const w = side === "left" ? I.x - x : O.r - bw("right") - I.r;
  const [y0, y1] = o.cross ?? [I.y, I.b];
  const v = Math.round(w / z);
  return { axis: "x", x, y: y0, w, h: y1 - y0, v, tone, tag: tagOf(o, v), side: o.side, flagOff: fo };
}

export const spans = (xs: (Span | null | undefined)[]) => xs.filter((s): s is Span => !!s && (s.axis === "y" ? s.h : s.w) > 0.5);

/** Draws measured spans: tinted band, end ticks, value tag. Off-scale values turn orange with a "!" */
export function SpanLayer({ items }: { items: Span[] | null }) {
  if (!items) return null;
  return (
    <div className="sp-layer" aria-hidden>
      {items.map((s, i) => {
        const off = s.flagOff !== false && !onScale(s.v);
        return (
          <div
            key={i}
            className={`sp-span sp-span--${s.axis} sp-tone--${s.tone}${off ? " is-off" : ""}`}
            style={{ left: s.x, top: s.y, width: Math.max(s.w, 1), height: Math.max(s.h, 1) }}
          >
            {!s.hideTag && (
              <span className={`sp-span__tag sp-span__tag--${s.side ?? "mid"}`}>
                {s.v}
                {s.tag ? <em>{s.tag}</em> : null}
                {off ? <b>!</b> : null}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Distinct measured values, sorted. */
export const distinct = (items: Span[] | null) => (items ? [...new Set(items.map((s) => s.v))].sort((a, b) => a - b) : []);

// ── demo-control strip ─────────────────────────────────────────────────
/** Dashed strip that holds demo-only controls, visibly separate from the product UI. */
export function DemoStrip({ children, readout }: { children: ReactNode; readout?: ReactNode }) {
  return (
    <div className="sp-strip" role="group" aria-label="Demo controls">
      <span className="sp-strip__tag">Demo</span>
      <div className="sp-strip__controls">{children}</div>
      {readout ? <div className="sp-strip__readout">{readout}</div> : null}
    </div>
  );
}

export function SpToggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" className="sp-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="sp-toggle__track" aria-hidden>
        <span className="sp-toggle__thumb" />
      </span>
      {children}
    </button>
  );
}

export function SpSeg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { v: T; label: ReactNode; disabled?: boolean; title?: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="sp-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          disabled={o.disabled}
          title={o.title}
          className="sp-seg__opt"
          onClick={() => onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SpSlider({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  format,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  label: string;
  format?: (v: number) => string;
}) {
  return (
    <label className="sp-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{format ? format(value) : value}</output>
    </label>
  );
}

/** Small readout chip for the strip (e.g. "11 distinct values"). */
export function Readout({ tone = "neutral", children }: { tone?: "neutral" | "bad" | "good"; children: ReactNode }) {
  return <span className={`sp-readout sp-readout--${tone}`}>{children}</span>;
}
