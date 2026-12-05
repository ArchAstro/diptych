import "./data-search-scoped.css";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot, useToast } from "../kit/primitives";
import { WORKSPACES, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

type Kind = "issue" | "doc" | "project";
interface Item {
  id: string;
  kind: Kind;
  title: string;
  team: string;
  status?: Status;
  assignee?: string;
}

const WS = WORKSPACES[0].name; // Halcyon Labs

const ITEMS: Item[] = [
  // Design · open
  { id: "REL-231", kind: "issue", title: "Empty states for the project list", team: "Design", status: "In progress", assignee: "priya" },
  { id: "REL-229", kind: "issue", title: "Status picker icon set", team: "Design", status: "Todo", assignee: "leo" },
  { id: "REL-226", kind: "issue", title: "Onboarding checklist visual refresh", team: "Design", status: "In review", assignee: "priya" },
  { id: "REL-224", kind: "issue", title: "Dark mode color token audit", team: "Design", status: "Todo", assignee: "sam" },
  { id: "REL-221", kind: "issue", title: "Settings page spacing pass", team: "Design", status: "In progress", assignee: "leo" },
  { id: "REL-219", kind: "issue", title: "Avatar stack overflow state", team: "Design", status: "Todo", assignee: "mina" },
  { id: "REL-216", kind: "issue", title: "Pricing page illustrations", team: "Design", status: "Backlog", assignee: "leo" },
  { id: "REL-214", kind: "issue", title: "Mobile nav bottom sheet specs", team: "Design", status: "In review", assignee: "priya" },
  { id: "REL-211", kind: "issue", title: "Invite modal copy and layout", team: "Design", status: "Todo", assignee: "sam" },
  // Design · done
  { id: "REL-187", kind: "issue", title: "Billing migration: invoice settings screens", team: "Design", status: "Done", assignee: "priya" },
  { id: "REL-180", kind: "issue", title: "Workspace switcher redesign", team: "Design", status: "Done", assignee: "leo" },
  // Other teams
  { id: "REL-208", kind: "issue", title: "Billing migration: backfill Stripe customer IDs", team: "Billing", status: "In progress", assignee: "tomas" },
  { id: "REL-205", kind: "issue", title: "Billing webhook retries", team: "Billing", status: "Todo", assignee: "tomas" },
  { id: "REL-203", kind: "issue", title: "Migrate search index to v3", team: "Engineering", status: "In progress", assignee: "mina" },
  { id: "REL-199", kind: "issue", title: "Rate-limit public API tokens", team: "Engineering", status: "In review", assignee: "mina" },
  { id: "doc-41", kind: "doc", title: "Billing migration plan", team: "Billing" },
  { id: "doc-38", kind: "doc", title: "Design review rituals", team: "Design" },
  { id: "doc-35", kind: "doc", title: "Search index v3 rollout", team: "Engineering" },
  { id: "prj-billing", kind: "project", title: "Billing v2", team: "Billing" },
  { id: "prj-atlas", kind: "project", title: "Atlas launch", team: "Design" },
];

interface Scope {
  team: string | null;
  open: boolean;
}
const scopeLabel = (s: Scope) => [s.team, s.open ? "Open" : null].filter(Boolean).join(" · ");
const inScope = (it: Item, s: Scope) =>
  (!s.team || it.team === s.team) && (!s.open || (it.kind === "issue" && it.status !== "Done"));
const tokens = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
const hit = (it: Item, q: string) => tokens(q).every((t) => it.title.toLowerCase().includes(t));

function Highlight({ text, q }: { text: string; q: string }) {
  const ts = tokens(q).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!ts.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${ts.join("|")})`, "gi"));
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <mark key={i} className="dss-mark">{p}</mark> : <span key={i}>{p}</span>))}
    </>
  );
}

const KIND_ICON: Record<Kind, string> = { issue: "layers", doc: "file", project: "folder" };

function ItemRow({ it, q, showTeam, onOpen }: { it: Item; q: string; showTeam?: boolean; onOpen?: () => void }) {
  return (
    <li>
      <button className="dss-row" onClick={onOpen}>
        {it.kind === "issue" && it.status ? <StatusDot status={it.status} /> : <Icon name={KIND_ICON[it.kind]} size={14} className="dss-row__kind" />}
        {it.kind === "issue" && <span className="dss-row__id">{it.id}</span>}
        <span className="dss-row__title">
          <Highlight text={it.title} q={q} />
        </span>
        {showTeam && <span className="dss-team">{it.team}</span>}
        {it.assignee && <Avatar id={it.assignee} size={20} />}
      </button>
    </li>
  );
}

/* ── Bad ─────────────────────────────────────────────────────────────── */

export function Bad() {
  const [q, setQ] = useState("");
  // The view is silently "Design + Status: Open"; search only ever looks here.
  const scope: Scope = { team: "Design", open: true };
  const rows = ITEMS.filter((it) => inScope(it, scope) && (!q.trim() || hit(it, q)));
  return (
    <div className="dss-root dss-bad">
      <div className="dss-bad__head">
        <b>Design</b>
        <div className="dk-grow" />
        <div className="dss-bad__search">
          <Icon name="search" size={14} />
          <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="dss-scroll">
        {rows.length ? (
          <ul className="dss-list">
            {rows.map((it) => (
              <ItemRow key={it.id} it={it} q="" />
            ))}
          </ul>
        ) : (
          <div className="dss-bad__none">No results</div>
        )}
      </div>
    </div>
  );
}

/* ── Good ────────────────────────────────────────────────────────────── */

const FULL: Scope = { team: "Design", open: true };

export function Good() {
  const [scope, setScope] = useState<Scope>(FULL);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const scoped = scope.team !== null || scope.open;
  const label = scopeLabel(scope);
  const query = q.trim();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const everywhere = useMemo(() => (query ? ITEMS.filter((it) => hit(it, query)) : []), [query]);
  const groups = (["issue", "doc", "project"] as Kind[]).map((k) => ({ k, items: everywhere.filter((it) => it.kind === k) }));
  const flat: ({ type: "all" } | { type: "item"; it: Item })[] = [
    ...(scoped ? [{ type: "all" as const }] : []),
    ...groups.flatMap((g) => g.items.map((it) => ({ type: "item" as const, it }))),
  ];

  const list = ITEMS.filter((it) => inScope(it, scope) && (!scoped ? it.kind === "issue" || !!query : true) && (!query || hit(it, query)));
  const designAnyStatus = ITEMS.filter((it) => inScope(it, { team: scope.team, open: false }) && it.kind === "issue" && (!query || hit(it, query)));

  const widen = () => {
    setScope({ team: null, open: false });
    setOpen(false);
    setActive(-1);
  };
  const openItem = (it: Item) => {
    setOpen(false);
    toast.show(`Opening “${it.title}” · ${it.team}`);
  };

  const onKey = (e: RKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(flat.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const sel = flat[active];
      if (!sel) setOpen(false);
      else if (sel.type === "all") widen();
      else openItem(sel.it);
    } else if (e.key === "Escape") {
      if (open) setOpen(false);
      else setQ("");
    } else if (e.key === "Backspace" && !q && scoped) {
      setScope({ team: null, open: false });
    }
  };

  let idx = 0;
  const optProps = (i: number) => ({
    id: `dss-opt-${i}`,
    role: "option" as const,
    "aria-selected": active === i,
    "data-active": active === i,
    onMouseMove: () => setActive(i),
    onMouseDown: (e: RMouseEvent) => e.preventDefault(),
  });

  const emptyPanel: ReactNode = (
    <div className="dss-empty" role="status">
      <div className="dss-empty__icon">
        <Icon name="search" size={20} />
      </div>
      <h4>
        No {scope.open || scope.team ? "issues" : "results"} in {scoped ? <b>{label}</b> : WS} match “{query}”
      </h4>
      <p className="dk-muted">It may live in another team, or be closed.</p>
      <div className="dss-empty__actions">
        {scoped && (
          <button className="dk-btn dk-btn--primary" onClick={widen}>
            <Icon name="globe" size={14} /> Search all teams ({everywhere.length} result{everywhere.length === 1 ? "" : "s"})
          </button>
        )}
        {scope.open && (
          <button className="dk-btn" onClick={() => setScope({ ...scope, open: false })}>
            Clear filters ({designAnyStatus.length} result{designAnyStatus.length === 1 ? "" : "s"})
          </button>
        )}
      </div>
      <label className="dss-empty__edit">
        <span className="dk-faint dk-small">Or edit your search</span>
        <input className="dk-input" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
    </div>
  );

  return (
    <div className="dss-root dss-good">
      <div className="dss-head">
        <span className="dss-crumb">
          <span className="dk-faint">{scope.team ?? WS}</span>
          <Icon name="chevron-right" size={12} className="dk-faint" />
          <b>{scope.team ? "Issues" : "Search"}</b>
        </span>
        <div className="dss-viewchips">
          {scope.team && <span className="dss-vchip">Team: {scope.team}</span>}
          {scope.open && <span className="dss-vchip">Status: Open</span>}
        </div>
        {(!scoped || !scope.open) && (
          <button className="dss-restore" onClick={() => setScope(FULL)}>
            <Icon name="undo" size={13} /> Back to Design · Open
          </button>
        )}
      </div>

      <div className="dss-searchwrap" ref={boxRef}>
        <div className={`dss-field${open ? " is-open" : ""}`} onClick={() => inputRef.current?.focus()}>
          <Icon name="search" size={15} className="dss-field__icon" />
          {scoped && (
            <span className="dss-token">
              In: {label}
              <button aria-label={`Remove scope ${label}`} onClick={(e) => { e.stopPropagation(); setScope({ team: null, open: false }); inputRef.current?.focus(); }}>
                <Icon name="x" size={11} stroke={2.2} />
              </button>
            </span>
          )}
          <input
            ref={inputRef}
            value={q}
            placeholder={scoped ? "Search this view…" : `Search all of ${WS}…`}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
            onFocus={() => q && setOpen(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open && !!query}
            aria-controls="dss-listbox"
            aria-activedescendant={active >= 0 ? `dss-opt-${active}` : undefined}
            aria-label="Search"
          />
          {q && (
            <button className="dss-clearq" aria-label="Clear search" onClick={(e) => { e.stopPropagation(); setQ(""); inputRef.current?.focus(); }}>
              <Icon name="x" size={13} stroke={2} />
            </button>
          )}
        </div>

        {open && query && (
          <div className="dk-menu dss-pop" role="listbox" id="dss-listbox">
            {scoped && (
              <div {...optProps(idx++)} className="dk-menu__item dss-all" onClick={widen}>
                <Icon name="globe" size={14} />
                <span className="dk-truncate">
                  Search all of {WS} for “<b>{query}</b>”
                </span>
                <span className="dss-count">{everywhere.length}</span>
              </div>
            )}
            {groups.map((g) => (
              <div key={g.k} className="dss-group" role="group" aria-label={`${g.k}s`}>
                <div className="dss-group__h">
                  {g.k === "issue" ? "Issues" : g.k === "doc" ? "Docs" : "Projects"}
                  <span className="dss-group__n">{g.items.length}</span>
                </div>
                {g.items.length === 0 && <div className="dss-group__none">No matches</div>}
                {g.items.map((it) => {
                  const i = idx++;
                  return (
                    <div key={it.id} {...optProps(i)} className="dk-menu__item dss-opt" onClick={() => openItem(it)}>
                      <Icon name={KIND_ICON[it.kind]} size={14} className="dk-faint" />
                      <span className="dk-truncate">
                        <Highlight text={it.title} q={query} />
                      </span>
                      <span className={`dss-team${inScope(it, scope) ? " is-here" : ""}`}>
                        {it.team}
                        {it.status === "Done" ? " · Done" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="dss-pop__foot">
              <span><kbd>↑↓</kbd> navigate</span>
              <span><kbd>↵</kbd> {active < 0 ? `search ${scoped ? label : "everywhere"}` : "open"}</span>
              <span><kbd>esc</kbd> close</span>
            </div>
          </div>
        )}
      </div>

      <div className="dss-scroll">
        {list.length ? (
          <>
            {query && (
              <div className="dss-resulthead">
                {list.length} result{list.length === 1 ? "" : "s"} in {scoped ? label : `all of ${WS}`}
              </div>
            )}
            <ul className="dss-list">
              {list.map((it) => (
                <ItemRow key={it.id} it={it} q={query} showTeam={!scope.team} onOpen={() => openItem(it)} />
              ))}
            </ul>
          </>
        ) : (
          emptyPanel
        )}
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Search for “billing migration” on both sides. The plan doc exists, just not in this view.",
  height: 480,
};
