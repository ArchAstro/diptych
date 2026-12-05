import "./data-filter-chips.css";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PEOPLE, person, type Priority, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── deterministic 212 issues ───────────────────────────────────────── */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, weighted: [T, number][]): T => {
  const total = weighted.reduce((s, [, w]) => s + w, 0);
  let x = r() * total;
  for (const [v, w] of weighted) {
    if ((x -= w) < 0) return v;
  }
  return weighted[weighted.length - 1][0];
};

interface Row {
  key: string;
  title: string;
  status: Status;
  priority: Priority;
  assignee: string;
  label: string;
  days: number;
}

const VERBS = ["Fix", "Polish", "Investigate", "Add", "Refactor", "Document", "Remove", "Speed up", "Audit", "Localize"];
const OBJECTS = [
  "workspace invite flow", "invoice PDF footer", "SAML metadata upload", "issue list keyboard nav", "project roadmap export",
  "webhook retry policy", "mobile push settings", "billing seat counter", "comment reactions", "search ranking for titles",
  "archived project banner", "API token scopes", "onboarding checklist", "status page links", "Slack unfurls",
  "dark mode table borders", "timezone in due dates", "guest access warnings", "CSV import mapping", "audit log filters",
];
const LABELS = ["bug", "feature", "security", "infra", "mobile", "copy", "design"];

const ROWS: Row[] = (() => {
  const r = mulberry32(212);
  const out: Row[] = ISSUES.map((i, k) => ({
    key: i.key,
    title: i.title,
    status: i.status,
    priority: i.priority,
    assignee: i.assignee,
    label: i.labels[0],
    days: Math.min(k, 6),
  }));
  let num = 120;
  while (out.length < 212) {
    const label = pick(r, LABELS.map((l) => [l, l === "bug" || l === "feature" ? 3 : 1.4] as [string, number]));
    let priority = pick<Priority>(r, [["Urgent", 0.6], ["High", 3], ["Medium", 3], ["Low", 2], ["None", 1]]);
    if (label === "infra" && priority === "Urgent") priority = "High"; // infra is never urgent in this dataset
    out.push({
      key: `REL-${num--}`,
      title: `${VERBS[Math.floor(r() * VERBS.length)]} ${OBJECTS[Math.floor(r() * OBJECTS.length)]}`,
      status: pick<Status>(r, [["Backlog", 2], ["Todo", 2.4], ["In progress", 3.2], ["In review", 2], ["Done", 2]]),
      priority,
      assignee: pick(r, PEOPLE.map((p) => [p.id, p.id === "mina" ? 3.2 : 1.2] as [string, number])),
      label,
      days: Math.floor(r() * r() * 75),
    });
  }
  return out;
})();

/* ── filter model ───────────────────────────────────────────────────── */

type FieldId = "status" | "assignee" | "priority" | "label" | "updated";
type Filters = Record<FieldId, string[]>;
interface FieldDef {
  id: FieldId;
  label: string;
  icon: string;
  single?: boolean;
  values: string[];
  show: (v: string) => string;
  test: (row: Row, v: string) => boolean;
}
const UPDATED: Record<string, number> = { "Past day": 1, "Past week": 7, "Past month": 30 };
const FIELDS: FieldDef[] = [
  { id: "status", label: "Status", icon: "layers", values: ["Backlog", "Todo", "In progress", "In review", "Done"], show: (v) => v, test: (r, v) => r.status === v },
  { id: "assignee", label: "Assignee", icon: "user", values: PEOPLE.map((p) => p.id), show: (v) => person(v).name.split(" ")[0], test: (r, v) => r.assignee === v },
  { id: "priority", label: "Priority", icon: "alert", values: ["Urgent", "High", "Medium", "Low", "None"], show: (v) => v, test: (r, v) => r.priority === v },
  { id: "label", label: "Label", icon: "hash", values: LABELS, show: (v) => v, test: (r, v) => r.label === v },
  { id: "updated", label: "Updated", icon: "clock", single: true, values: Object.keys(UPDATED), show: (v) => v.toLowerCase(), test: (r, v) => r.days < UPDATED[v] },
];
const field = (id: FieldId) => FIELDS.find((f) => f.id === id)!;
const EMPTY: Filters = { status: [], assignee: [], priority: [], label: [], updated: [] };
const INITIAL: Filters = { ...EMPTY, status: ["In progress", "In review"], assignee: ["mina"], priority: ["High"] };

