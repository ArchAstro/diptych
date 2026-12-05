import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import "./nav-workspace-switcher.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, ME, WORKSPACES, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const MOD = IS_MAC ? "⌘" : "Ctrl";

interface WS {
  id: string;
  name: string;
  initials: string;
  hue: number;
  role: "Owner" | "Admin" | "Member" | "Guest";
  projects: string[];
  issues: { key: string; title: string; status: Status; who: string }[];
}

const ROLE: Record<string, WS["role"]> = { halcyon: "Admin", studio: "Guest", oss: "Member" };
const OTHER_ISSUES: Record<string, WS["issues"]> = {
  studio: [
    { key: "BRS-41", title: "Moodboard for spring campaign", status: "In progress", who: "leo" },
    { key: "BRS-39", title: "Export logo lockups as SVG", status: "Todo", who: "mina" },
    { key: "BRS-36", title: "Client review: packaging v3", status: "In review", who: "leo" },
    { key: "BRS-30", title: "Archive 2025 retainer files", status: "Done", who: "leo" },
  ],
  oss: [
    { key: "OSS-812", title: "Docs: self-hosting with Docker", status: "In review", who: "tomas" },
    { key: "OSS-809", title: "Webhook retries ignore Retry-After", status: "Todo", who: "mina" },
    { key: "OSS-801", title: "Plugin API: expose issue labels", status: "Backlog", who: "sam" },
    { key: "OSS-797", title: "Release 3.4 changelog", status: "Done", who: "priya" },
  ],
  globex: [
    { key: "GLX-12", title: "Quarterly vendor security review", status: "Todo", who: "mina" },
    { key: "GLX-9", title: "Procurement SSO rollout", status: "In progress", who: "ada" },
  ],
  sandbox: [{ key: "SBX-3", title: "Test: bulk import 10k issues", status: "Backlog", who: "mina" }],
  northwind: [
    { key: "NW-77", title: "Warehouse scanner app crashes on login", status: "In progress", who: "sam" },
    { key: "NW-75", title: "Route planner CSV import", status: "Todo", who: "mina" },
  ],
};

const ALL: WS[] = [
  ...WORKSPACES.map((w) => ({
    id: w.id,
    name: w.name,
    initials: w.initials,
    hue: w.hue,
    role: ROLE[w.id],
    projects: w.id === "halcyon" ? ["Atlas launch", "Billing v2", "Mobile onboarding"] : w.id === "studio" ? ["Spring campaign", "Packaging"] : ["Core", "Docs site", "Plugins"],
    issues: w.id === "halcyon" ? ISSUES.slice(0, 6).map((i) => ({ key: i.key, title: i.title, status: i.status, who: i.assignee })) : OTHER_ISSUES[w.id],
  })),
  { id: "globex", name: "Globex Corp", initials: "G", hue: 200, role: "Member", projects: ["Vendor portal"], issues: OTHER_ISSUES.globex },
  { id: "sandbox", name: "Halcyon Labs Sandbox", initials: "H", hue: 330, role: "Admin", projects: ["Playground"], issues: OTHER_ISSUES.sandbox },
  { id: "northwind", name: "Northwind Ops", initials: "N", hue: 27, role: "Member", projects: ["Logistics", "Scanner app"], issues: OTHER_ISSUES.northwind },
];
const ws = (id: string) => ALL.find((w) => w.id === id)!;
const slug = (w: WS) => w.name.toLowerCase().split(" ")[0] + (w.id === "sandbox" ? "-sandbox" : "");

