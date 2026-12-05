import { useState, type CSSProperties } from "react";
import "./sys-rebrand-hardcoded-vs-tokens.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, Meter, oklchHex, hexToRgb, rgbToOklch } from "./sys-shared";

const ORIGINAL = "#2563EB";
const [OL, OC, OH] = rgbToOklch(hexToRgb(ORIGINAL));
const START_HUE = Math.round(OH);
const brandHex = (h: number) => (h === START_HUE ? ORIGINAL : oklchHex(OL, OC, h));

function hueName(h: number) {
  if (h < 20 || h >= 352) return "red";
  if (h < 65) return "orange";
  if (h < 100) return "amber";
  if (h < 170) return "green";
  if (h < 205) return "teal";
  if (h < 235) return "cyan";
  if (h < 275) return "blue";
  if (h < 289) return "indigo";
  if (h < 312) return "violet";
  if (h < 332) return "purple";
  return "pink";
}

/** Colors one mini-screen needs. Bad passes literals, Good passes var(--token). */
interface Paint {
  btn: string;
  link: string;
  accent: string; // tabs, toggles, bars, focus
  subtle: string;
}
type Src = string; // data-src key shown in the side panel

function Shot({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <figure className="sysrb-scr">
      <figcaption className="sysrb-scr__bar">
        <span className="sysrb-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        {title}
      </figcaption>
      <div className="sysrb-scr__body">{children}</div>
    </figure>
  );
}

function Dashboard({ p, src, lsrc }: { p: Paint; src: Src; lsrc?: Src }) {
  const bars = [38, 52, 44, 70, 58, 82, 66];
  return (
    <Shot title="Dashboard">
      <div className="sysrb-row">
        <b className="sysrb-h">Overview</b>
        <button className="sysrb-btn" data-src={src} style={{ background: p.btn }}>
          <Icon name="plus" size={11} stroke={2.2} /> New issue
        </button>
      </div>
      <div className="sysrb-stat">
        <div>
          <div className="sysrb-faint">Issues closed</div>
          <div className="sysrb-big">128</div>
        </div>
        <div className="sysrb-bars" data-src={src} aria-hidden>
          {bars.map((h, i) => (
            <i key={i} style={{ height: `${h}%`, background: i === 5 ? p.accent : p.subtle }} />
          ))}
        </div>
      </div>
      <a className="sysrb-link" data-src={lsrc ?? src} style={{ color: p.link }}>
        View report →
      </a>
    </Shot>
  );
}

function Settings({ p, srcA, srcB, srcL }: { p: Paint & { btn2: string; link2: string }; srcA: Src; srcB: Src; srcL: Src }) {
  return (
    <Shot title="Settings">
      <div className="sysrb-tabs" data-src={srcA}>
        <span style={{ boxShadow: `inset 0 -2px 0 ${p.accent}`, color: "#16181d" }}>General</span>
        <span>Members</span>
        <span>Billing</span>
      </div>
      <div className="sysrb-row sysrb-line">
        <span>Email digests</span>
        <span className="sysrb-toggle" data-src={srcA} style={{ background: p.accent }}>
          <i />
        </span>
      </div>
      <div className="sysrb-row">
        <a className="sysrb-link" data-src={srcL} style={{ color: p.link2 }}>
          Manage billing
        </a>
        <button className="sysrb-btn" data-src={srcB} style={{ background: p.btn2 }}>
          Save
        </button>
      </div>
    </Shot>
  );
}

function Invoices({ p, src, lsrc }: { p: Paint; src: Src; lsrc?: Src }) {
  const rows = [
    ["INV-0042", "$1,200", "Due"],
    ["INV-0041", "$1,200", "Paid"],
    ["INV-0040", "$980", "Paid"],
  ];
  return (
    <Shot title="Invoices">
      <div className="sysrb-row">
        <b className="sysrb-h">Invoices</b>
        <button className="sysrb-btn" data-src={src} style={{ background: p.btn }}>
          Pay now
        </button>
      </div>
      <div className="sysrb-tbl">
        {rows.map(([id, amt, st]) => (
          <div key={id} className="sysrb-tr">
            <span className="sysrb-mono">{id}</span>
            <span>{amt}</span>
            <span className="sysrb-pill" data-src={st === "Due" ? src : undefined} style={st === "Due" ? { background: p.subtle, color: p.link } : undefined}>
              {st}
            </span>
            <a className="sysrb-link" data-src={lsrc ?? src} style={{ color: p.link }}>
              View
            </a>
          </div>
        ))}
      </div>
    </Shot>
  );
}