const matches = (r: Row, f: Filters, skip?: FieldId) =>
  FIELDS.every((d) => d.id === skip || f[d.id].length === 0 || f[d.id].some((v) => d.test(r, v)));
const applyFilters = (f: Filters) => ROWS.filter((r) => matches(r, f));
/** Faceted count: how many results you'd get with this value, given all *other* filters. */
const facetCount = (f: Filters, fid: FieldId, v: string) => {
  const d = field(fid);
  return ROWS.filter((r) => matches(r, f, fid) && d.test(r, v)).length;
};
const toggleValue = (f: Filters, fid: FieldId, v: string): Filters => {
  const cur = f[fid];
  const d = field(fid);
  const next = cur.includes(v) ? cur.filter((x) => x !== v) : d.single ? [v] : [...cur, v];
  return { ...f, [fid]: next };
};
const activeCount = (f: Filters) => FIELDS.filter((d) => f[d.id].length).length;
const sameFilters = (a: Filters, b: Filters) => FIELDS.every((d) => [...a[d.id]].sort().join() === [...b[d.id]].sort().join());
const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
const toQuery = (f: Filters) =>
  FIELDS.filter((d) => f[d.id].length)
    .map((d) => `${d.id}=${f[d.id].map(slug).join(",")}`)
    .join("&");

const PRIO_ICON: Record<Priority, string> = { Urgent: "alert", High: "arrow-up", Medium: "minus", Low: "chevron-down", None: "more-h" };

function IssueList({ rows, empty }: { rows: Row[]; empty: ReactNode }) {
  if (!rows.length) return <>{empty}</>;
  return (
    <ul className="dfc-list">
      {rows.map((r) => (
        <li key={r.key} className="dfc-row">
          <Icon name={PRIO_ICON[r.priority]} size={13} stroke={2} className={`dfc-prio dfc-prio--${r.priority.toLowerCase()}`} />
          <span className="dfc-key">{r.key}</span>
          <StatusDot status={r.status} />
          <span className="dfc-title">{r.title}</span>
          <span className="dfc-label">{r.label}</span>
          <span className="dfc-days">{r.days === 0 ? "today" : `${r.days}d`}</span>
          <Avatar id={r.assignee} size={20} />
        </li>
      ))}
    </ul>
  );
}

/* ── Bad ─────────────────────────────────────────────────────────────── */

