// Local helpers for craft demos (set A). Not a demo itself (no Bad/Good exports).
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./craft-shared-a.css";

/** Dashed "demo control" strip: lab controls that are not part of the product UI. */
export function CfaStrip({ children, bottom }: { children: ReactNode; bottom?: boolean }) {
  return (
    <div className={`cfa-strip${bottom ? " cfa-strip--bottom" : ""}`} role="group" aria-label="Demo controls">
      <span className="cfa-strip__tag">Demo</span>
      {children}
    </div>
  );
}

export function CfaToggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" className="cfa-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="cfa-toggle__track" aria-hidden>
        <span className="cfa-toggle__thumb" />
      </span>
      {children}
    </button>
  );
}

export function CfaButton({ onClick, children, disabled, primary }: { onClick: () => void; children: ReactNode; disabled?: boolean; primary?: boolean }) {
  return (
    <button type="button" className={`cfa-btn${primary ? " cfa-btn--primary" : ""}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function CfaSeg<T extends string>({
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
    <div className="cfa-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CfaMeter({ tone, children }: { tone: "bad" | "good" | "neutral"; children: ReactNode }) {
  return (
    <span className={`cfa-meter cfa-meter--${tone}`} aria-live="polite">
      {children}
    </span>
  );
}

/** Caption chip naming the technique and the agent skill it comes from. */
export function CfaChip({ tone, technique, source }: { tone: "bad" | "good"; technique: ReactNode; source: ReactNode }) {
  return (
    <div className={`cfa-chip cfa-chip--${tone}`}>
      <code>{technique}</code>
      <span className="cfa-chip__src">{source}</span>
    </div>
  );
}

/**
 * Renders children on a fixed virtual canvas (like a real page at desktop width)
 * (min size width×height) and scales it to fit the available box, growing the virtual page on the slack axis. Keeps marketing mocks composed at any pane width.
 */
export function CfaScaled({ width, height, children, className, style }: { width: number; height: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0.6, w: width, h: height });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      // layout size, not getBoundingClientRect: the device frame may itself be CSS-scaled
      const r = { width: el.clientWidth, height: el.clientHeight };
      if (r.width === 0 || r.height === 0) return;
      const scale = Math.min(r.width / width, r.height / height);
      // fill the box: the virtual page grows on the slack axis instead of letterboxing
      setFit({ scale, w: r.width / scale, h: r.height / scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);
  return (
    <div ref={box} className={`cfa-scaled ${className ?? ""}`} style={style}>
      <div className="cfa-scaled__stage" style={{ width: fit.w * fit.scale, height: fit.h * fit.scale }}>
        <div className="cfa-scaled__inner" style={{ width: fit.w, height: fit.h, transform: `scale(${fit.scale})` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
