// Shared helpers for craft demos (set B). Not a demo itself: exports no Bad/Good.
import { useEffect, useRef, type ReactNode } from "react";
import "./craft-shared-b.css";

/** Dashed "demo control" strip: lab controls that are not part of the product UI. */
export function CbStrip({ children, chip, className = "" }: { children?: ReactNode; chip?: ReactNode; className?: string }) {
  return (
    <div className={`cb-strip ${className}`} role="group" aria-label="Demo controls">
      <span className="cb-strip__tag" aria-hidden>
        demo
      </span>
      {children}
      {chip && <span className="cb-strip__chip">{chip}</span>}
    </div>
  );
}

/** Technique chip: monospace rule + the skill it comes from. */
export function CbChip({ rule, source, tone }: { rule: ReactNode; source?: string; tone: "bad" | "good" }) {
  return (
    <span className={`cb-chip cb-chip--${tone}`}>
      <code>{rule}</code>
      {source && <span className="cb-chip__src">{source}</span>}
    </span>
  );
}

/** Segmented control for demo settings (network latency etc). */
export function CbSeg<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <span className="cb-seg" role="radiogroup" aria-label={label}>
      <span className="cb-seg__label">{label}</span>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className="cb-seg__opt"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </span>
  );
}

export function CbButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="cb-btn" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

/** Spinner that inherits currentColor. */
export function CbSpinner({ size = 12 }: { size?: number }) {
  return <span className="cb-spin" style={{ width: size, height: size }} aria-hidden />;
}

/** Collects timeouts and clears them on unmount. Returns [set, clearAll]. */
export function useLater() {
  const ids = useRef(new Set<number>());
  useEffect(() => {
    const set = ids.current;
    return () => set.forEach((id) => window.clearTimeout(id));
  }, []);
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id);
      fn();
    }, ms);
    ids.current.add(id);
    return id;
  };
  const cancel = (id: number | undefined) => {
    if (id == null) return;
    window.clearTimeout(id);
    ids.current.delete(id);
  };
  const cancelAll = () => {
    ids.current.forEach((id) => window.clearTimeout(id));
    ids.current.clear();
  };
  return { later, cancel, cancelAll };
}

export const now = () => performance.now();
export const fmtMs = (ms: number) => `${Math.round(ms).toLocaleString("en-US")}ms`;
