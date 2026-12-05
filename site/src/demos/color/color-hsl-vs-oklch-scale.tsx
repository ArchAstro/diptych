import { useState, type CSSProperties } from "react";
import "./color-hsl-vs-oklch-scale.css";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { clampOklch, contrast, fmtRatio, hexToOklch, hsl, rgbToHex } from "./color-shared";
import { DemoStrip, Meter, Ratio, StripRange, StripToggle, useCvd } from "./color-shared-ui";

const HUES = [
  { name: "Red", hsl: 0, ok: 25, project: "Atlas launch" },
  { name: "Orange", hsl: 30, ok: 55, project: "Mobile onboarding" },
  { name: "Yellow", hsl: 55, ok: 95, project: "Infra hardening" },
  { name: "Green", hsl: 130, ok: 145, project: "Billing v2" },
  { name: "Teal", hsl: 175, ok: 185, project: "Search relevance" },
  { name: "Blue", hsl: 220, ok: 255, project: "API v3" },
  { name: "Indigo", hsl: 245, ok: 275, project: "Design system" },
  { name: "Purple", hsl: 280, ok: 305, project: "Growth experiments" },
  { name: "Pink", hsl: 330, ok: 350, project: "Help center" },
];

interface Swatch {
  name: string;
  project: string;
  fill: string;
  hover: string;
  text: string;
  label: string;
  l: number;
}

function Board({
  swatches,
  gray,
  grayStyle,
  rule,
  onOpen,
}: {
  swatches: Swatch[];
  gray: boolean;
  grayStyle?: CSSProperties;
  rule: string;
  onOpen: (s: Swatch) => void;
}) {
  return (
    <div className="hvo-main">
      <div className="hvo-head">
        <div>
          <h2>Project colors</h2>
          <p className="dk-muted dk-small">{rule}</p>
        </div>
      </div>
      <div className="hvo-grid" style={gray ? grayStyle : undefined}>
        {swatches.map((s) => (
          <div className="hvo-tile" key={s.name}>
            <div className="hvo-tile__top">
              <span className="hvo-dot" style={{ background: s.fill }} />
              <span className="dk-truncate dk-grow">{s.project}</span>
              <Ratio fg={s.text} bg={s.fill} />
            </div>
            <button
              className="hvo-btn"
              style={{ "--hvo-fill": s.fill, "--hvo-hover": s.hover, color: s.text } as CSSProperties}
              onClick={() => onOpen(s)}
            >
              Open project
            </button>
            <span className="hvo-code">{s.label}</span>
          </div>
        ))}
      </div>
      <div className="hvo-lstrip" aria-label="Perceived lightness of each fill">
        <span className="hvo-lstrip__cap">Perceived lightness · OKLCH L</span>
        <div className="hvo-bars">
          {swatches.map((s) => (
            <div key={s.name} className="hvo-bar" title={`${s.name}: L ${s.l.toFixed(2)}`}>
              <span className="hvo-bar__fill" style={{ height: `${Math.round(s.l * 82)}%`, background: s.fill }} />
              <span className="hvo-bar__v">{s.l.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function rangeMeter(sw: Swatch[]) {
  const rs = sw.map((s) => contrast(s.text, s.fill));
  const fails = rs.filter((r) => r < 4.5).length;
  return { lo: Math.min(...rs), hi: Math.max(...rs), fails };
}

/* ─────────────── Bad ─────────────── */
export function Bad() {
  const [l, setL] = useState(50);
  const [gray, setGray] = useState(false);
  const [opened, setOpened] = useState<Swatch | null>(null);
  const cvd = useCvd();
  const swatches: Swatch[] = HUES.map((h) => {
    const fill = hsl(h.hsl, 70, l);
    return {
      name: h.name,
      project: h.project,
      fill,
      hover: hsl(h.hsl, 70, l - 6),
      text: "#ffffff",
      label: `hsl(${h.hsl} 70% ${l}%)`,
      l: hexToOklch(fill).l,
    };
  });
  const m = rangeMeter(swatches);
  return (
    <div className="hvo-root">
      {cvd.defs}
      <Board
        swatches={swatches}
        gray={gray}
        grayStyle={cvd.style("gray")}
        rule="Generated as hsl(hue 70% 50%), white label"
        onOpen={setOpened}
      />
      {gray && <Note tone="bad">In grayscale, yellow, green and teal are almost white. HSL “50%” isn’t the same brightness across hues.</Note>}
      {!gray && opened && contrast("#fff", opened.fill) < 4.5 && (
        <Note tone="bad">
          {opened.name} label: {fmtRatio(contrast("#fff", opened.fill))}:1. Same “lightness” as Blue, a fraction of the contrast.
        </Note>
      )}
      <DemoStrip>
        <StripToggle on={gray} onChange={setGray}>
          Grayscale
        </StripToggle>
        <StripRange label="HSL l" value={l} min={30} max={70} step={1} onChange={setL} format={(v) => `${v}%`} width={90} />
        <Meter tone={m.fails ? "bad" : "good"}>
          {fmtRatio(m.lo)}–{fmtRatio(m.hi)} · {m.fails}/9 fail
        </Meter>
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good ─────────────── */
export function Good() {
  const [l, setL] = useState(0.55);
  const [gray, setGray] = useState(false);
  const cvd = useCvd();
  const swatches: Swatch[] = HUES.map((h) => {
    const { rgb, c } = clampOklch(l, 0.15, h.ok);
    const fill = rgbToHex(rgb);
    // White unless it fails AND dark ink does better.
    const cw = contrast("#ffffff", fill);
    const dark = cw >= 4.5 || cw >= contrast("#16181d", fill);
    return {
      name: h.name,
      project: h.project,
      fill,
      hover: rgbToHex(clampOklch(dark ? l - 0.05 : l + 0.05, 0.15, h.ok).rgb),
      text: dark ? "#ffffff" : "#16181d",
      label: `oklch(${l.toFixed(2)} ${c.toFixed(3)} ${h.ok})`,
      l,
    };
  });
  const m = rangeMeter(swatches);
  const flipped = swatches.some((s) => s.text !== "#ffffff");
  return (
    <div className="hvo-root">
      {cvd.defs}
      <Board
        swatches={swatches}
        gray={gray}
        grayStyle={cvd.style("gray")}
        rule={`Fixed L ${l.toFixed(2)}, chroma clamped per hue to stay in sRGB`}
        onOpen={() => {}}
      />
      {gray && <Note tone="good">Nine near-identical grays: one L for every hue means one contrast for every label.</Note>}
      {!gray && flipped && <Note tone="good">Past L ≈ 0.6 white text fails, so labels switch to dark ink. Contrast stays even across all nine.</Note>}
      <DemoStrip>
        <StripToggle on={gray} onChange={setGray}>
          Grayscale
        </StripToggle>
        <StripRange label="OKLCH L" value={l} min={0.45} max={0.75} step={0.01} onChange={setL} format={(v) => v.toFixed(2)} width={90} />
        <Meter tone={m.fails ? "bad" : "good"}>
          {fmtRatio(m.lo)}–{fmtRatio(m.hi)} · {m.fails}/9 fail
        </Meter>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Flip Grayscale on both, then drag the lightness slider and watch every contrast chip.",
  height: 500,
};
