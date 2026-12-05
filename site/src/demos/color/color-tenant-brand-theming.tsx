import { useState, type CSSProperties } from "react";
import "./color-tenant-brand-theming.css";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { contrast, fmtRatio, hexToOklch, hexToRgb, hsl, ok, rgbToHex } from "./color-shared";
import { DemoStrip, Ratio, Seg } from "./color-shared-ui";

const TENANTS = [
  { name: "Sunbeam", hex: "#ffd400" },
  { name: "Verdant", hex: "#00e676" },
  { name: "Ember", hex: "#ff6f00" },
  { name: "Skyline", hex: "#00b2ff" },
  { name: "Fuchsia", hex: "#e10098" },
  { name: "Redline", hex: "#ff0000" },
  { name: "Onyx", hex: "#1a1a1a" },
];
type Mode = "light" | "dark";
const DANGER_H = 29;
const isNearDanger = (hex: string) => {
  const o = hexToOklch(hex);
  return o.c > 0.12 && Math.abs(((o.h - DANGER_H + 540) % 360) - 180) < 20;
};

interface Theme {
  page: string;
  surface: string;
  ink: string;
  ink2: string;
  line: string;
  accent: string;
  accentHover: string;
  onAccent: string;
  link: string;
  sel: string;
  selBar: string;
  focus: string;
  focusGap: string;
  badgeBg: string;
  badgeFg: string;
  danger: string;
  warnBg: string;
  warnFg: string;
}

const BASE: Record<Mode, Pick<Theme, "page" | "surface" | "ink" | "ink2" | "line" | "danger" | "warnBg" | "warnFg">> = {
  light: { page: "#ffffff", surface: "#f7f8fa", ink: "#16181d", ink2: "#5b616b", line: "#e4e6ea", danger: "#d93a2b", warnBg: "#fdf3d8", warnFg: "#7a5200" },
  dark: { page: "#0d0f15", surface: "#13161c", ink: "#e9ebef", ink2: "#a1a5ac", line: "#262a31", danger: "#f07068", warnBg: "#2b2412", warnFg: "#f0c46b" },
};

const blend = (fg: string, a: number, bg: string) => {
  const f = hexToRgb(fg);
  const b = hexToRgb(bg);
  return rgbToHex([f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a)]);
};

/** Bad: the brand hex goes straight into every accent role, in both modes. */
function rawTheme(brand: string, mode: Mode): Theme {
  const b = BASE[mode];
  return {
    ...b,
    accent: brand,
    accentHover: blend("#000000", 0.1, brand),
    onAccent: "#ffffff",
    link: brand,
    sel: blend(brand, 0.16, b.page),
    selBar: "transparent",
    focus: brand,
    focusGap: "transparent",
    badgeBg: brand,
    badgeFg: "#ffffff",
    // the product's warning banner happens to be yellow too
    warnBg: blend("#ffd400", mode === "light" ? 0.16 : 0.14, b.page),
    warnFg: b.ink,
  };
}

/** Good: keep the brand hue, set L per role, clamp C into gamut. Status, focus and neutrals are not tenant-controlled. */
function derivedTheme(brand: string, mode: Mode): Theme {
  const b = BASE[mode];
  const o = hexToOklch(brand);
  // Achromatic brands, and reds that would read as "danger", fall back to a neutral accent.
  const gray = o.c < 0.03 || isNearDanger(brand);
  const h = gray ? 260 : o.h;
  const c = (max: number) => (gray ? 0.01 : Math.min(o.c, max));
  if (mode === "light") {
    const accent = gray ? ok(0.27, 0.01, 260) : ok(0.52, c(0.2), h);
    return {
      ...b,
      accent,
      accentHover: gray ? ok(0.2, 0.01, 260) : ok(0.47, c(0.2), h),
      onAccent: "#ffffff",
      link: ok(0.45, c(0.16), h),
      sel: ok(0.955, c(0.035), h),
      selBar: accent,
      focus: "#1a73d5",
      focusGap: b.page,
      badgeBg: ok(0.94, c(0.045), h),
      badgeFg: ok(0.42, c(0.13), h),
    };
  }
  const accent = gray ? ok(0.9, 0.01, 260) : ok(0.7, c(0.16), h);
  return {
    ...b,
    accent,
    accentHover: gray ? ok(0.95, 0.01, 260) : ok(0.75, c(0.16), h),
    onAccent: ok(0.2, gray ? 0.01 : 0.02, h),
    link: ok(0.78, c(0.12), h),
    sel: blend(ok(0.65, c(0.15), h), 0.14, b.page),
    selBar: accent,
    focus: ok(0.72, 0.14, 255),
    focusGap: b.page,
    badgeBg: blend(ok(0.65, c(0.15), h), 0.2, b.page),
    badgeFg: ok(0.82, c(0.1), h),
  };
}

