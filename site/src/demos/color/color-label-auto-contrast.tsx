import { useState, type ReactNode } from "react";
import "./color-label-auto-contrast.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { contrast, hexToOklch, hexToRgb, hsl, ok, rgbToHex, type RGB } from "./color-shared";
import { DemoStrip, Ratio, Seg, StripLabel } from "./color-shared-ui";

interface Label {
  name: string;
  hex: string;
}
const SEED: Label[] = [
  { name: "bug", hex: "#d73a4a" },
  { name: "good first issue", hex: "#7057ff" },
  { name: "help wanted", hex: "#0e8a16" },
  { name: "docs", hex: "#fbca04" },
  { name: "question", hex: "#d876e3" },
  { name: "triage", hex: "#a2eeef" },
  { name: "wontfix", hex: "#e4e669" },
  { name: "infra", hex: "#2b8786" },
];
const SWATCHES = ["#b60205", "#d93f0b", "#fbca04", "#0e8a16", "#006b75", "#1d76db", "#0052cc", "#5319e7", "#e99695", "#c2e0c6", "#bfdadc", "#fef2c0"];

type Mode = "light" | "dark";
const PAGE: Record<Mode, string> = { light: "#ffffff", dark: "#0d0f15" };

/* GitHub's 2023 light-theme formula: luminance weights on gamma-encoded RGB, fractional switch → gray text. */
function githubText(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  const perceived = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const sw = Math.max(0, Math.min((perceived - 0.453) * -1000, 1));
  const v = Math.round(sw * 255);
  return rgbToHex([v / 255, v / 255, v / 255]);
}

function over(fg: RGB, a: number, bg: string): string {
  const b = hexToRgb(bg);
  return rgbToHex([fg[0] * a + b[0] * (1 - a), fg[1] * a + b[1] * (1 - a), fg[2] * a + b[2] * (1 - a)]);
}

/** Good: keep the user's hue, normalize L and C per mode. */
function tinted(hex: string, mode: Mode) {
  const { h, c } = hexToOklch(hex);
  const k = Math.min(1, c / 0.06); // near-gray picks stay near-gray
  if (mode === "light") return { bg: ok(0.92, 0.05 * k, h), fg: ok(0.42, 0.12 * k, h), border: ok(0.85, 0.06 * k, h) };
  const base = hexToRgb(ok(0.65, 0.15 * k, h));
  return { bg: over(base, 0.18, PAGE.dark), fg: ok(0.82, 0.1 * k, h), border: over(base, 0.35, PAGE.dark) };
}
function solid(hex: string) {
  const { l } = hexToOklch(hex);
  return { bg: hex, fg: l < 0.623 ? "#ffffff" : "#000000", border: "transparent" };
}
/** Nudge L away from the midtone band until the auto text passes 4.5. */
function fixSolid(hex: string) {
  const o = hexToOklch(hex);
  const dir = o.l < 0.623 ? -1 : 1;
  for (let l = o.l; l > 0.2 && l < 0.97; l += dir * 0.01) {
    const c = ok(l, o.c, o.h);
    if (contrast(c, dir < 0 ? "#fff" : "#000") >= 4.5) return c;
  }
  return hex;
}

function Chip({ name, bg, fg, border, big }: { name: string; bg: string; fg: string; border?: string; big?: boolean }) {
  return (
    <span className={`lac-chip ${big ? "lac-chip--big" : ""}`} style={{ background: bg, color: fg, boxShadow: border ? `inset 0 0 0 1px ${border}` : undefined }}>
      {name}
    </span>
  );
}

function Editor({
  onCreate,
  render,
  page,
}: {
  onCreate: (l: Label) => void;
  render: (hex: string) => { bg: string; fg: string; border?: string };
  page: string;
}) {
  const [name, setName] = useState("design");
  const [hex, setHex] = useState("#fbca04");
  const [hue, setHue] = useState(50);
  const r = render(hex);
  return (
    <div className="lac-editor">
      <div className="lac-editor__row">
        <input className="dk-input lac-name" value={name} aria-label="Label name" onChange={(e) => setName(e.target.value)} />
        <span className="lac-preview" style={{ background: page }}>
          <Chip name={name || "label"} {...r} />
          <Ratio fg={r.fg} bg={r.bg} />
        </span>
        <button className="dk-btn dk-btn--primary lac-create" onClick={() => name.trim() && onCreate({ name: name.trim(), hex })}>
          Create label
        </button>
      </div>
      <div className="lac-editor__row">
        <div className="lac-swatches" role="radiogroup" aria-label="Color">
          {SWATCHES.map((s) => (
            <button key={s} role="radio" aria-checked={hex === s} aria-label={s} className="lac-sw" style={{ background: s }} onClick={() => setHex(s)} />
          ))}
        </div>
        <label className="lac-hue">
          <span className="dk-faint dk-tiny">Custom</span>
          <input
            type="range"
            min={0}
            max={359}
            value={hue}
            aria-label="Custom hue"
            onChange={(e) => {
              const v = Number(e.target.value);
              setHue(v);
              setHex(hsl(v, 75, 55));
            }}
          />
        </label>
        <span className="dk-mono dk-tiny dk-faint">{hex}</span>
      </div>
    </div>
  );
}

