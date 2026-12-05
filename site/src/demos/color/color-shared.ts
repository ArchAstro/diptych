// Color math for the color demos. Not a demo itself (no Bad/Good exports).
// Oklab matrices: Björn Ottosson (2020). Contrast: WCAG 2 relative luminance.
// CVD: Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear RGB.

/** Gamma-encoded sRGB, each channel 0..1 (may be out of range before clamping). */
export type RGB = [number, number, number];
export type Color = RGB | string;

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);

export const linearize = (rgb: RGB): RGB => [toLin(rgb[0]), toLin(rgb[1]), toLin(rgb[2])];
export const delinearize = (rgb: RGB): RGB => [toGam(rgb[0]), toGam(rgb[1]), toGam(rgb[2])];

export function oklabToRgb(L: number, a: number, b: number): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return delinearize([
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]);
}

export function rgbToOklab(rgb: RGB): [number, number, number] {
  const [r, g, b] = linearize(rgb);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export function oklchToRgb(l: number, c: number, h: number): RGB {
  const r = (h * Math.PI) / 180;
  return oklabToRgb(l, c * Math.cos(r), c * Math.sin(r));
}

export function rgbToOklch(rgb: RGB): Oklch {
  const [l, a, b] = rgbToOklab(rgb);
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c, h: c < 0.002 ? 0 : h };
}

export const inGamut = (rgb: RGB, eps = 0.0005) => rgb.every((v) => v >= -eps && v <= 1 + eps);

/** Reduce chroma (keep L and H) until the color fits sRGB. Returns the clamped chroma too. */
export function clampOklch(l: number, c: number, h: number): { rgb: RGB; c: number } {
  const first = oklchToRgb(l, c, h);
  if (inGamut(first)) return { rgb: first, c };
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToRgb(l, mid, h))) lo = mid;
    else hi = mid;
  }
  return { rgb: oklchToRgb(l, lo, h), c: lo };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function rgbToHex(rgb: RGB): string {
  return "#" + rgb.map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, "0")).join("");
}

export function hexToRgb(hex: string): RGB {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const toRgb = (c: Color): RGB => (typeof c === "string" ? hexToRgb(c) : c);

/** OKLCH → in-gamut hex (chroma reduced if needed). */
export const ok = (l: number, c: number, h: number) => rgbToHex(clampOklch(l, c, h).rgb);
export const hexToOklch = (hex: string) => rgbToOklch(hexToRgb(hex));

export function hslToRgb(h: number, s: number, l: number): RGB {
  // s, l in 0..1
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
export const hsl = (h: number, s: number, l: number) => rgbToHex(hslToRgb(h, s / 100, l / 100));

/** WCAG 2 relative luminance. */
export function luminance(c: Color): number {
  const [r, g, b] = linearize(toRgb(c).map(clamp01) as RGB);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: Color, b: Color): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Floor to 2 decimals so a 4.497 never displays as a passing "4.50". */
export const fmtRatio = (r: number) => (Math.floor(r * 100) / 100).toFixed(2);

/** Pick black or white text, whichever contrasts more. */
export const bestText = (bg: Color) => (contrast(bg, "#ffffff") >= contrast(bg, "#000000") ? "#ffffff" : "#000000");

/** Perceptual distance (Oklab ΔE × 100). Under ~3 reads as "the same color" at UI sizes. */
export function deltaE(a: Color, b: Color): number {
  const x = rgbToOklab(toRgb(a));
  const y = rgbToOklab(toRgb(b));
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
}

/** Find the neutral (tinted by h/c) whose contrast vs `bg` is closest to `target`, darker than bg. */
export function neutralForContrast(bg: Color, target: number, h = 260, c = 0.008): string {
  let lo = 0;
  let hi = rgbToOklch(toRgb(bg)).l;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (contrast(ok(mid, c, h), bg) > target) lo = mid;
    else hi = mid;
  }
  return ok((lo + hi) / 2, c, h);
}

/* ── interpolation (for gradient probes) ─────────────────────────── */
export type Space = "srgb" | "oklab" | "oklch";
export function mix(a: Color, b: Color, t: number, space: Space): RGB {
  const A = toRgb(a);
  const B = toRgb(b);
  if (space === "srgb") return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
  if (space === "oklab") {
    const x = rgbToOklab(A);
    const y = rgbToOklab(B);
    return clampOklabRgb(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }
  const x = rgbToOklch(A);
  const y = rgbToOklch(B);
  let dh = y.h - x.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return clampOklch(x.l + (y.l - x.l) * t, x.c + (y.c - x.c) * t, x.h + dh * t).rgb;
}
function clampOklabRgb(L: number, a: number, b: number): RGB {
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return clampOklch(L, c, h).rgb;
}

/* ── color-vision deficiency ─────────────────────────────────────── */
export type Cvd = "none" | "deutan" | "protan" | "gray";
export const CVD_MATRIX: Record<Exclude<Cvd, "none">, number[]> = {
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  gray: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};
export const CVD_LABEL: Record<Cvd, string> = { none: "Normal", deutan: "Deuteranopia", protan: "Protanopia", gray: "Grayscale" };

/** Simulate how a color looks under a CVD mode (same math as the SVG filter). */
export function simulate(c: Color, mode: Cvd): RGB {
  const rgb = toRgb(c);
  if (mode === "none") return rgb;
  const m = CVD_MATRIX[mode];
  const [r, g, b] = linearize(rgb);
  return delinearize([
    clamp01(m[0] * r + m[1] * g + m[2] * b),
    clamp01(m[3] * r + m[4] * g + m[5] * b),
    clamp01(m[6] * r + m[7] * g + m[8] * b),
  ]);
}

/** feColorMatrix `values` string (4×5) for a CVD mode. */
export function cvdMatrixValues(mode: Exclude<Cvd, "none">): string {
  const m = CVD_MATRIX[mode];
  return `${m[0]} ${m[1]} ${m[2]} 0 0  ${m[3]} ${m[4]} ${m[5]} 0 0  ${m[6]} ${m[7]} ${m[8]} 0 0  0 0 0 1 0`;
}

/** Small stable string hash (FNV-1a). */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