export function Bad() {
  const [f, setF] = useState<Filters>(INITIAL);
  const [open, setOpen] = useState(false);
  const rows = useMemo(() => applyFilters(f), [f]);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!popRef.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest(".dfc-bad__btn")) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div className="dfc-root dfc-bad">
      <div className="dfc-bad__bar">
        <b>Issues</b>
        <div className="dk-grow" />
        <button className="dfc-bad__btn" onClick={() => setOpen((o) => !o)}>
          <Icon name="filter" size={14} /> Filters ({activeCount(f)})
        </button>
        {open && (
          <div className="dk-menu dfc-bad__pop" ref={popRef}>
            {FIELDS.map((d) => (
              <div key={d.id} className="dfc-bad__group">
                <div className="dfc-bad__gh">{d.label}</div>
                {d.values.map((v) => (
                  <label key={v} className="dfc-bad__opt">
                    <input type={d.single ? "radio" : "checkbox"} checked={f[d.id].includes(v)} onChange={() => setF(toggleValue(f, d.id, v))} onClick={() => d.single && f[d.id].includes(v) && setF(toggleValue(f, d.id, v))} />
                    {d.id === "assignee" ? person(v).name : v}
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="dfc-scroll">
        <IssueList rows={rows} empty={<div className="dfc-bad__empty">No issues found.</div>} />
      </div>
      {rows.length === 0 && !open && (
        <Note tone="bad">0 results. Which of the {activeCount(f)} hidden filters caused it? Reopen the popover and hunt.</Note>
      )}
    </div>
  );
}

/* ── Good ────────────────────────────────────────────────────────────── */

type MenuAt = { anchor: "add" | FieldId };

export function Good() {
  const [f, setF] = useState<Filters>(INITIAL);
  const [saved, setSaved] = useState<Filters>(INITIAL);
  const [menu, setMenu] = useState<MenuAt | null>(null);
  const rows = useMemo(() => applyFilters(f), [f]);
  const dirty = !sameFilters(f, saved);
  const toast = useToast();
  const rootRef = useRef<HTMLDivElement>(null);
  const q = toQuery(f);

  const onKey = (e: RKeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (menu || tag === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      setMenu({ anchor: "add" });
    }
  };

  const remove = (fid: FieldId) => setF({ ...f, [fid]: [] });

  return (
    <div className="dfc-root dfc-good" ref={rootRef} tabIndex={-1} onKeyDown={onKey}>
      <div className="dfc-head">
        <div className="dfc-view">
          <Icon name="layers" size={15} />
          <h3>My active work</h3>
          {dirty && <span className="dfc-edited">Edited</span>}
        </div>
        <div className="dk-grow" />
        <span className="dfc-total" aria-live="polite">
          <b>{rows.length}</b> of {ROWS.length} issues
        </span>
      </div>

      <div className="dfc-chips" role="toolbar" aria-label="Filters">
        {FIELDS.filter((d) => f[d.id].length).map((d) => (
          <div key={d.id} className="dfc-anchor">
            <div className={`dfc-chip${menu?.anchor === d.id ? " is-open" : ""}`}>
              <button className="dfc-chip__body" aria-haspopup="listbox" aria-expanded={menu?.anchor === d.id} onClick={() => setMenu(menu?.anchor === d.id ? null : { anchor: d.id })}>
                <Icon name={d.icon} size={13} />
                <span className="dfc-chip__field">{d.label}</span>
                <span className="dfc-chip__op">{d.id === "updated" ? "within" : f[d.id].length > 1 ? "is any of" : "is"}</span>
                <span className="dfc-chip__vals">{f[d.id].map(d.show).join(", ")}</span>
              </button>
              <button className="dfc-chip__x" aria-label={`Remove ${d.label} filter`} onClick={() => remove(d.id)}>
                <Icon name="x" size={12} stroke={2} />
              </button>
            </div>
            {menu?.anchor === d.id && <FilterMenu f={f} start={d.id} onToggle={(fid, v) => setF((cur) => toggleValue(cur, fid, v))} onClose={() => { setMenu(null); rootRef.current?.focus(); }} />}
          </div>
        ))}
        <div className="dfc-anchor">
          <button className="dfc-add" aria-haspopup="listbox" aria-expanded={menu?.anchor === "add"} onClick={() => setMenu(menu?.anchor === "add" ? null : { anchor: "add" })}>
            <Icon name="plus" size={13} stroke={2} /> Filter <kbd className="dfc-kbd">F</kbd>
          </button>
          {menu?.anchor === "add" && <FilterMenu f={f} start={null} onToggle={(fid, v) => setF((cur) => toggleValue(cur, fid, v))} onClose={() => { setMenu(null); rootRef.current?.focus(); }} />}
        </div>
        {activeCount(f) > 0 && (
          <button className="dfc-clear" onClick={() => setF(EMPTY)}>
            Clear all
          </button>
        )}
        <div className="dk-grow" />
        {dirty && (
          <div className="dfc-save">
            <button className="dk-btn dk-btn--ghost dfc-sm" onClick={() => setF(saved)}>
              Reset
            </button>
            <button className="dk-btn dk-btn--primary dfc-sm" onClick={() => { setSaved(f); toast.show("View “My active work” saved"); }}>
              Save view
            </button>
          </div>
        )}
      </div>

      <div className="dfc-url" title="This URL reproduces the exact filters">
        <Icon name="link" size={12} />
        <span className="dk-truncate">
          relay.app/halcyon/issues{q ? "?" : ""}
          <span className="dfc-url__q">{q}</span>
        </span>
        <button className="dfc-url__copy" onClick={() => toast.show("Link copied with current filters")}>
          Copy link
        </button>
      </div>

      <div className="dfc-scroll" onClick={() => menu && setMenu(null)}>
        <IssueList
          rows={rows}
          empty={
            <div className="dfc-empty">
              <Icon name="filter" size={22} />
              <b>No issues match these filters</b>
              <span className="dk-muted">Remove a filter above or</span>
              <button className="dk-btn" onClick={() => setF(EMPTY)}>
                Clear all filters
              </button>
            </div>
          }
        />
      </div>
      {toast.node}
    </div>
  );
}

/* Type-to-search filter menu: fields → values, with live faceted counts. */
function FilterMenu({
  f,
  start,
  onToggle,
  onClose,
}: {
  f: Filters;
  start: FieldId | null;
  onToggle: (fid: FieldId, v: string) => void;
  onClose: () => void;
}) {
  const [fid, setFid] = useState<FieldId | null>(start);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => inputRef.current?.focus(), [fid]);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!boxRef.current?.contains(t) && !t.closest(".dfc-add, .dfc-chip__body")) onClose();
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [onClose]);

  type Item = { kind: "field"; d: FieldDef } | { kind: "value"; d: FieldDef; v: string; count: number; on: boolean };
  const ql = query.trim().toLowerCase();
  const items: Item[] = useMemo(() => {
    const valueItems = (d: FieldDef): Item[] =>
      d.values
        .filter((v) => !ql || d.show(v).toLowerCase().includes(ql) || v.toLowerCase().includes(ql))
        .map((v) => ({ kind: "value", d, v, count: facetCount(f, d.id, v), on: f[d.id].includes(v) }));
    if (fid) return valueItems(field(fid));
    if (!ql) return FIELDS.map((d) => ({ kind: "field", d }));
    return [
      ...FIELDS.filter((d) => d.label.toLowerCase().includes(ql)).map((d): Item => ({ kind: "field", d })),
      ...FIELDS.flatMap(valueItems),
    ];
  }, [f, fid, ql]);
  const idx = Math.min(active, Math.max(0, items.length - 1));

  const choose = (it: Item) => {
    if (it.kind === "field") {
      setFid(it.d.id);
      setQuery("");
      setActive(0);
    } else {
      onToggle(it.d.id, it.v);
      if (it.d.single) onClose();
    }
  };

  const onKey = (e: RKeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((idx + 1) % Math.max(1, items.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((idx - 1 + items.length) % Math.max(1, items.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[idx]) choose(items[idx]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "Backspace" && !query && fid && start === null) {
      setFid(null);
      setActive(0);
    }
  };

  return (
    <div className="dk-menu dfc-menu" ref={boxRef}>
      <div className="dfc-menu__search">
        {fid && start === null && (
          <button className="dfc-menu__crumb" onClick={() => { setFid(null); setActive(0); }}>
            {field(fid).label}
            <Icon name="chevron-right" size={11} />
          </button>
        )}
        <input
          ref={inputRef}
          className="dfc-menu__input"
          placeholder={fid ? `Filter ${field(fid).label.toLowerCase()}…` : "Filter by…"}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKey}
          role="combobox"
          aria-expanded="true"
          aria-controls="dfc-menu-list"
          aria-activedescendant={items[idx] ? `dfc-opt-${idx}` : undefined}
        />
      </div>
      <div className="dfc-menu__list" role="listbox" id="dfc-menu-list" aria-multiselectable={fid ? !field(fid).single : undefined}>
        {items.length === 0 && <div className="dfc-menu__none">No matching filters</div>}
        {items.map((it, i) => (
          <div
            key={it.kind === "field" ? it.d.id : `${it.d.id}:${it.v}`}
            id={`dfc-opt-${i}`}
            role="option"
            aria-selected={it.kind === "value" ? it.on : false}
            data-active={i === idx}
            className={`dk-menu__item dfc-opt${it.kind === "value" && it.count === 0 && !it.on ? " is-zero" : ""}`}
            onMouseMove={() => setActive(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(it)}
          >
            {it.kind === "field" ? (
              <>
                <Icon name={it.d.icon} size={14} />
                <span>{it.d.label}</span>
                <Icon name="chevron-right" size={13} className="dfc-opt__chev" />
              </>
            ) : (
              <>
                <span className={`dfc-check${it.on ? " is-on" : ""}${it.d.single ? " is-radio" : ""}`} aria-hidden>
                  {it.on && <Icon name="check" size={11} stroke={2.6} />}
                </span>
                {!fid && <span className="dfc-opt__field">{it.d.label} ›</span>}
                {it.d.id === "assignee" && <Avatar id={it.v} size={16} />}
                {it.d.id === "status" && <StatusDot status={it.v} />}
                <span className="dk-truncate">{it.d.id === "assignee" ? person(it.v).name : it.v}</span>
                <span className="dfc-opt__count">{it.count}</span>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="dfc-menu__foot">
        <span><kbd>↑↓</kbd> move</span>
        <span><kbd>↵</kbd> toggle</span>
        <span><kbd>esc</kbd> close</span>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Which filters are on? Add Label: infra and Priority: Urgent, then remove one filter.",
  height: 480,
};
