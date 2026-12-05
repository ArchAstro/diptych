import "./nav-sidebar-desktop.css";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS, WORKSPACES, ME } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── shared page content ───────────────────────────────────── */

interface Dest {
  id: string;
  label: string;
  icon: string;
  filter: (i: (typeof ISSUES)[number]) => boolean;
}

function PageBody({ title, rows }: { title: string; rows: typeof ISSUES }) {
  return (
    <div className="nsd-page">
      <h2 className="nsd-h">{title}</h2>
      <div className="nsd-rows">
        {rows.length === 0 && <div className="dk-faint nsd-empty">Nothing here yet.</div>}
        {rows.slice(0, 7).map((i) => (
          <div key={i.key} className="nsd-row">
            <StatusDot status={i.status} />
            <span className="dk-mono dk-faint nsd-key">{i.key}</span>
            <span className="dk-truncate dk-grow">{i.title}</span>
            <Avatar id={i.assignee} size={18} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── BAD: hamburger + unlabeled mystery rail ───────────────── */

const BAD_DESTS: Dest[] = [
  { id: "pulse", label: "Pulse", icon: "sparkle", filter: (i) => i.status === "In progress" },
  { id: "projects", label: "Projects", icon: "layers", filter: (i) => i.project === "atlas" },
  { id: "views", label: "Views", icon: "grid", filter: (i) => i.priority === "High" },
  { id: "cycles", label: "Cycles", icon: "board", filter: (i) => i.estimate >= 3 },
  { id: "teams", label: "Teams", icon: "hash", filter: (i) => i.labels.includes("security") },
  { id: "mentions", label: "Mentions", icon: "at", filter: (i) => i.assignee === ME.id },
  { id: "settings", label: "Settings", icon: "settings", filter: () => false },
];

export function Bad() {
  const [page, setPage] = useState("pulse");
  const [drawer, setDrawer] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  // Every destination is a full page load: sidebar state is not remembered.
  const go = (id: string) => {
    const hadPinned = pinned;
    setDrawer(false);
    setPinned(false);
    setLoading(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setPage(id);
      setLoading(false);
      if (hadPinned) setForgot(true);
    }, 380);
  };

  const dest = BAD_DESTS.find((d) => d.id === page)!;
  const showDrawer = drawer || pinned;

  return (
    <div className="nsd-root">
      {loading && <div className="nsd-loadbar" />}
      <header className="nsd-badhead">
        <button className="nsd-burger" aria-label="Menu" onClick={() => setDrawer((d) => !d)}>
          <Icon name="menu" size={18} />
        </button>
        <span className="nsd-logo">
          <span className="nsd-mark" /> Relay
        </span>
        <span className="dk-grow" />
        <Avatar p={ME} size={24} />
      </header>
      <div className="nsd-badmain">
        <nav className="nsd-rail" aria-label="Main">
          {BAD_DESTS.map((d) => (
            <button key={d.id} className="nsd-railbtn" onClick={() => go(d.id)}>
              <Icon name={d.icon} size={18} />
            </button>
          ))}
        </nav>
        <div className="nsd-content">{!loading && <PageBody title={dest.label} rows={ISSUES.filter(dest.filter)} />}</div>

        {showDrawer && (
          <>
            {!pinned && <div className="nsd-overlay" onClick={() => setDrawer(false)} />}
            <nav className={`nsd-baddrawer ${pinned ? "is-pinned" : ""}`} aria-label="Menu">
              <div className="nsd-baddrawer__top">
                <span className="dk-small dk-faint">Navigation</span>
                <button className="nsd-pin" onClick={() => setPinned((p) => !p)} aria-pressed={pinned}>
                  <Icon name="pin" size={14} /> {pinned ? "Pinned" : "Pin open"}
                </button>
              </div>
              {BAD_DESTS.map((d) => (
                <button key={d.id} className="nsd-baditem" onClick={() => go(d.id)}>
                  <Icon name={d.icon} size={16} /> {d.label}
                </button>
              ))}
            </nav>
          </>
        )}
      </div>
      {forgot && !showDrawer && <Note tone="bad">Page loaded: the sidebar forgot you pinned it open.</Note>}
    </div>
  );
}

/* ── GOOD: labeled, grouped sidebar that collapses to a rail ─ */

interface NavLeaf {
  id: string;
  label: string;
  icon?: string;
  swatch?: number;
  count?: number;
  filter: Dest["filter"];
}

const TOP: NavLeaf[] = [
  { id: "inbox", label: "Inbox", icon: "inbox", count: 4, filter: (i) => ["REL-142", "REL-141", "REL-139", "REL-136"].includes(i.key) },
  { id: "mine", label: "My issues", icon: "user", filter: (i) => i.assignee === ME.id },
];
const FAVS: NavLeaf[] = PROJECTS.slice(0, 3).map((p) => ({
  id: `fav-${p.id}`,
  label: p.name,
  swatch: p.color,
  filter: (i) => i.project === p.id,
}));
const TEAMS: { id: string; label: string; hue: number; children: NavLeaf[] }[] = [
  {
    id: "eng",
    label: "Engineering",
    hue: 200,
    children: [
      { id: "eng-issues", label: "Issues", icon: "list", filter: (i) => i.project === "infra" || i.project === "billing" },
      { id: "eng-cycles", label: "Cycles", icon: "refresh", filter: (i) => i.status === "In progress" },
      { id: "eng-projects", label: "Projects", icon: "layers", filter: (i) => i.project === "infra" },
    ],
  },
  {
    id: "design",
    label: "Design",
    hue: 330,
    children: [
      { id: "des-issues", label: "Issues", icon: "list", filter: (i) => i.project === "mobile" || i.project === "atlas" },
      { id: "des-projects", label: "Projects", icon: "layers", filter: (i) => i.project === "mobile" },
    ],
  },
];
const BOTTOM: NavLeaf[] = [
  { id: "settings", label: "Settings", icon: "settings", filter: () => false },
  { id: "help", label: "Help & feedback", icon: "info", filter: () => false },
];
const ALL: NavLeaf[] = [...TOP, ...FAVS, ...TEAMS.flatMap((t) => t.children), ...BOTTOM];

function titleFor(id: string) {
  const team = TEAMS.find((t) => t.children.some((c) => c.id === id));
  const leaf = ALL.find((l) => l.id === id)!;
  return team ? `${team.label} · ${leaf.label}` : leaf.label;
}

export function Good() {
  const [page, setPage] = useState("inbox");
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ favs: true, teams: true, eng: true, design: false });
  const [wsOpen, setWsOpen] = useState(false);
  const [ws, setWs] = useState(WORKSPACES[0]);
  const [note, setNote] = useState<ReactNode>(null);
  const noteT = useRef<number | undefined>(undefined);
  const wsRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  useEffect(() => {
    if (!wsOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!wsRef.current?.contains(e.target as Node)) setWsOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [wsOpen]);

  const toggle = (via: "button" | "key") => {
    setCollapsed((c) => {
      const next = !c;
      setNote(
        next ? (
          <>Collapsed to a rail{via === "key" ? " with [" : ""}. Labels live in tooltips, and it stays collapsed as you move between pages.</>
        ) : (
          <>Expanded. Press [ to toggle any time.</>
        ),
      );
      return next;
    });
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 2800);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === "[" && tag !== "INPUT" && tag !== "TEXTAREA") {
      e.preventDefault();
      toggle("key");
    }
    if (e.key === "Escape") setWsOpen(false);
  };

  const leaf = ALL.find((l) => l.id === page)!;
  const teamOfPage = TEAMS.find((t) => t.children.some((c) => c.id === page));

  const item = (l: NavLeaf, indent?: boolean) => (
    <a
      key={l.id}
      href="#"
      className={`nsd-item ${indent ? "nsd-item--indent" : ""}`}
      aria-current={page === l.id ? "page" : undefined}
      onClick={(e) => {
        e.preventDefault();
        setPage(l.id);
      }}
    >
      {l.icon ? (
        <Icon name={l.icon} size={16} className="nsd-ico" />
      ) : (
        <span className="nsd-swatch" style={{ background: `oklch(0.64 0.15 ${l.swatch})` }} />
      )}
      <span className="nsd-label dk-truncate">{l.label}</span>
      {l.count ? <span className="nsd-count">{l.count}</span> : null}
      <span className="nsd-tip" role="tooltip">
        {l.label}
        {l.count ? ` · ${l.count}` : ""}
      </span>
    </a>
  );

  const group = (id: string, label: string, children: ReactNode) => (
    <div className="nsd-group">
      <button
        className="nsd-grouphead"
        aria-expanded={open[id]}
        onClick={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
      >
        {label}
        <Icon name="chevron-down" size={12} className="nsd-disc" />
      </button>
      {(open[id] || collapsed) && <div className="nsd-groupbody">{children}</div>}
    </div>
  );

  return (
    <div className={`nsd-root nsd-good ${collapsed ? "is-collapsed" : ""}`} tabIndex={-1} onKeyDown={onKey}>
      <aside className="nsd-side" aria-label="Sidebar">
        <div className="nsd-sidetop" ref={wsRef}>
          <button
            className="nsd-ws"
            aria-haspopup="menu"
            aria-expanded={wsOpen}
            onClick={() => setWsOpen((o) => !o)}
          >
            <span className="nsd-wsmark" style={{ background: `oklch(0.6 0.16 ${ws.hue})` }}>
              {ws.initials}
            </span>
            <span className="nsd-label dk-truncate">{ws.name}</span>
            <Icon name="chevron-down" size={12} className="nsd-label nsd-ico" />
            <span className="nsd-tip" role="tooltip">
              {ws.name}
            </span>
          </button>
          <button
            className="nsd-collapse"
            onClick={() => toggle("button")}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
          >
            <span className="nsd-guillemet" aria-hidden>
              {collapsed ? "»" : "«"}
            </span>
            <span className="nsd-tip nsd-tip--kbd" role="tooltip">
              {collapsed ? "Expand" : "Collapse"} <kbd>[</kbd>
            </span>
          </button>
          {wsOpen && (
            <div className="dk-menu nsd-wsmenu" role="menu">
              {WORKSPACES.map((w) => (
                <button
                  key={w.id}
                  role="menuitemradio"
                  aria-checked={w.id === ws.id}
                  className="dk-menu__item"
                  onClick={() => {
                    setWs(w);
                    setWsOpen(false);
                  }}
                >
                  <span className="nsd-wsmark nsd-wsmark--sm" style={{ background: `oklch(0.6 0.16 ${w.hue})` }}>
                    {w.initials}
                  </span>
                  <span className="dk-grow">{w.name}</span>
                  {w.id === ws.id && <Icon name="check" size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <nav className="nsd-nav">
          {TOP.map((l) => item(l))}
          {group(
            "favs",
            "Favorites",
            FAVS.map((l) => item(l)),
          )}
          {group(
            "teams",
            "Teams",
            TEAMS.map((t) => (
              <div key={t.id}>
                <button
                  className={`nsd-item nsd-team ${collapsed && teamOfPage?.id === t.id ? "is-ancestor" : ""}`}
                  aria-expanded={open[t.id]}
                  onClick={() => (collapsed ? setPage(t.children[0].id) : setOpen((o) => ({ ...o, [t.id]: !o[t.id] })))}
                >
                  <span className="nsd-teammark" style={{ background: `oklch(0.9 0.05 ${t.hue})`, color: `oklch(0.4 0.12 ${t.hue})` }}>
                    {t.label[0]}
                  </span>
                  <span className="nsd-label dk-grow">{t.label}</span>
                  <Icon name="chevron-down" size={12} className="nsd-label nsd-disc" />
                  <span className="nsd-tip" role="tooltip">
                    {t.label}
                  </span>
                </button>
                {open[t.id] && !collapsed && t.children.map((l) => item(l, true))}
              </div>
            )),
          )}
          <div className="nsd-bottom">{BOTTOM.map((l) => item(l))}</div>
        </nav>
      </aside>
      <div className="nsd-goodmain">
        <header className="nsd-goodhead">
          <button className="nsd-search">
            <Icon name="search" size={14} />
            <span className="dk-grow dk-truncate">Search or jump to…</span>
            <kbd>⌘K</kbd>
          </button>
          <span className="dk-grow" />
          <button className="dk-btn dk-btn--primary">
            <Icon name="plus" size={14} /> New issue
          </button>
        </header>
        <div className="nsd-content">
          <PageBody title={titleFor(page)} rows={ISSUES.filter(leaf.filter)} />
        </div>
      </div>
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find Cycles in each version. Then collapse the good sidebar with « or [ and hover the rail.",
  height: 480,
};
