// Shared instruments for the accessibility demos: a simulated screen-reader
// readout, color-vision filters, contrast math, and small "lab" controls.
// This file exports no Bad/Good, so the demo registry skips it.
import "./_shared.css";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

/* ── Accessible name / role computation (simplified accname 1.2) ─────────── */

const TAG_ROLE: Record<string, string> = {
  BUTTON: "button",
  SELECT: "combobox",
  TEXTAREA: "textbox",
  DIALOG: "dialog",
  NAV: "navigation",
  UL: "list",
  OL: "list",
  LI: "listitem",
  TABLE: "table",
  FORM: "form",
};

export function roleOf(el: Element): string | null {
  const explicit = el.getAttribute("role");
  if (explicit) return explicit === "presentation" || explicit === "none" ? null : explicit;
  const tag = el.tagName.toUpperCase();
  if (tag === "A") return el.hasAttribute("href") ? "link" : null;
  if (tag === "INPUT") {
    const t = (el as HTMLInputElement).type;
    if (t === "checkbox") return "checkbox";
    if (t === "radio") return "radio";
    if (t === "submit" || t === "button" || t === "reset") return "button";
    return "textbox";
  }
  if (/^H[1-6]$/.test(tag)) return "heading";
  if (tag === "IMG") return "img";
  if (tag === "SVG") return el.getAttribute("aria-hidden") === "true" ? null : "img";
  return TAG_ROLE[tag] ?? null;
}

const SPOKEN_ROLE: Record<string, string> = {
  textbox: "edit text",
  combobox: "combo box",
  listbox: "list box",
  option: "",
  img: "image",
  radio: "radio button",
  menuitem: "menu item",
  menu: "menu",
  alert: "alert",
  dialog: "dialog",
  alertdialog: "alert dialog",
  switch: "switch",
  listitem: "",
  generic: "",
};

const NAME_FROM_CONTENT = new Set([
  "button", "link", "heading", "option", "menuitem", "tab", "cell", "radio", "checkbox", "switch", "tooltip", "listitem", "row",
]);

function hidden(el: Element) {
  return el.getAttribute("aria-hidden") === "true" || el.hasAttribute("hidden") || (el as HTMLElement).inert;
}

function norm(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

/** Text a screen reader would read from a subtree (skips aria-hidden, uses nested labels/alt). */
export function textOf(node: Node, skip?: Element): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (!(node instanceof Element) || node === skip) return "";
  if (hidden(node)) return "";
  if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") return (node as HTMLInputElement).value;
  const label = node.getAttribute("aria-label");
  if (label) return ` ${label} `;
  if (node.tagName === "IMG") return ` ${(node as HTMLImageElement).alt} `;
  let s = "";
  node.childNodes.forEach((c) => {
    s += c.nodeType === Node.TEXT_NODE ? textOf(c, skip) : ` ${textOf(c, skip)} `;
  });
  return s;
}

function byIds(el: Element, attr: string) {
  const ids = el.getAttribute(attr);
  if (!ids) return "";
  return norm(
    ids
      .split(/\s+/)
      .map((id) => {
        const t = el.ownerDocument.getElementById(id);
        return t ? textOf(t) : "";
      })
      .join(" "),
  );
}

export function nameOf(el: Element): string {
  const lb = byIds(el, "aria-labelledby");
  if (lb) return lb;
  const al = el.getAttribute("aria-label");
  if (al) return norm(al);
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    const f = el as HTMLInputElement;
    const labels = f.labels ? Array.from(f.labels).map((l) => textOf(l, el)).join(" ") : "";
    if (norm(labels)) return norm(labels);
    if (f.placeholder) return norm(f.placeholder);
  }
  const role = roleOf(el);
  if (role && NAME_FROM_CONTENT.has(role)) {
    const t = norm(textOf(el));
    if (t) return t;
  }
  return norm(el.getAttribute("title") ?? "");
}

const INTERACTIVE = new Set(["button", "link", "textbox", "combobox", "checkbox", "radio", "switch", "menuitem", "option", "tab", "img"]);

export function isUnnamed(el: Element) {
  const r = roleOf(el);
  return !!r && INTERACTIVE.has(r) && !nameOf(el);
}

