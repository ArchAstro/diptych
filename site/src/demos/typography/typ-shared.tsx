// Local helpers for the typography demos. Not a demo itself (no Bad/Good exports).
import type { ReactNode } from "react";
import "./typ-shared.css";

/** Dashed "demo control" strip: lab controls that are not part of the product UI. */
export function DemoStrip({ children, bottom }: { children: ReactNode; bottom?: boolean }) {
  return (
    <div className={`typ-strip ${bottom ? "typ-strip--bottom" : ""}`} role="group" aria-label="Demo controls">
      <span className="typ-strip__tag">Demo</span>
      {children}
    </div>
  );
}

export function StripLabel({ children }: { children: ReactNode }) {
  return <span className="typ-strip__label">{children}</span>;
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
    <div className="typ-seg" role="group" aria-label={label}>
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
    <button type="button" className="typ-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="typ-toggle__track" aria-hidden>
        <span className="typ-toggle__thumb" />
      </span>
      {children}
    </button>
  );
}

export function StripButton({ onClick, children, disabled }: { onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" className="typ-strip__btn" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Meter({ tone, children }: { tone: "bad" | "good" | "neutral"; children: ReactNode }) {
  return (
    <span className={`typ-meter typ-meter--${tone}`} aria-live="polite">
      {children}
    </span>
  );
}
