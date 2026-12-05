import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import "./craft-real-links.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaChip, CfaMeter, CfaStrip, CfaToggle } from "./craft-shared-a";

interface Proj {
  slug: string;
  name: string;
  hue: number;
  lead: string;
  open: number;
  updated: string;
}
const ROWS: Proj[] = [
  { slug: "atlas-launch", name: "Atlas launch", hue: 263, lead: "ada", open: 12, updated: "3h ago" },
  { slug: "billing-v2", name: "Billing v2", hue: 155, lead: "tomas", open: 7, updated: "5h ago" },
  { slug: "mobile-onboarding", name: "Mobile onboarding", hue: 27, lead: "priya", open: 9, updated: "1d ago" },
  { slug: "infra-hardening", name: "Infra hardening", hue: 70, lead: "mina", open: 4, updated: "2d ago" },
];
const url = (p: Proj) => `relay.app/p/${p.slug}`;

interface Menu {
  x: number;
  y: number;
  p: Proj;
}

function useMenu(root: React.RefObject<HTMLDivElement | null>) {
  const [menu, setMenu] = useState<Menu | null>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".rl-ctx")) setMenu(null);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);
  const open = (e: MouseEvent, p: Proj) => {
    e.preventDefault();
    const r = root.current!.getBoundingClientRect();
    const x = Math.min(e.clientX - r.left, r.width - 228);
    const y = Math.min(e.clientY - r.top, r.height - 200);
    setMenu({ x, y, p });
  };
  return { menu, setMenu, open };
}

function Ctx({ m, children }: { m: Menu; children: ReactNode }) {
  return (
    <div className="rl-ctx" role="menu" style={{ left: m.x, top: m.y }}>
      {children}
    </div>
  );
}

function Detail({ p, onBack }: { p: Proj; onBack: () => void }) {
  return (
    <div className="rl-detail">
      <button type="button" className="rl-back" onClick={onBack}>
        <Icon name="chevron-left" size={14} /> Projects
      </button>
      <h2>
        <span className="rl-dot" style={{ background: `oklch(0.62 0.15 ${p.hue})` }} />
        {p.name}
      </h2>
      <p className="dk-muted">
        {p.open} open issues · updated {p.updated}
      </p>
    </div>
  );
}

function Header({ order, startAt }: { order: boolean; startAt: number }) {
  return (
    <div className="rl-head">
      <h2>Projects</h2>
      <button type="button" className="dk-btn rl-tabbable">
        {order && <span className="rl-ord">{startAt}</span>}
        <Icon name="filter" size={14} /> Filter
      </button>
      <button type="button" className="dk-btn dk-btn--primary rl-tabbable">
        {order && <span className="rl-ord">{startAt + 1}</span>}
        <Icon name="plus" size={14} /> New project
      </button>
    </div>
  );
}

/* ───────────── Bad: clickable divs ───────────── */