function Modal({ p, src, lsrc }: { p: Paint; src: Src; lsrc?: Src }) {
  return (
    <Shot title="Invite modal">
      <div className="sysrb-modal">
        <b className="sysrb-h">Invite teammates</b>
        <div className="sysrb-input" data-src={src} style={{ borderColor: p.accent, boxShadow: `0 0 0 2px ${p.subtle}` }}>
          priya@halcyon.test
        </div>
        <div className="sysrb-row">
          <a className="sysrb-link" data-src={lsrc ?? src} style={{ color: p.link }}>
            Learn more
          </a>
          <span className="sysrb-row" style={{ gap: 4 }}>
            <button className="sysrb-btn sysrb-btn--plain">Cancel</button>
            <button className="sysrb-btn" data-src={src} style={{ background: p.btn }}>
              Send invite
            </button>
          </span>
        </div>
      </div>
    </Shot>
  );
}

function HueStrip({ hue, setHue, swatch }: { hue: number; setHue: (h: number) => void; swatch: string }) {
  return (
    <DemoStrip label="Marketing's rebrand">
      <label className="sysrb-slider">
        Brand hue
        <input type="range" min={200} max={340} value={hue} onChange={(e) => setHue(Number(e.target.value))} aria-label="Brand hue" />
      </label>
      <span className="sysrb-chip">
        <i style={{ background: swatch }} />
        <code>{swatch}</code>
      </span>
      <button type="button" className="sysrb-reset" onClick={() => setHue(306)}>
        Try violet
      </button>
    </DemoStrip>
  );
}

/* ─────────────── Bad ─────────────── */
const BAD_FILES = [
  { key: "dash", file: "dashboard/Overview.tsx", lit: "#2563EB", n: 22, hit: true },
  { key: "tabs", file: "settings/Tabs.tsx", lit: "#2563EB", n: 15, hit: true },
  { key: "form", file: "settings/Form.scss", lit: "rgb(37,99,235)", n: 24, hit: false },
  { key: "links", file: "settings/links.css", lit: "#2463EA", n: 12, hit: false },
  { key: "modal", file: "components/Modal.css", lit: "#2564EB", n: 21, hit: false },
  { key: "inv", file: "billing-legacy/InvoiceList.tsx", lit: "#2563EB", n: 18, hit: false, note: "other repo" },
];

export function Bad() {
  const [hue, setHue] = useState(START_HUE);
  const [hover, setHover] = useState<string | null>(null);
  const changed = hue !== START_HUE;
  const next = brandHex(hue);
  const col = (key: string, lit: string) => (changed && BAD_FILES.find((f) => f.key === key)?.hit ? next : lit);
  const updated = changed ? BAD_FILES.filter((f) => f.hit).reduce((a, f) => a + f.n, 0) : 0;

  return (
    <div className="sysrb-root sysrb-bad">
      <div className="sysrb-main">
        <div className="sysrb-head">
          <h2>Relay · rebrand QA</h2>
          <Meter tone={changed ? "bad" : "neutral"}>{updated} of 112 brand usages updated</Meter>
        </div>
        <div className="sysrb-body">
          <div
            className="sysrb-grid"
            onMouseOver={(e) => setHover((e.target as HTMLElement).closest("[data-src]")?.getAttribute("data-src") ?? null)}
            onMouseLeave={() => setHover(null)}
          >
            <Dashboard src="dash" p={{ btn: col("dash", "#2563EB"), link: col("dash", "#2563EB"), accent: col("dash", "#2563EB"), subtle: "#DBEAFE" }} />
            <Settings
              srcA="tabs"
              srcB="form"
              srcL="links"
              p={{ btn: "", link: "", accent: col("tabs", "#2563EB"), subtle: "", btn2: "rgb(37,99,235)", link2: "#2463EA" }}
            />
            <Invoices src="inv" p={{ btn: "#2563EB", link: "#2563EB", accent: "#2563EB", subtle: "#DBEAFE" }} />
            <Modal src="modal" p={{ btn: "#2564EB", link: "#2564EB", accent: "#2564EB", subtle: "#DBEAFE" }} />
          </div>
          <aside className="sysrb-panel" aria-label="Search results">
            <div className="sysrb-term">
              <span className="sysrb-faint">$</span> rg -i "#2563eb" relay-web/ --replace "{changed ? next : "…"}"
            </div>
            <ul className="sysrb-files">
              {BAD_FILES.map((f) => (
                <li key={f.key} className={`${f.hit ? "is-hit" : "is-miss"} ${hover === f.key ? "is-hover" : ""}`}>
                  <Icon name={f.hit ? "check" : "x"} size={11} stroke={2.4} />
                  <span className="sysrb-file">{f.file}</span>
                  <code>{f.lit}</code>
                  <span className="sysrb-n">×{f.n}</span>
                  {f.note && <span className="sysrb-tag">{f.note}</span>}
                </li>
              ))}
            </ul>
            <div className="sysrb-foot">4 spellings of one blue. Search caught 1.</div>
          </aside>
        </div>
      </div>
      {changed && <Note tone="bad">Shipped half-rebranded: invoices, the modal and Save still use the old blue.</Note>}
      <HueStrip hue={hue} setHue={setHue} swatch={next} />
    </div>
  );
}