const vars = (t: Theme) =>
  Object.fromEntries(Object.entries(t).map(([k, v]) => [`--tb-${k}`, v])) as CSSProperties;

const INVOICES = [
  { id: "INV-2041", who: "Northwind Co.", amt: "$4,200.00", status: "Paid" },
  { id: "INV-2040", who: "Kestrel Labs", amt: "$1,180.00", status: "Overdue" },
  { id: "INV-2039", who: "Juniper & Co", amt: "$960.00", status: "Draft" },
];

function App({ t, brand, tenant, onCreate }: { t: Theme; brand: string; tenant: string; onCreate: () => void }) {
  const [sel, setSel] = useState("INV-2040");
  return (
    <div className="tb-app" style={vars(t)}>
      <div className="tb-brandbar" style={{ background: brand }} />
      <header className="tb-head">
        <span className="tb-logo" style={{ background: brand, color: contrast(brand, "#fff") > contrast(brand, "#000") ? "#fff" : "#000" }}>
          {tenant[0]}
        </span>
        <b>{tenant}</b>
        <span className="tb-head__sep">/</span>
        <span className="tb-muted">Invoices</span>
        <span className="tb-badge">Pro</span>
      </header>
      <div className="tb-body">
        <div className="tb-warn" role="status">
          <Icon name="alert" size={13} /> 1 invoice is overdue by 14 days
        </div>
        <div className="tb-toolbar">
          <div className="tb-search tb-is-focus">
            <Icon name="search" size={13} />
            <span>Search invoices</span>
            <span className="tb-focus-tag">focused</span>
          </div>
          <button className="tb-primary" onClick={onCreate}>
            <Icon name="plus" size={13} stroke={2.2} /> Create invoice
          </button>
        </div>
        <div className="tb-table" role="listbox" aria-label="Invoices">
          {INVOICES.map((i) => (
            <button key={i.id} role="option" aria-selected={sel === i.id} className="tb-row" onClick={() => setSel(i.id)}>
              <span className="tb-id">{i.id}</span>
              <span className="tb-who dk-truncate">{i.who}</span>
              <span className="tb-amt">{i.amt}</span>
              <span className="tb-link">View</span>
            </button>
          ))}
        </div>
        <div className="tb-foot">
          <button className="tb-danger">
            <Icon name="trash" size={13} /> Delete draft
          </button>
          <span className="tb-muted dk-tiny">Selected: {sel}</span>
        </div>
      </div>
    </div>
  );
}

function Controls({
  brand,
  setBrand,
  mode,
  setMode,
}: {
  brand: string;
  setBrand: (h: string) => void;
  mode: Mode;
  setMode: (m: Mode) => void;
}) {
  return (
    <DemoStrip>
      <span className="tb-tenants" role="radiogroup" aria-label="Tenant brand">
        {TENANTS.map((tn) => (
          <button
            key={tn.name}
            role="radio"
            aria-checked={brand === tn.hex}
            className="tb-sw"
            style={{ background: tn.hex }}
            title={`${tn.name} ${tn.hex}`}
            onClick={() => setBrand(tn.hex)}
          />
        ))}
      </span>
      <label className="tb-hue">
        <span className="clr-strip__label">Hue</span>
        <input
          type="range"
          min={0}
          max={359}
          defaultValue={52}
          aria-label="Custom brand hue"
          onChange={(e) => setBrand(hsl(Number(e.target.value), 100, 50))}
        />
      </label>
      <Seg
        label="Theme"
        value={mode}
        onChange={setMode}
        options={[
          { id: "light", label: "Light" },
          { id: "dark", label: "Dark" },
        ]}
      />
    </DemoStrip>
  );
}

