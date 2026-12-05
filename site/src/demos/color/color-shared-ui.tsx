// Shared UI bits for the color demos. Not a demo itself (no Bad/Good exports).
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./color-shared.css";
import { contrast, cvdMatrixValues, fmtRatio, CVD_LABEL, type Color, type Cvd } from "./color-shared";

/** Dashed "demo control" strip: lab controls that are not part of the product UI. */
export function DemoStrip({ children, top }: { children: ReactNode; top?: boolean }) {
  return (
    <div className={`clr-strip ${top ? "clr-strip--top" : ""}`} role="group" aria-label="Demo controls">
      <span className="clr-strip__tag">Demo</span>
      {children}
    </div>
  );
}

export function StripLabel({ children }: { children: ReactNode }) {
  return <span className="clr-strip__label">{children}</span>;
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly { id: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="clr-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StripToggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" className="clr-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="clr-toggle__track" aria-hidden>
        <span className="clr-toggle__thumb" />
      </span>
      {children}
    </button>
  );
}

export function StripRange({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  width = 110,
  style,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => ReactNode;
  width?: number;
  style?: CSSProperties;
}) {
  return (
    <label className="clr-range">
      <span className="clr-strip__label">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ width, ...style }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {format && <span className="clr-range__val">{format(value)}</span>}
    </label>
  );
}

export function Meter({ tone, children }: { tone: "bad" | "good" | "neutral"; children: ReactNode }) {
  return (
    <span className={`clr-meter clr-meter--${tone}`} aria-live="polite">
      {children}
    </span>
  );
}

/** Live WCAG contrast chip. `min` defaults to 4.5 (body text). */
export function Ratio({
  fg,
  bg,
  min = 4.5,
  compact,
  className = "",
  title,
}: {
  fg: Color;
  bg: Color;
  min?: number;
  compact?: boolean;
  className?: string;
  title?: string;
}) {
  const r = contrast(fg, bg);
  const pass = r >= min;
  return (
    <span
      className={`clr-ratio ${pass ? "is-pass" : "is-fail"} ${compact ? "clr-ratio--compact" : ""} ${className}`}
      title={title ?? `Contrast ${fmtRatio(r)}:1 (needs ${min}:1)`}
    >
      {!compact && <span className="clr-ratio__ico" aria-hidden>{pass ? "✓" : "✕"}</span>}
      {fmtRatio(r)}
    </span>
  );
}

/** SVG filters for color-vision simulation. Render `defs` once, apply `style(mode)` to a wrapper. */
export function useCvd() {
  const id = "cvd" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const defs = (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      {(["deutan", "protan", "gray"] as const).map((m) => (
        <filter key={m} id={`${id}-${m}`} colorInterpolationFilters="linearRGB">
          <feColorMatrix type="matrix" values={cvdMatrixValues(m)} />
        </filter>
      ))}
    </svg>
  );
  const style = (mode: Cvd): CSSProperties | undefined => (mode === "none" ? undefined : { filter: `url(#${id}-${mode})` });
  return { defs, style };
}

export const CVD_OPTIONS: { id: Cvd; label: string }[] = (["none", "deutan", "protan", "gray"] as Cvd[]).map((id) => ({
  id,
  label: CVD_LABEL[id],
}));

/** Track an element's content width (for SVG charts that must not distort markers). */
export function useWidth<T extends HTMLElement>(initial = 480) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Status glyphs drawn as SVG so shape survives any color-vision mode. */
export function Glyph({ name, size = 14 }: { name: "fail" | "build" | "queue" | "ready" | "cancel" | "warn"; size?: number }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden focusable="false" className={name === "build" ? "clr-spin" : undefined}>
      {name === "fail" && (
        <>
          <circle cx="8" cy="8" r="6.4" {...p} />
          <path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" {...p} />
        </>
      )}
      {name === "build" && (
        <>
          <circle cx="8" cy="8" r="6.4" {...p} opacity={0.3} />
          <path d="M8 1.6A6.4 6.4 0 0 1 14.4 8" {...p} />
          <path d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor" />
        </>
      )}
      {name === "queue" && (
        <>
          <circle cx="8" cy="8" r="6.4" {...p} />
          <path d="M8 4.6V8l2.2 1.4" {...p} />
        </>
      )}
      {name === "ready" && (
        <>
          <circle cx="8" cy="8" r="6.4" {...p} />
          <path d="M5.2 8.2l1.9 1.9 3.7-3.9" {...p} />
        </>
      )}
      {name === "cancel" && (
        <>
          <circle cx="8" cy="8" r="6.4" {...p} />
          <path d="M3.6 12.4l8.8-8.8" {...p} />
        </>
      )}
      {name === "warn" && (
        <>
          <path d="M8 2.2l6.2 11H1.8z" {...p} />
          <path d="M8 6.6v3M8 11.6v.1" {...p} />
        </>
      )}
    </svg>
  );
}
