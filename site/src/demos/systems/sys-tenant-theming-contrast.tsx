import { useState, type CSSProperties } from "react";
import "./sys-tenant-theming-contrast.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { contrast, hexToRgb, oklchHex, rgbToOklch } from "./sys-shared";

const PRESETS = [
  { name: "Blue", hex: "#2563EB" },
  { name: "Yellow", hex: "#FACC15" },
  { name: "Mint", hex: "#34D399" },
  { name: "Coral", hex: "#FF6B6B" },
  { name: "Ink", hex: "#1E293B" },
];

function CMeter({ fg, bg, large }: { fg: string; bg: string; large?: boolean }) {
  const r = contrast(fg, bg);
  const need = large ? 3 : 4.5;
  const ok = r >= need;
  return (
    <span className={`systt-cm ${ok ? "is-ok" : "is-bad"}`} title={`${fg} on ${bg}`}>
      <Icon name={ok ? "check" : "x"} size={10} stroke={2.6} />
      {r.toFixed(1)}:1 {ok ? (r >= 7 ? "AAA" : "AA") : "Fails AA"}
    </span>
  );
}

function Preview({ nav, navInk, fill, onFill, link, meters }: { nav: string; navInk: string; fill: string; onFill: string; link: string; meters: boolean }) {
  return (
    <div className="systt-app" aria-label="Tenant preview">
      <div className="systt-nav" style={{ background: nav, color: navInk }}>
        <b>Sunbeam Co.</b>
        <span className="systt-navi">Issues</span>
        <span className="systt-navi is-on" style={{ boxShadow: `inset 0 -2px 0 ${navInk}` }}>
          Billing
        </span>
        <span className="systt-navi">Team</span>
      </div>
      {meters && (
        <div className="systt-mrow systt-mrow--nav">
          Nav text <CMeter fg={navInk} bg={nav} />
        </div>
      )}
      <div className="systt-page">
        <h3>Invoice INV-0042</h3>
        <p className="systt-p">
          $1,200 due Dec 12. See{" "}
          <a className="systt-link" style={{ color: link }} href="#billing" onClick={(e) => e.preventDefault()}>
            billing history
          </a>{" "}
          for past payments.
        </p>
        {meters && (
          <div className="systt-mrow">
            Link on white <CMeter fg={link} bg="#FFFFFF" />
          </div>
        )}
        <div className="systt-actions">
          <button className="systt-btn" style={{ background: fill, color: onFill } as CSSProperties}>
            Pay invoice
          </button>
          <button className="systt-btn systt-btn--sec">Download PDF</button>
        </div>
        {meters && (
          <div className="systt-mrow">
            Button label <CMeter fg={onFill} bg={fill} />
          </div>
        )}
      </div>
    </div>
  );
}

function Picker({ label, value, onChange, presets }: { label: string; value: string; onChange: (v: string) => void; presets?: boolean }) {
  return (
    <div className="systt-pick">
      <span className="systt-plabel">{label}</span>
      <label className="systt-color">
        <input type="color" value={value.toLowerCase()} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} />
        <code>{value.toUpperCase()}</code>
      </label>
      {presets && (
        <div className="systt-presets">
          {PRESETS.map((p) => (
            <button
              key={p.hex}
              className="systt-sw"
              style={{ background: p.hex }}
              aria-label={p.name}
              title={p.name}
              aria-pressed={value.toUpperCase() === p.hex}
              onClick={() => onChange(p.hex)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Bad() {
  const [primary, setPrimary] = useState("#2563EB");
  const [ink, setInk] = useState("#FFFFFF");
  const [nav, setNav] = useState("#2563EB");
  const pick = (v: string) => {
    setPrimary(v);
    setNav(v);
  };
  return (
    <div className="systt-root">
      <aside className="systt-panel">
        <div className="systt-ptitle">Workspace branding</div>
        <Picker label="Primary color" value={primary} onChange={pick} presets />
        <Picker label="Primary text" value={ink} onChange={setInk} />
        <Picker label="Nav background" value={nav} onChange={setNav} />
        <p className="systt-pnote">Changes apply to everyone in Sunbeam Co.</p>
      </aside>
      <section className="systt-main">
        <Preview nav={nav} navInk={ink} fill={primary} onFill={ink} link={primary} meters />
      </section>
    </div>
  );
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const LS = [0.97, 0.935, 0.885, 0.815, 0.74, 0.66, 0.575, 0.49, 0.41, 0.33];
const CF = [0.12, 0.22, 0.42, 0.66, 0.88, 1, 1, 0.92, 0.8, 0.66];

function derive(brand: string) {
  const [, C, H] = rgbToOklch(hexToRgb(brand));
  const ramp = STEPS.map((s, i) => ({ step: s, hex: oklchHex(LS[i], C * CF[i], H) }));
  const DARK = "#111318";
  const onFor = (bg: string) => (contrast(DARK, bg) >= contrast("#FFFFFF", bg) ? DARK : "#FFFFFF");
  let fill = brand;
  let fillStep: number | null = null;
  if (contrast(onFor(fill), fill) < 4.5) {
    const s = ramp.find((r) => r.step >= 600 && contrast("#FFFFFF", r.hex) >= 4.5) ?? ramp[9];
    fill = s.hex;
    fillStep = s.step;
  }
  const on = onFor(fill);
  const linkS = ramp.find((r) => r.step >= 500 && contrast(r.hex, "#FFFFFF") >= 4.5) ?? ramp[9];
  return { ramp, fill, fillStep, on, link: linkS.hex, linkStep: linkS.step };
}

export function Good() {
  const [brand, setBrand] = useState("#2563EB");
  const d = derive(brand);
  return (
    <div className="systt-root systt-good">
      <aside className="systt-panel">
        <div className="systt-ptitle">Workspace branding</div>
        <Picker label="Brand color" value={brand} onChange={setBrand} presets />
        <div className="systt-ramp" aria-label="Generated scale">
          {d.ramp.map((r) => (
            <span key={r.step} className="systt-chip" style={{ background: r.hex }} title={`${r.step} ${r.hex}`}>
              {r.step === d.linkStep && <i className="systt-mark">link</i>}
              {r.step === d.fillStep && <i className="systt-mark systt-mark--fill">fill</i>}
            </span>
          ))}
        </div>
        <div className="systt-steps" aria-hidden>
          <span>50</span>
          <span>900</span>
        </div>
        <ul className="systt-derived">
          <li>
            <i style={{ background: d.fill }} /> Fill {d.fillStep ? `→ step ${d.fillStep}` : "= your color"}
          </li>
          <li>
            <i style={{ background: d.on }} /> On-fill text: {d.on === "#FFFFFF" ? "white" : "near-black"}
          </li>
          <li>
            <i style={{ background: d.link }} /> Link → step {d.linkStep}
          </li>
        </ul>
        {contrast(brand, "#FFFFFF") < 4.5 ? (
          <p className="systt-pnote systt-adjust" role="status">
            <Icon name="info" size={12} /> Adjusted link to step {d.linkStep} for legibility on white.
            {d.fillStep ? ` Button fill darkened to step ${d.fillStep}.` : ""}
          </p>
        ) : (
          <p className="systt-pnote">Every pairing is checked against WCAG AA before it ships.</p>
        )}
      </aside>
      <section className="systt-main">
        <Preview nav={d.fill} navInk={d.on} fill={d.fill} onFill={d.on} link={d.link} meters />
      </section>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Pick the yellow swatch in both branding panels and read the contrast meters.",
  height: 420,
};
