import { useState, type ReactNode } from "react";
import "./sys-icon-set-consistency.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch } from "./sys-shared";

/* Paths borrowed from the kit icon geometry (20-unit grid) so we can restyle them per "family". */
const PATHS: Record<string, string> = {
  inbox: "M3 11h4l1.5 2h3L13 11h4M3 11l2-6h10l2 6v5H3Z",
  list: "M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01",
  folder: "M3 6V15h14V7.5H9.5L8 5.5H3Z",
  search: "M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8",
  settings:
    "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM10 2v2m0 12v2m8-8h-2M4 10H2m13.66-5.66-1.42 1.42M5.76 14.24l-1.42 1.42m11.32 0-1.42-1.42M5.76 5.76 4.34 4.34",
  edit: "M12.5 4.5 15.5 7.5 7 16H4v-3Z",
  share: "M10 3v10M6 7l4-4 4 4M4 12v4h12v-4",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.8.8M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.8-.8",
  star: "m10 3 2.1 4.5 4.9.6-3.6 3.3 1 4.8L10 13.8 5.6 16.2l1-4.8L3 8.1l4.9-.6Z",
  archive: "M3 4h14v3.5H3ZM4.5 7.5V16h11V7.5M8 10.5h4",
  trash: "M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6",
  x: "M5 5l10 10M15 5 5 15",
  "more-h": "M4.5 10h.01M10 10h.01M15.5 10h.01",
  "more-v": "M10 4.5v.01M10 10v.01M10 15.5v.01",
  message: "M3 4h14v10H8l-4 3v-3H3Z",
};

type Fam = "material" | "feather" | "fa";
const FAM_LABEL: Record<Fam, string> = { material: "Material filled", feather: "Feather 1px", fa: "FontAwesome solid" };
const FAM_CODE: Record<Fam, string> = { material: "M", feather: "F", fa: "FA" };

function BIcon({ name, fam, size, dy = 0 }: { name: string; fam: Fam; size: number; dy?: number }) {
  const d = PATHS[name];
  const p =
    fam === "material"
      ? { fill: "currentColor", stroke: "currentColor", strokeWidth: name.startsWith("more") ? 3 : 1.4, strokeLinejoin: "miter" as const, strokeLinecap: "round" as const }
      : fam === "feather"
        ? { fill: "none", stroke: "currentColor", strokeWidth: 1, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }
        : { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinejoin: "miter" as const, strokeLinecap: "square" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={{ transform: dy ? `translateY(${dy}px)` : undefined }} aria-hidden>
      <path d={d} {...p} />
    </svg>
  );
}

interface BSpec {
  name: string;
  fam: Fam;
  size: number;
  dy?: number;
}

function Src({ show, s }: { show: boolean; s: BSpec }) {
  if (!show) return null;
  return (
    <span className="sysic-src" data-fam={s.fam}>
      {FAM_CODE[s.fam]}
      {s.size}
    </span>
  );
}

const B_SIDE: { label: string; s: BSpec }[] = [
  { label: "Inbox", s: { name: "inbox", fam: "fa", size: 18, dy: 2 } },
  { label: "My issues", s: { name: "list", fam: "feather", size: 14 } },
  { label: "Projects", s: { name: "folder", fam: "material", size: 20, dy: -1 } },
  { label: "Search", s: { name: "search", fam: "fa", size: 16, dy: 1 } },
  { label: "Settings", s: { name: "settings", fam: "feather", size: 20, dy: -2 } },
];
const B_TOOL: BSpec[] = [
  { name: "edit", fam: "material", size: 20 },
  { name: "share", fam: "feather", size: 14, dy: 1 },
  { name: "link", fam: "fa", size: 18 },
  { name: "star", fam: "material", size: 18, dy: -1 },
  { name: "archive", fam: "feather", size: 16 },
  { name: "x", fam: "feather", size: 14, dy: 2 },
  { name: "more-v", fam: "material", size: 20 },
];
const B_ROW: BSpec[] = [
  { name: "message", fam: "fa", size: 16 },
  { name: "edit", fam: "feather", size: 14 },
  { name: "trash", fam: "material", size: 16 },
];

function Issue({ toolbar, row }: { toolbar: ReactNode; row: ReactNode }) {
  return (
    <div className="sysic-main">
      <div className="sysic-tool">
        <span className="sysic-key">REL-142</span>
        <div className="sysic-tools">{toolbar}</div>
      </div>
      <div className="sysic-doc">
        <h3>Invoice PDF renders wrong currency symbol</h3>
        <p className="sysic-p">Customers in the EU see “$” on invoices billed in EUR. Reproduced on INV-0042.</p>
        <div className="sysic-comment">
          <span className="sysic-av">TR</span>
          <div className="sysic-cbody">
            <b>Tomás Reyes</b> <span className="sysic-faint">2h</span>
            <p>Locale comes from the workspace, not the invoice. Fix in review.</p>
          </div>
          <div className="sysic-rowact">{row}</div>
        </div>
      </div>
    </div>
  );
}

