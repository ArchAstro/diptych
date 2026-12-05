// Local helpers for the design-systems demos. Not a demo itself (no Bad/Good exports).
import type { ReactNode } from "react";
import "./sys-shared.css";

/** Dashed strip for demo-only controls, visually separate from the product UI. */
export function DemoStrip({ children, label = "Demo control" }: { children: ReactNode; label?: string }) {
  return (
    <div className="sys-strip" role="group" aria-label={label}>
      <span className="sys-strip__tag">{label}</span>
      {children}
    </div>
  );
}

export function DSwitch({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" className="sys-switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="sys-switch__track" aria-hidden>
        <span className="sys-switch__thumb" />
      </span>
      {children}
    </button>
  );
}

export function DSeg<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: readonly T[] | { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const opts = (options as (T | { value: T; label: ReactNode })[]).map((o) =>
    typeof o === "string" ? { value: o as T, label: o as ReactNode } : o,
  );
  return (
    <div className={`sys-seg ${className ?? ""}`} role="radiogroup" aria-label={label}>
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className="sys-seg__opt"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Counter / metric pill ("37 of 112 updated"). */
export function Meter({ tone, children, icon }: { tone: "bad" | "good" | "neutral"; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={`sys-meter sys-meter--${tone}`} role="status">
      {icon}
      {children}
    </span>
  );
}

/* ─────────── color math (sRGB / OKLCH / WCAG contrast) ─────────── */
export type RGB = [number, number, number]; // 0..1

export function hexToRgb(hex: string): RGB {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export function rgbToHex([r, g, b]: RGB): string {
  const c = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const delin = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function luminance(rgb: RGB) {
  const [r, g, b] = rgb.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const la = luminance(hexToRgb(a));
  const lb = luminance(hexToRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function rgbToOklch(rgb: RGB): [number, number, number] {
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, C, H];
}
function oklchToLinear(L: number, C: number, H: number): RGB {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
/** OKLCH → hex, reducing chroma until the color fits in sRGB. */
export function oklchHex(L: number, C: number, H: number): string {
  let c = C;
  for (let i = 0; i < 40; i++) {
    const v = oklchToLinear(L, c, H);
    if (v.every((x) => x >= -0.0005 && x <= 1.0005)) return rgbToHex(v.map(delin) as RGB);
    c *= 0.93;
  }
  return rgbToHex(oklchToLinear(L, 0, H).map(delin) as RGB);
}
