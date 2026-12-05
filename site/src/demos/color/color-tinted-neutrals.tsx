import { useState, type CSSProperties } from "react";
import "./color-tinted-neutrals.css";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot } from "../kit/primitives";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { ok } from "./color-shared";
import { DemoStrip, Ratio, Seg, StripRange } from "./color-shared-ui";

/** Same L ladder for every variant; only hue and a whisper of chroma change. */
const LADDER = [
  { k: "bg", l: 0.985 },
  { k: "side", l: 0.96 },
  { k: "line", l: 0.92 },
  { k: "line2", l: 0.87 },
  { k: "faint", l: 0.7 },
  { k: "muted", l: 0.55 },
  { k: "ink2", l: 0.4 },
  { k: "ink", l: 0.21 },
] as const;
type Key = (typeof LADDER)[number]["k"];

function neutrals(h: number, c: number): Record<Key, string> {
  const out = {} as Record<Key, string>;
  for (const s of LADDER) out[s.k] = ok(s.l, s.l > 0.98 ? c * 0.6 : c, h);
  return out;
}

function vars(n: Record<Key, string>, accentH: number): CSSProperties {
  return {
    "--tn-bg": n.bg,
    "--tn-side": n.side,
    "--tn-line": n.line,
    "--tn-line2": n.line2,
    "--tn-faint": n.faint,
    "--tn-muted": n.muted,
    "--tn-ink2": n.ink2,
    "--tn-ink": n.ink,
    "--tn-accent": ok(0.56, 0.17, accentH),
    "--tn-accent-hover": ok(0.51, 0.168, accentH),
    "--tn-accent-3": ok(0.94, 0.029, accentH),
    "--tn-accent-4": ok(0.91, 0.043, accentH),
    "--tn-accent-11": ok(0.47, 0.14, accentH),
  } as CSSProperties;
}

const NAV = [
  { id: "inbox", label: "Inbox", icon: "inbox", count: 3 },
  { id: "issues", label: "My issues", icon: "list" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "views", label: "Views", icon: "layers" },
];

function Shell({ n, accentH }: { n: Record<Key, string>; accentH: number }) {
  const [sel, setSel] = useState("REL-141");
  const [nav, setNav] = useState("issues");
  return (
    <div className="tn-app" style={vars(n, accentH)}>
      <aside className="tn-side">
        <div className="tn-ws">
          <span className="tn-ws__logo">H</span>
          <span className="dk-truncate">Halcyon Labs</span>
        </div>
        {NAV.map((it) => (
          <button key={it.id} className="tn-nav" aria-current={nav === it.id ? "page" : undefined} onClick={() => setNav(it.id)}>
            <Icon name={it.icon} size={14} />
            <span className="dk-grow">{it.label}</span>
            {it.count ? <span className="tn-count">{it.count}</span> : null}
          </button>
        ))}
        <div className="tn-sect">Teams</div>
        <button className="tn-nav">
          <span className="tn-team" /> Platform
        </button>
        <button className="tn-nav">
          <span className="tn-team tn-team--b" /> Billing
        </button>
      </aside>
      <div className="tn-main">
        <div className="tn-bar">
          <h2>My issues</h2>
          <button className="tn-ghost">
            <Icon name="filter" size={13} /> Filter
          </button>
          <button className="tn-primary">
            <Icon name="plus" size={13} stroke={2.2} /> New issue
          </button>
        </div>
        <div className="tn-list" role="listbox" aria-label="Issues">
          {ISSUES.slice(0, 8).map((i) => (
            <button
              key={i.key}
              role="option"
              aria-selected={sel === i.key}
              className="tn-row"
              onClick={() => setSel(i.key)}
            >
              <span className="tn-key">{i.key}</span>
              <StatusDot status={i.status} />
              <span className="tn-title dk-truncate">{i.title}</span>
              <span className="tn-label">{i.labels[0]}</span>
              <Avatar id={i.assignee} size={18} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Ladder({ n }: { n: Record<Key, string> }) {
  return (
    <span className="tn-ladder" aria-label="Neutral ladder">
      {LADDER.map((s) => (
        <span key={s.k} className="tn-chip" style={{ background: n[s.k] }} title={`${s.k} · L ${s.l} · ${n[s.k]}`} />
      ))}
    </span>
  );
}

/* ─────────────── Bad ─────────────── */
export function Bad() {
  const [accentH, setAccentH] = useState(255);
  const n = neutrals(0, 0);
  return (
    <div className="tn-root">
      <Shell n={n} accentH={accentH} />
      <DemoStrip>
        <StripRange label="Accent hue" value={accentH} min={0} max={359} step={1} onChange={setAccentH} format={(v) => `${v}°`} width={80} />
        <Ladder n={n} />
        <span className="dk-mono dk-tiny">C 0 · {n.side}</span>
        <Ratio fg={n.muted} bg={n.bg} title="Muted text on page" />
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good ─────────────── */
type Tint = "none" | "cool" | "warm" | "match";
export function Good() {
  const [accentH, setAccentH] = useState(255);
  const [tint, setTint] = useState<Tint>("cool");
  const h = tint === "cool" ? 255 : tint === "warm" ? 70 : accentH;
  const c = tint === "none" ? 0 : tint === "warm" ? 0.01 : 0.012;
  const n = neutrals(h, c);
  return (
    <div className="tn-root">
      <Shell n={n} accentH={accentH} />
      <DemoStrip>
        <Seg
          label="Neutral tint"
          value={tint}
          onChange={setTint}
          options={[
            { id: "none", label: "None" },
            { id: "cool", label: "Cool" },
            { id: "warm", label: "Warm" },
            { id: "match", label: "Match accent" },
          ]}
        />
        <StripRange label="Accent hue" value={accentH} min={0} max={359} step={1} onChange={setAccentH} format={(v) => `${v}°`} width={80} />
        <Ladder n={n} />
        <span className="dk-mono dk-tiny">
          C {c} · {n.side}
        </span>
        <Ratio fg={n.muted} bg={n.bg} title="Muted text on page" />
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Compare the sidebars, then try Warm and Match accent while dragging the accent hue. Muted-text contrast never moves.",
  height: 440,
};