const tenantName = (hex: string) => TENANTS.find((t) => t.hex === hex)?.name ?? "Custom";

/* ─────────────── Bad ─────────────── */
export function Bad() {
  const [brand, setBrand] = useState("#ffd400");
  const [mode, setMode] = useState<Mode>("light");
  const toast = useToast();
  const t = rawTheme(brand, mode);
  const btn = contrast(t.onAccent, t.accent);
  const link = contrast(t.link, t.page);
  const nearDanger = isNearDanger(brand);
  return (
    <div className="tb-root">
      <App t={t} brand={brand} tenant={tenantName(brand)} onCreate={() => toast.show("Invoice INV-2042 created")} />
      <div className={`tb-settings tb-${mode}`}>
        <span className="tb-muted">Brand color</span>
        <span className="tb-sw tb-sw--static" style={{ background: brand }} />
        <span className="dk-mono dk-tiny">{brand}</span>
        <span className="tb-saved">
          <Icon name="check" size={12} stroke={2.2} /> Saved
        </span>
      </div>
      {(btn < 4.5 || link < 4.5) && !nearDanger && (
        <Note tone="bad">
          Button text {fmtRatio(btn)}:1, links {fmtRatio(link)}:1, focus ring {fmtRatio(contrast(t.focus, t.page))}:1. The brand went straight into
          --accent.
        </Note>
      )}
      {nearDanger && <Note tone="bad">Brand red now matches “Delete draft”. Primary and destructive look the same.</Note>}
      {toast.node}
      <Controls brand={brand} setBrand={setBrand} mode={mode} setMode={setMode} />
    </div>
  );
}

/* ─────────────── Good ─────────────── */
export function Good() {
  const [brand, setBrand] = useState("#ffd400");
  const [mode, setMode] = useState<Mode>("light");
  const toast = useToast();
  const t = derivedTheme(brand, mode);
  const nearDanger = isNearDanger(brand);
  const checks = [
    { k: "Button", fg: t.onAccent, bg: t.accent, min: 4.5 },
    { k: "Link", fg: t.link, bg: t.page, min: 4.5 },
    { k: "Focus", fg: t.focus, bg: t.page, min: 3 },
    { k: "Badge", fg: t.badgeFg, bg: t.badgeBg, min: 4.5 },
  ];
  return (
    <div className="tb-root">
      <App t={t} brand={brand} tenant={tenantName(brand)} onCreate={() => toast.show("Invoice INV-2042 created")} />
      <div className={`tb-settings tb-${mode}`} aria-label="Theme check">
        <span className="tb-swpair" title="Brand input → derived light / dark accent">
          <span className="tb-sw tb-sw--static" style={{ background: brand }} />
          <Icon name="arrow-right" size={11} />
          <span className="tb-sw tb-sw--static" style={{ background: derivedTheme(brand, "light").accent }} />
          <span className="tb-sw tb-sw--static" style={{ background: derivedTheme(brand, "dark").accent }} />
        </span>
        {checks.map((c) => (
          <span key={c.k} className="tb-check">
            {c.k} <Ratio fg={c.fg} bg={c.bg} min={c.min} />
          </span>
        ))}
      </div>
      {nearDanger && <Note tone="good">Close to our error color, so we’ll use it for headers and charts only. Delete stays the system red.</Note>}
      {toast.node}
      <Controls brand={brand} setBrand={setBrand} mode={mode} setMode={setMode} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Cycle the tenant swatches (try red and black) and flip Dark. Watch the button, links and focus ring.",
  height: 450,
};