function Page({
  labels,
  mode,
  render,
  onCreate,
  extra,
}: {
  labels: Label[];
  mode: Mode;
  render: (l: Label) => { bg: string; fg: string; border?: string; warn?: () => void };
  onCreate: (l: Label) => void;
  extra?: (l: Label) => ReactNode;
}) {
  return (
    <div className={`lac-main lac-${mode}`}>
      <div className="lac-head">
        <h2>Labels</h2>
        <span className="lac-count">{labels.length}</span>
      </div>
      <Editor onCreate={onCreate} render={(hex) => render({ name: "", hex })} page={PAGE[mode]} />
      <ul className="lac-list">
        {labels.map((l) => {
          const r = render(l);
          return (
            <li key={l.name + l.hex} className="lac-row">
              <span className="lac-row__chip">
                <Chip name={l.name} bg={r.bg} fg={r.fg} border={r.border} />
              </span>
              <span className="dk-mono dk-tiny lac-hex">{l.hex}</span>
              {extra?.(l)}
              <Ratio fg={r.fg} bg={r.bg} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ─────────────── Bad ─────────────── */
type BadText = "white" | "switch";
export function Bad() {
  const [labels, setLabels] = useState(SEED);
  const [text, setText] = useState<BadText>("white");
  const [mode, setMode] = useState<Mode>("light");
  const [made, setMade] = useState<Label | null>(null);
  const render = (l: Label) => ({ bg: l.hex, fg: text === "white" ? "#ffffff" : githubText(l.hex) });
  return (
    <div className="lac-root">
      <Page
        labels={labels}
        mode={mode}
        render={render}
        onCreate={(l) => {
          setLabels((ls) => [l, ...ls]);
          setMade(l);
        }}
      />
      {made && contrast(render(made).fg, made.hex) < 4.5 && (
        <Note tone="bad">“{made.name}” shipped at {contrast(render(made).fg, made.hex).toFixed(2)}:1. The picker never checked.</Note>
      )}
      {!made && text === "switch" && <Note tone="bad">The lightness switch lands between black and white on infra: gray #929292 text.</Note>}
      <DemoStrip>
        <StripLabel>Text rule</StripLabel>
        <Seg
          label="Text rule"
          value={text}
          onChange={setText}
          options={[
            { id: "white", label: "Always white" },
            { id: "switch", label: "Lightness switch" },
          ]}
        />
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
    </div>
  );
}

/* ─────────────── Good ─────────────── */
type Style = "tinted" | "solid";
export function Good() {
  const [labels, setLabels] = useState(SEED);
  const [style, setStyle] = useState<Style>("tinted");
  const [mode, setMode] = useState<Mode>("light");
  const render = (l: Label) => (style === "tinted" ? tinted(l.hex, mode) : solid(l.hex));
  const failing = style === "solid" ? labels.filter((l) => contrast(solid(l.hex).fg, l.hex) < 4.5) : [];
  return (
    <div className="lac-root">
      <Page
        labels={labels}
        mode={mode}
        render={render}
        onCreate={(l) => setLabels((ls) => [l, ...ls])}
        extra={(l) => {
          if (style !== "solid") return null;
          const s = solid(l.hex);
          if (contrast(s.fg, l.hex) >= 4.5) return null;
          const fixed = fixSolid(l.hex);
          return (
            <button
              className="lac-fix"
              title={`Adjust lightness to ${fixed}`}
              onClick={() => setLabels((ls) => ls.map((x) => (x === l ? { ...x, hex: fixed } : x)))}
            >
              <Icon name="alert" size={12} /> Adjust
            </button>
          );
        }}
      />
      {style === "solid" && failing.length > 0 && (
        <Note tone="good">
          Midtones like {failing[0].hex} pass with neither black nor white. Adjust nudges lightness, keeps the hue.
        </Note>
      )}
      <DemoStrip>
        <Seg
          label="Label style"
          value={style}
          onChange={setStyle}
          options={[
            { id: "tinted", label: "Tinted (hue only)" },
            { id: "solid", label: "Solid + auto text" },
          ]}
        />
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
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Pick the yellow or pale swatches and create a label. In Good, try Solid + auto text, then Adjust.",
  height: 480,
};