export function Bad() {
  const root = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(false);
  const [view, setView] = useState<Proj | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const { menu, setMenu, open } = useMenu(root);

  const push = (p: Proj, e: MouseEvent) => {
    // router.push('/p/' + id): modifiers are ignored
    setView(p);
    setNote(e.metaKey || e.ctrlKey ? "⌘-click navigated this tab. No new tab opened." : null);
  };

  return (
    <div className="rl-root" ref={root}>
      <CfaStrip>
        <CfaToggle on={order} onChange={setOrder}>
          Show Tab order
        </CfaToggle>
        <CfaMeter tone="bad">Tabs opened: 0</CfaMeter>
      </CfaStrip>
      <div className="rl-body">
        {view ? (
          <Detail p={view} onBack={() => { setView(null); setNote(null); }} />
        ) : (
          <>
            <Header order={order} startAt={1} />
            <div className="rl-cols" aria-hidden>
              <span>Name</span>
              <span>Lead</span>
              <span className="rl-num">Open</span>
              <span>Updated</span>
            </div>
            <div>
              {ROWS.map((p) => (
                <div key={p.slug} className="rl-row rl-row--bad" onClick={(e) => push(p, e)} onContextMenu={(e) => open(e, p)}>
                  <span className="rl-name">
                    <span className="rl-dot" style={{ background: `oklch(0.62 0.15 ${p.hue})` }} />
                    {p.name}
                  </span>
                  <span className="rl-lead">
                    <Avatar id={p.lead} size={18} />
                  </span>
                  <span className="rl-num">{p.open}</span>
                  <span className="rl-upd">{p.updated}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {menu && (
        <Ctx m={menu}>
          {["Back", "Forward", "Reload", "Save As…", "Print…"].map((t) => (
            <button key={t} type="button" role="menuitem" onClick={() => setMenu(null)}>
              {t}
            </button>
          ))}
          <span className="rl-ctx__sep" />
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            Inspect
          </button>
        </Ctx>
      )}
      <div className="rl-foot">
        <CfaChip tone="bad" technique={'<div onClick={router.push}>'} source="flagged by Vercel web-interface-guidelines" />
      </div>
      {menu && <Note tone="bad">No “Open in new tab” or “Copy link”: the browser doesn’t know this row is a link.</Note>}
      {!menu && note && <Note tone="bad">{note}</Note>}
      {!menu && !note && order && !view && <Note tone="bad">Tab reaches the two buttons, then skips all 4 rows.</Note>}
    </div>
  );
}

/* ───────────── Good: an <a> per row, stretched ───────────── */

export function Good() {
  const root = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(false);
  const [view, setView] = useState<Proj | null>(null);
  const [tabs, setTabs] = useState(0);
  const [hover, setHover] = useState<Proj | null>(null);
  const [starred, setStarred] = useState<string[]>(["atlas-launch"]);
  const { menu, setMenu, open } = useMenu(root);
  const toast = useToast(2200);

  const background = (p: Proj) => {
    setTabs((n) => n + 1);
    toast.show(<span>Opened {p.name} in a background tab</span>);
  };
  const onClick = (e: MouseEvent<HTMLAnchorElement>, p: Proj) => {
    e.preventDefault(); // demo only: the real browser would do all of this natively
    if (e.metaKey || e.ctrlKey || e.shiftKey) background(p);
    else setView(p);
  };
  const onAux = (e: MouseEvent<HTMLAnchorElement>, p: Proj) => {
    if (e.button !== 1) return;
    e.preventDefault();
    background(p);
  };
  const onKey = (e: KeyboardEvent<HTMLAnchorElement>, p: Proj) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      background(p);
    }
  };

  return (
    <div className="rl-root" ref={root}>
      <CfaStrip>
        <CfaToggle on={order} onChange={setOrder}>
          Show Tab order
        </CfaToggle>
        <CfaMeter tone={tabs ? "good" : "neutral"}>Tabs opened: {tabs}</CfaMeter>
      </CfaStrip>
      <div className="rl-body">
        {view ? (
          <Detail p={view} onBack={() => setView(null)} />
        ) : (
          <>
            <Header order={order} startAt={1} />
            <div className="rl-cols" aria-hidden>
              <span>Name</span>
              <span>Lead</span>
              <span className="rl-num">Open</span>
              <span>Updated</span>
            </div>
            <ul className="rl-list">
              {ROWS.map((p, i) => {
                const n = 3 + i * 3;
                const on = starred.includes(p.slug);
                return (
                  <li key={p.slug} className="rl-row rl-row--good">
                    <span className="rl-name">
                      <span className="rl-dot" style={{ background: `oklch(0.62 0.15 ${p.hue})` }} />
                      <a
                        className="rl-link"
                        href={`/p/${p.slug}`}
                        onClick={(e) => onClick(e, p)}
                        onAuxClick={(e) => onAux(e, p)}
                        onMouseDown={(e) => e.button === 1 && e.preventDefault()}
                        onKeyDown={(e) => onKey(e, p)}
                        onContextMenu={(e) => open(e, p)}
                        onMouseEnter={() => setHover(p)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(p)}
                        onBlur={() => setHover(null)}
                      >
                        {order && <span className="rl-ord">{n}</span>}
                        {p.name}
                      </a>
                    </span>
                    <span className="rl-lead">
                      <Avatar id={p.lead} size={18} />
                    </span>
                    <span className="rl-num">{p.open}</span>
                    <span className="rl-upd">{p.updated}</span>
                    <span className="rl-actions">
                      <button
                        type="button"
                        className={`rl-icon${on ? " is-on" : ""}`}
                        aria-label={on ? `Unstar ${p.name}` : `Star ${p.name}`}
                        aria-pressed={on}
                        onClick={() => setStarred((s) => (on ? s.filter((x) => x !== p.slug) : [...s, p.slug]))}
                      >
                        {order && <span className="rl-ord">{n + 1}</span>}
                        <Icon name="star" size={14} />
                      </button>
                      <button type="button" className="rl-icon" aria-label={`More actions for ${p.name}`}>
                        {order && <span className="rl-ord">{n + 2}</span>}
                        <Icon name="more-h" size={14} />
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      {hover && !menu && !view && <div className="rl-status">{url(hover)}</div>}
      {menu && (
        <Ctx m={menu}>
          <button type="button" role="menuitem" onClick={() => { background(menu.p); setMenu(null); }}>
            Open Link in New Tab
          </button>
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            Open Link in New Window
          </button>
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            Open Link in Incognito Window
          </button>
          <span className="rl-ctx__sep" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void navigator.clipboard?.writeText(`https://${url(menu.p)}`).catch(() => {});
              toast.show(<span>Copied {url(menu.p)}</span>);
              setMenu(null);
            }}
          >
            Copy Link Address
          </button>
          <span className="rl-ctx__sep" />
          <button type="button" role="menuitem" onClick={() => setMenu(null)}>
            Inspect
          </button>
        </Ctx>
      )}
      {toast.node}
      <div className="rl-foot">
        <CfaChip tone="good" technique={'<a href> + ::after { inset: 0 }'} source="Vercel web-interface-guidelines" />
      </div>
      {!menu && order && !view && <Note tone="good">Every row is a stop: link, then its star and ⋯ buttons.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "⌘-click (or middle-click) a row, right-click a row, then turn on Show Tab order and press Tab.",
  height: 440,
};
