import { useState } from "react";
import "./sys-dark-mode-invert-vs-mapped.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch } from "./sys-shared";

function Logo() {
  return (
    <span className="sysdm-logo">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
        <rect width="20" height="20" rx="5" fill="#4655E6" />
        <path d="M6 14V6h4.2a2.6 2.6 0 0 1 0 5.2H6m4 0 3.5 2.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="15.5" cy="5" r="2" fill="#FF8A3D" />
      </svg>
      Relay
    </span>
  );
}

/** A "photo": the Atlas launch cover. Fixed colors, never themed. */
function Cover() {
  return (
    <svg className="sysdm-cover" viewBox="0 0 240 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Atlas launch cover photo">
      <defs>
        <linearGradient id="sysdm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6B27A" />
          <stop offset="0.55" stopColor="#F7D9B0" />
          <stop offset="1" stopColor="#A8C4D9" />
        </linearGradient>
      </defs>
      <rect width="240" height="90" fill="url(#sysdm-sky)" />
      <circle cx="170" cy="40" r="14" fill="#FFF1D6" />
      <path d="M0 70 40 38l26 20 34-34 44 40 30-22 66 32v16H0Z" fill="#5A7186" />
      <path d="M0 78 52 56l40 18 46-24 48 26 54-14v28H0Z" fill="#2F4254" />
      <path d="M0 86h240v4H0Z" fill="#1E2B38" />
    </svg>
  );
}

const ROWS = [
  { key: "REL-142", title: "Invoice PDF renders wrong currency", st: "Overdue", tone: "danger", who: "tomas" },
  { key: "REL-141", title: "SSO enforcement toggle", st: "In progress", tone: "warn", who: "mina" },
  { key: "REL-130", title: "Push permission pre-prompt", st: "Done", tone: "success", who: "priya" },
  { key: "REL-128", title: "Press kit download page", st: "Done", tone: "success", who: "leo" },
];

function Dashboard({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const bars = [42, 58, 50, 74, 66, 88, 70];
  return (
    <div className="sysdm-app">
      <header className="sysdm-top">
        <Logo />
        <span className="sysdm-crumb">Halcyon Labs / Projects</span>
        <button className="sysdm-theme" aria-pressed={dark} onClick={onToggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
          <Icon name={dark ? "sun" : "moon"} size={15} />
          {dark ? "Light" : "Dark"}
        </button>
      </header>
      <div className="sysdm-body">
        <div className="sysdm-cards">
          <section className="sysdm-card">
            <Cover />
            <div className="sysdm-cardpad">
              <div className="sysdm-row">
                <b>Atlas launch</b>
                <span className="sysdm-avs">
                  <Avatar id="ada" size={20} />
                  <Avatar id="leo" size={20} />
                  <Avatar id="mina" size={20} />
                </span>
              </div>
              <div className="sysdm-progress" aria-label="64% complete">
                <i style={{ width: "64%" }} />
              </div>
              <span className="sysdm-muted">18 of 28 issues · due Dec 12</span>
            </div>
          </section>
          <section className="sysdm-card sysdm-cardpad">
            <div className="sysdm-row">
              <b>Throughput</b>
              <span className="sysdm-muted">7 days</span>
            </div>
            <div className="sysdm-chart" aria-hidden>
              {bars.map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} className={i === 5 ? "is-hi" : ""} />
              ))}
            </div>
            <div className="sysdm-row">
              <span className="sysdm-big">31</span>
              <span className="sysdm-pill sysdm-pill--success">+12%</span>
            </div>
          </section>
        </div>
        <section className="sysdm-card sysdm-list">
          {ROWS.map((r) => (
            <div key={r.key} className="sysdm-li">
              <span className="sysdm-key">{r.key}</span>
              <span className="sysdm-title">{r.title}</span>
              <span className={`sysdm-pill sysdm-pill--${r.tone}`}>{r.st}</span>
              <Avatar id={r.who} size={20} />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export function Bad() {
  const [dark, setDark] = useState(false);
  return (
    <div className="sysdm-root sysdm-bad">
      <div className="sysdm-stage" style={dark ? { filter: "invert(1) hue-rotate(180deg)" } : undefined}>
        <Dashboard dark={dark} onToggle={() => setDark((d) => !d)} />
      </div>
      {dark && <Note tone="bad">Inverted, not designed: the cover photo is a negative, avatars go muddy, card shadows glow, and the page is pure #000 behind near-white text.</Note>}
      <DemoStrip label="How dark mode is built">
        <code className="sysdm-css">
          html.dark {"{"} filter: invert(1) hue-rotate(180deg) {"}"}
        </code>
        <span className="sysdm-stripnote">1 line, 0 decisions</span>
      </DemoStrip>
    </div>
  );
}

const TOKENS = [
  { name: "bg.surface", light: "gray-0", dark: "gray-950" },
  { name: "bg.raised", light: "gray-0", dark: "gray-850" },
  { name: "text.default", light: "gray-900", dark: "gray-100" },
  { name: "status.danger.bg", light: "red-100", dark: "red-900" },
  { name: "elevation.card", light: "shadow-sm", dark: "none" },
];

export function Good() {
  const [dark, setDark] = useState(false);
  const [insp, setInsp] = useState(true);
  return (
    <div className="sysdm-root sysdm-good">
      <div className="sysdm-stage" data-theme={dark ? "dark" : "light"}>
        <Dashboard dark={dark} onToggle={() => setDark((d) => !d)} />
        {insp && (
          <aside className="sysdm-insp" aria-label="Token inspector">
            <div className="sysdm-insp__h">
              <span>[data-theme="{dark ? "dark" : "light"}"]</span>
            </div>
            {TOKENS.map((t) => (
              <div key={t.name} className="sysdm-insp__r">
                <code>{t.name}</code>
                <span className={dark ? "" : "is-on"}>{t.light}</span>
                <span className="sysdm-insp__ar">→</span>
                <span className={dark ? "is-on" : ""}>{t.dark}</span>
              </div>
            ))}
          </aside>
        )}
      </div>
      <DemoStrip>
        <DSwitch on={insp} onChange={setInsp}>
          Token inspector
        </DSwitch>
        <span className="sysdm-stripnote">Theme toggle is in the app header</span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press Dark in each header. Watch the cover photo, the shadows and the Overdue pill.",
  height: 500,
  frame: "browser",
};