function IssueList({ issues }: { issues: WS["issues"] }) {
  return (
    <div className="wss-list">
      {issues.map((i) => (
        <div key={i.key} className="wss-row">
          <StatusDot status={i.status} />
          <span className="dk-faint dk-mono wss-key">{i.key}</span>
          <span className="dk-truncate dk-grow">{i.title}</span>
          <Avatar id={i.who} size={20} />
        </div>
      ))}
    </div>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

const BAD_ORDER = ["oss", "halcyon", "northwind", "sandbox", "studio", "globex"];

export function Bad() {
  const [cur, setCur] = useState("halcyon");
  const [shown, setShown] = useState("halcyon"); // data actually rendered in the list
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !(e.target as HTMLElement).closest(".wss-bad-menu, .wss-me") && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const sw = (id: string) => {
    setOpen(false);
    if (id === cur) return;
    setCur(id);
    setNote(<>The sidebar changed, but this list is still <b>{ws(shown).name}</b>'s issues…</>);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setShown(id);
      setNote("…2 s later it silently swaps. Which workspace are you in now? Nothing says.");
    }, 2000);
  };

  return (
    <div className="wss-root wss-bad">
      <aside className="wss-side">
        <div className="wss-bad-logo">
          <Icon name="layers" size={16} /> Relay
        </div>
        <button className="dk-navitem is-active"><Icon name="inbox" size={16} /> Inbox</button>
        <button className="dk-navitem"><Icon name="user" size={16} /> My issues</button>
        <div className="dk-navsection">Projects</div>
        {ws(cur).projects.map((p) => (
          <button key={p} className="dk-navitem"><Icon name="folder" size={16} /> {p}</button>
        ))}
      </aside>
      <main className="wss-main">
        <header className="wss-head">
          <strong className="dk-grow">Inbox</strong>
          <button className="wss-me" aria-label="Account menu" onClick={() => setOpen((o) => !o)}>
            <Avatar p={ME} size={26} />
          </button>
        </header>
        <IssueList issues={ws(shown).issues} />
      </main>
      {open && (
        <div className="dk-menu wss-bad-menu" style={{ right: 10, top: 42, transformOrigin: "top right" }}>
          <div className="wss-bad-user">
            <strong>{ME.name}</strong>
            <span className="dk-faint dk-small">{ME.email}</span>
          </div>
          <div className="dk-menu__sep" />
          {["Profile", "Billing", "Invite people", "Theme"].map((x) => (
            <button key={x} className="dk-menu__item" onClick={() => setOpen(false)}>{x}</button>
          ))}
          <div className="dk-menu__sep" />
          {BAD_ORDER.map((id) => (
            <button key={id} className="dk-menu__item" onClick={() => sw(id)}>
              <span className="wss-grey">{ws(id).initials}</span>
              <span className="dk-truncate">{ws(id).name}</span>
            </button>
          ))}
          <div className="dk-menu__sep" />
          <button className="dk-menu__item" onClick={() => setOpen(false)}>Log out</button>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

function Logo({ w, size = 22 }: { w: WS; size?: number }) {
  return (
    <span className="wss-logo" style={{ width: size, height: size, fontSize: size * 0.48, background: `oklch(0.58 0.16 ${w.hue})` }}>
      {w.initials}
    </span>
  );
}

function Switcher({ cur, recent, onPick, onClose }: { cur: string; recent: string[]; onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const out = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest(".wss-trigger") && onClose();
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [onClose]);

  const sections = useMemo(() => {
    const alpha = [...ALL].sort((a, b) => a.name.localeCompare(b.name));
    const n = q.trim().toLowerCase();
    if (n) return [{ title: "Results", items: alpha.filter((w) => w.name.toLowerCase().includes(n) || w.initials.toLowerCase() === n) }];
    return [
      { title: "Recent", items: recent.map(ws) },
      { title: "All workspaces", items: alpha.filter((w) => !recent.includes(w.id)) },
    ];
  }, [q, recent]);
  const flat = sections.flatMap((s) => s.items);
  const act = Math.min(active, Math.max(0, flat.length - 1));

  const onKey = (e: RKeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((act + 1) % flat.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((act - 1 + flat.length) % flat.length); }
    else if (e.key === "Enter" && flat[act]) { e.preventDefault(); onPick(flat[act].id); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); }
  };

  let i = -1;
  return (
    <div ref={ref} className="dk-menu wss-pop" role="dialog" aria-label="Switch workspace" onKeyDown={onKey}>
      <div className="wss-search">
        <Icon name="search" size={15} className="dk-faint" />
        <input
          autoFocus
          placeholder="Find a workspace…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          role="combobox"
          aria-expanded="true"
          aria-controls="wss-opts"
          aria-activedescendant={flat[act] ? `wss-opt-${flat[act].id}` : undefined}
        />
      </div>
      <div className="wss-opts" id="wss-opts" role="listbox">
        {flat.length === 0 && <div className="wss-empty">No workspace matches “{q}”</div>}
        {sections.map((s) =>
          s.items.length ? (
            <div key={s.title} role="group" aria-label={s.title}>
              <div className="wss-sec">{s.title}</div>
              {s.items.map((w) => {
                i += 1;
                const idx = i;
                return (
                  <div
                    key={s.title + w.id}
                    id={`wss-opt-${w.id}`}
                    role="option"
                    aria-selected={idx === act}
                    aria-current={w.id === cur ? "true" : undefined}
                    className="wss-opt"
                    onMouseMove={() => idx !== act && setActive(idx)}
                    onClick={() => onPick(w.id)}
                  >
                    <Logo w={w} size={20} />
                    <span className="dk-truncate dk-grow">{w.name}</span>
                    <span className={`dk-badge${w.role === "Admin" ? " dk-badge--accent" : w.role === "Guest" ? " dk-badge--warn" : ""}`}>{w.role}</span>
                    <span className="wss-tick">{w.id === cur && <Icon name="check" size={15} stroke={2.2} />}</span>
                  </div>
                );
              })}
            </div>
          ) : null,
        )}
      </div>
      <div className="dk-menu__sep" />
      <button className="dk-menu__item"><Icon name="plus" size={15} /> Create workspace</button>
      <button className="dk-menu__item">
        <Icon name="inbox" size={15} /> Pending invites <span className="dk-badge dk-badge--accent wss-inv">2</span>
      </button>
    </div>
  );
}

export function Good() {
  const [cur, setCur] = useState("halcyon");
  const [recent, setRecent] = useState(["halcyon", "oss", "studio"]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const w = ws(cur);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const pick = (id: string) => {
    close();
    if (id === cur) return;
    setCur(id);
    setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 3));
    setLoading(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setLoading(false);
      setNote(<>Now in <b>{ws(id).name}</b>: name, color, URL and data all agree.</>);
    }, 550);
  };

  return (
    <div
      className="wss-root wss-good"
      tabIndex={-1}
      style={{ "--wss-accent": `oklch(0.56 0.16 ${w.hue})`, "--wss-tint": `oklch(0.95 0.03 ${w.hue})` } as CSSProperties}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "o") {
          e.preventDefault();
          if (open) close();
          else setOpen(true);
        }
      }}
    >
      <aside className="wss-side">
        <button
          ref={triggerRef}
          className="wss-trigger"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-keyshortcuts={IS_MAC ? "Meta+O" : "Control+O"}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <Logo w={w} />
          <span className="dk-truncate dk-grow">{w.name}</span>
          <Icon name="chevron-down" size={14} className="dk-faint" />
        </button>
        <button className="dk-navitem is-active"><Icon name="inbox" size={16} /> Inbox</button>
        <button className="dk-navitem"><Icon name="user" size={16} /> My issues</button>
        <div className="dk-navsection">Projects</div>
        {w.projects.map((p) => (
          <button key={p} className="dk-navitem"><Icon name="folder" size={16} /> {p}</button>
        ))}
        <div className="wss-kbdhint">
          Switch <kbd>{MOD}</kbd><kbd>O</kbd>
        </div>
      </aside>
      <main className="wss-main">
        <header className="wss-head">
          <strong>Inbox</strong>
          <span className="dk-mono dk-faint wss-path">/{slug(w)}/inbox</span>
        </header>
        {loading ? (
          <div className="wss-list" aria-busy="true">
            {[0, 1, 2, 3].map((k) => (
              <div key={k} className="wss-row">
                <span className="wss-skel" style={{ width: 12, height: 12, borderRadius: 6 }} />
                <span className="wss-skel" style={{ width: 52 }} />
                <span className="wss-skel" style={{ flex: 1, maxWidth: 220 - k * 30 }} />
              </div>
            ))}
          </div>
        ) : (
          <IssueList issues={w.issues} />
        )}
      </main>
      {open && <Switcher cur={cur} recent={recent} onPick={pick} onClose={close} />}
      {note && !loading && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch to Relay OSS, then say which workspace you're in. Try ⌘O / Ctrl O on the right.",
  height: 460,
};