/** What a screen reader would say when `el` receives focus, VoiceOver-style. */
export function describe(el: Element): string {
  const role = roleOf(el);
  const name = nameOf(el);
  const parts: string[] = [];
  if (name) parts.push(name);
  const tag = el.tagName;
  if ((tag === "INPUT" || tag === "TEXTAREA") && role !== "checkbox" && role !== "radio") {
    const v = (el as HTMLInputElement).value;
    if (v && (el as HTMLInputElement).type !== "password") parts.push(v);
    if (v && (el as HTMLInputElement).type === "password") parts.push("•".repeat(Math.min(v.length, 8)));
  }
  if (role === "heading") {
    const lvl = el.getAttribute("aria-level") ?? tag.replace(/\D/g, "");
    parts.push(`heading level ${lvl}`);
  } else if (role) {
    const spoken = SPOKEN_ROLE[role] ?? role;
    if (spoken) parts.push(spoken);
  } else if (!name) {
    parts.push("group");
  }
  const st = (a: string) => el.getAttribute(a);
  if (st("aria-haspopup") && st("aria-haspopup") !== "false") parts.push(`${st("aria-haspopup") === "true" ? "menu" : st("aria-haspopup")} pop-up`);
  if (st("aria-expanded") === "true") parts.push("expanded");
  if (st("aria-expanded") === "false") parts.push("collapsed");
  if (st("aria-pressed") === "true") parts.push("selected");
  if (st("aria-selected") === "true") parts.push("selected");
  if (st("aria-current")) parts.push("current");
  if (role === "checkbox" || role === "switch") {
    const checked = st("aria-checked") ? st("aria-checked") === "true" : (el as HTMLInputElement).checked;
    parts.push(checked ? (role === "switch" ? "on" : "checked") : role === "switch" ? "off" : "not checked");
  }
  if (st("aria-invalid") === "true") parts.push("invalid data");
  if ((el as HTMLInputElement).required || st("aria-required") === "true") parts.push("required");
  if ((el as HTMLButtonElement).disabled || st("aria-disabled") === "true") parts.push("dimmed");
  const desc = byIds(el, "aria-describedby");
  if (desc) parts.push(desc);
  return parts.join(", ");
}

/** Linear "read all" (VO+A) pass over a subtree. Elements with data-sr-clickable
 *  stand in for divs with click listeners, which NVDA reports as "clickable";
 *  data-sr-says voices a generic container the way VoiceOver does ("group"). */
export function readAll(root: Element): { text: string; warn: boolean }[] {
  const out: { text: string; warn: boolean }[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = norm(node.textContent ?? "");
      if (t) out.push({ text: t, warn: false });
      return;
    }
    if (!(node instanceof Element) || hidden(node)) return;
    if (node instanceof HTMLElement && node.dataset.srMute !== undefined) return;
    if (node instanceof HTMLElement && node.dataset.srClickable !== undefined) out.push({ text: "clickable", warn: true });
    // Generic containers some screen readers voice by role alone (VoiceOver: "group").
    if (node instanceof HTMLElement && node.dataset.srSays) out.push({ text: node.dataset.srSays, warn: true });
    const role = roleOf(node);
    if (role && (INTERACTIVE.has(role) || role === "heading")) {
      out.push({ text: describe(node), warn: isUnnamed(node) });
      return;
    }
    if (role === "group" && !node.hasAttribute("aria-label")) out.push({ text: "group", warn: false });
    node.childNodes.forEach(walk);
  };
  walk(root);
  return out;
}

/* ── Screen reader readout ───────────────────────────────────────────────── */

export type SRTone = "normal" | "warn" | "live" | "silent";
export interface SRLine {
  id: number;
  text: string;
  tone: SRTone;
}

/** Announces whatever gains focus inside `rootRef`, plus anything passed to `say`. */
export function useScreenReader(rootRef: RefObject<HTMLElement | null>) {
  const [lines, setLines] = useState<SRLine[]>([]);
  const seq = useRef(0);
  const lastDialog = useRef<Element | null>(null);
  const say = useCallback((text: string, tone: SRTone = "normal") => {
    setLines((prev) => [...prev, { id: ++seq.current, text, tone }].slice(-3));
  }, []);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t === root || t.closest("[data-sr-mute]") || t.dataset.srManual !== undefined) return;
      let text = describe(t);
      const dlg = t.closest('dialog,[role="dialog"],[role="alertdialog"]');
      if (dlg && dlg !== lastDialog.current) text = `${nameOf(dlg)}, dialog. ${text}`;
      lastDialog.current = dlg;
      say(text, isUnnamed(t) ? "warn" : "normal");
    };
    root.addEventListener("focusin", onFocus);
    return () => root.removeEventListener("focusin", onFocus);
  }, [rootRef, say]);
  return { lines, say, clear: () => setLines([]) };
}

function SpeakerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h3l4-3.5v11L6 12H3Z" />
      <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10" />
    </svg>
  );
}

/** Dark "instrument" strip that shows what a screen reader would speak. */
export function SRStrip({ lines, empty = "Press Tab to move focus into the page.", action }: { lines: SRLine[]; empty?: string; action?: ReactNode }) {
  const last = lines[lines.length - 1];
  const prev = lines.slice(0, -1).slice(-2);
  return (
    <div className="a11y-sr" data-sr-mute>
      <div className="a11y-sr__label">
        <SpeakerIcon />
        <span>Screen reader</span>
      </div>
      <div className="a11y-sr__lines" aria-hidden="true">
        {prev.map((l) => (
          <div key={l.id} className="a11y-sr__line a11y-sr__line--old">
            {l.tone === "silent" ? <i>{l.text}</i> : l.text}
          </div>
        ))}
        {last ? (
          <div key={last.id} className={`a11y-sr__line a11y-sr__line--now a11y-sr__line--${last.tone}`}>
            {last.tone === "live" && <span className="a11y-sr__tag">live</span>}
            {last.tone === "warn" && <span className="a11y-sr__tag a11y-sr__tag--warn">no name</span>}
            {last.tone === "silent" ? <i>{last.text}</i> : <>“{last.text}”</>}
          </div>
        ) : (
          <div className="a11y-sr__line a11y-sr__line--hint">{empty}</div>
        )}
      </div>
      {action && <div className="a11y-sr__action">{action}</div>}
    </div>
  );
}

/* ── Lab controls (outside the "product") ────────────────────────────────── */

export function LabBar({ children, label = "Simulate" }: { children: ReactNode; label?: string }) {
  return (
    <div className="a11y-lab" data-sr-mute>
      <span className="a11y-lab__label">{label}</span>
      {children}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="a11y-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="a11y-seg__opt" onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function LabSwitch({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="a11y-switch" onClick={() => onChange(!checked)}>
      <span className="a11y-switch__track" aria-hidden="true">
        <span className="a11y-switch__thumb" />
      </span>
      {children}
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="a11y-kbd">{children}</kbd>;
}

/* ── Color vision simulation ─────────────────────────────────────────────── */

export type Vision = "normal" | "deuteranopia" | "protanopia" | "grayscale";

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linearRGB.
const MATRIX: Record<"deuteranopia" | "protanopia", string> = {
  deuteranopia: "0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0",
  protanopia: "0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0",
};

/** Returns an inline SVG with filter defs, and the CSS `filter` value for a mode. */
export function useVisionFilter() {
  const raw = useId();
  const base = `a11yv${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const defs = (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <filter id={`${base}-deuteranopia`} colorInterpolationFilters="linearRGB">
        <feColorMatrix type="matrix" values={MATRIX.deuteranopia} />
      </filter>
      <filter id={`${base}-protanopia`} colorInterpolationFilters="linearRGB">
        <feColorMatrix type="matrix" values={MATRIX.protanopia} />
      </filter>
    </svg>
  );
  const filterFor = (v: Vision): string | undefined =>
    v === "normal" ? undefined : v === "grayscale" ? "grayscale(1)" : `url(#${base}-${v})`;
  return { defs, filterFor };
}

/* ── Contrast math ───────────────────────────────────────────────────────── */

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lin(c: number) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2 contrast ratio. */
export function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** APCA-W3 0.0.98G lightness contrast (Lc). Positive = dark text on light bg. */
export function apca(text: string, bg: string) {
  const y = (hex: string) => {
    const [r, g, b] = hexToRgb(hex).map((c) => (c / 255) ** 2.4);
    let v = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    if (v < 0.022) v += (0.022 - v) ** 1.414;
    return v;
  };
  const yt = y(text);
  const yb = y(bg);
  let lc: number;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    lc = s < 0.1 ? 0 : s - 0.027;
  } else {
    const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
    lc = s > -0.1 ? 0 : s + 0.027;
  }
  return lc * 100;
}