/* ─────────────── Good ─────────────── */
const T = {
  btn: "var(--button-primary-bg)",
  link: "var(--color-text-link)",
  accent: "var(--color-bg-accent-bold)",
  subtle: "var(--color-bg-accent-subtle)",
};

export function Good() {
  const [hue, setHue] = useState(START_HUE);
  const [hover, setHover] = useState<string | null>(null);
  const name = hueName(hue);
  const s600 = brandHex(hue);
  const s700 = oklchHex(OL - 0.07, OC * 0.92, hue);
  const changed = hue !== START_HUE;
  const chains = [
    { key: "fill", prim: `brand.${name}.600`, hex: s600, sem: "color.bg.accent.bold", comp: "button.primary.bg", n: 64 },
    { key: "link", prim: `brand.${name}.700`, hex: s700, sem: "color.text.link", comp: "link.fg", n: 48 },
  ];
  return (
    <div className="sysrb-root sysrb-good" style={{ "--sysrb-h": hue } as CSSProperties}>
      <div className="sysrb-main">
        <div className="sysrb-head">
          <h2>Relay · rebrand QA</h2>
          <Meter tone="good" icon={<Icon name="check" size={12} stroke={2.4} />}>
            112 of 112 brand usages {changed ? "updated" : "on tokens"}
          </Meter>
        </div>
        <div className="sysrb-body">
          <div
            className="sysrb-grid"
            onMouseOver={(e) => setHover((e.target as HTMLElement).closest("[data-src]")?.getAttribute("data-src") ?? null)}
            onMouseLeave={() => setHover(null)}
          >
            <Dashboard src="fill" lsrc="link" p={T} />
            <Settings srcA="fill" srcB="fill" srcL="link" p={{ ...T, btn2: T.btn, link2: T.link }} />
            <Invoices src="fill" lsrc="link" p={T} />
            <Modal src="fill" lsrc="link" p={T} />
          </div>
          <aside className="sysrb-panel" aria-label="Token alias chains">
            <div className="sysrb-ptitle">
              <Icon name="layers" size={13} /> Alias chain
            </div>
            {chains.map((c) => (
              <ol key={c.key} className={`sysrb-chain ${hover === c.key ? "is-hover" : ""}`}>
                <li>
                  <i className="sysrb-sw" style={{ background: c.hex }} />
                  <code>{c.prim}</code>
                  <span className="sysrb-hex">{c.hex}</span>
                </li>
                <li>
                  <span className="sysrb-arrow">↳</span>
                  <code>{c.sem}</code>
                  <span className="sysrb-n">{c.n} uses</span>
                </li>
                <li>
                  <span className="sysrb-arrow">↳</span>
                  <code>{c.comp}</code>
                </li>
              </ol>
            ))}
            <div className="sysrb-foot">1 line changed: brand primitive. Screens only reference roles.</div>
          </aside>
        </div>
      </div>
      <HueStrip hue={hue} setHue={setHue} swatch={s600} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Drag the brand hue (or hit “Try violet”) and count which screens follow.",
  height: 520,
};