export function Bad() {
  const [src, setSrc] = useState(false);
  return (
    <div className="sysic-root">
      <div className="sysic-app">
        <nav className="sysic-side">
          {B_SIDE.map((it, i) => (
            <span key={it.label} className={`sysic-nav ${i === 1 ? "is-on" : ""}`}>
              <span className="sysic-ib">
                <BIcon {...it.s} />
                <Src show={src} s={it.s} />
              </span>
              {it.label}
            </span>
          ))}
        </nav>
        <Issue
          toolbar={B_TOOL.map((s) => (
            <span key={s.name} className="sysic-bbtn" role="button" tabIndex={0}>
              <BIcon {...s} />
              <Src show={src} s={s} />
            </span>
          ))}
          row={B_ROW.map((s) => (
            <span key={s.name} className="sysic-bbtn sysic-bbtn--sm" role="button" tabIndex={0}>
              <BIcon {...s} />
              <Src show={src} s={s} />
            </span>
          ))}
        />
      </div>
      <DemoStrip>
        <DSwitch on={src} onChange={setSrc}>
          Show icon sources
        </DSwitch>
        {src ? (
          <span className="sysic-legend">
            {(Object.keys(FAM_LABEL) as Fam[]).map((f) => (
              <span key={f} className="sysic-key2">
                <i className="sysic-src sysic-src--static" data-fam={f}>
                  {FAM_CODE[f]}
                </i>
                {FAM_LABEL[f]}
              </span>
            ))}
          </span>
        ) : (
          <span className="sysic-legend">
            Delete is <b>✕</b> in the toolbar, <b>trash</b> on the comment
          </span>
        )}
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good: one family, 24px grid, 1.5 stroke, sized by token ─────────────── */
const SIZE = { sm: 16, md: 20 } as const;
const REGISTRY: Record<string, string> = {
  trash: "trash = delete, never ✕",
  x: "x = close/dismiss only",
  edit: "pencil = edit",
  share: "arrow-up-tray = share",
  link: "link = copy link",
  star: "star = favorite",
  archive: "box = archive",
  "more-h": "dots-horizontal = more",
  message: "speech = reply",
};

function GIcon({ name, size, grid }: { name: string; size: keyof typeof SIZE; grid: boolean }) {
  const px = SIZE[size];
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden className="sysic-g">
      {grid && (
        <g className="sysic-grid">
          <rect x="0.25" y="0.25" width="23.5" height="23.5" />
          <rect x="2" y="2" width="20" height="20" />
          <circle cx="12" cy="12" r="10" />
        </g>
      )}
      <g transform="translate(2 2)">
        <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function IconButton({ name, label, size = "md", grid }: { name: string; label: string; size?: keyof typeof SIZE; grid: boolean }) {
  return (
    <button className={`sysic-gbtn sysic-gbtn--${size}`} aria-label={label}>
      <GIcon name={name} size={size} grid={grid} />
      <span className="sysic-tip" role="tooltip">
        {label}
        {REGISTRY[name] && <code>{REGISTRY[name]}</code>}
      </span>
    </button>
  );
}

const G_SIDE = [
  { label: "Inbox", name: "inbox" },
  { label: "My issues", name: "list" },
  { label: "Projects", name: "folder" },
  { label: "Search", name: "search" },
  { label: "Settings", name: "settings" },
];
const G_TOOL = [
  { name: "edit", label: "Edit issue" },
  { name: "share", label: "Share" },
  { name: "link", label: "Copy link" },
  { name: "star", label: "Favorite" },
  { name: "archive", label: "Archive" },
  { name: "trash", label: "Delete issue" },
  { name: "more-h", label: "More actions" },
];
const G_ROW = [
  { name: "message", label: "Reply" },
  { name: "edit", label: "Edit comment" },
  { name: "trash", label: "Delete comment" },
];

export function Good() {
  const [grid, setGrid] = useState(false);
  return (
    <div className={`sysic-root sysic-good ${grid ? "is-grid" : ""}`}>
      <div className="sysic-app">
        <nav className="sysic-side">
          {G_SIDE.map((it, i) => (
            <a key={it.label} href="#nav" onClick={(e) => e.preventDefault()} className={`sysic-nav ${i === 1 ? "is-on" : ""}`} aria-current={i === 1 ? "page" : undefined}>
              <GIcon name={it.name} size="sm" grid={grid} />
              {it.label}
            </a>
          ))}
        </nav>
        <Issue
          toolbar={G_TOOL.map((t) => (
            <IconButton key={t.name} {...t} grid={grid} />
          ))}
          row={G_ROW.map((t) => (
            <IconButton key={t.name} {...t} size="sm" grid={grid} />
          ))}
        />
      </div>
      <DemoStrip>
        <DSwitch on={grid} onChange={setGrid}>
          Show 24px grid
        </DSwitch>
        <span className="sysic-legend">
          <Icon name="info" size={12} /> 1 family · 1.5 stroke · size tokens 16/20
        </span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Hover the toolbar icons in each. Which one deletes? Then toggle the overlay in the strip.",
  height: 380,
  frame: "browser",
};
