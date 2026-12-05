import "./foundations-hicks-choice-list.css";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { secs } from "./fnd-shared";

type Group = "Featured" | "Planning" | "Data" | "Automation";
interface Kind { name: string; icon: string; hue: number; group: Group; desc: string }

const KINDS: Kind[] = [
  { name: "Doc", icon: "file", hue: 263, group: "Featured", desc: "Write and share" },
  { name: "Task", icon: "check", hue: 155, group: "Featured", desc: "Track one piece of work" },
  { name: "Board", icon: "board", hue: 27, group: "Featured", desc: "Kanban columns" },
  { name: "Form", icon: "edit", hue: 330, group: "Featured", desc: "Collect responses" },
  { name: "Project", icon: "folder", hue: 263, group: "Planning", desc: "Group tasks toward a goal" },
  { name: "Sprint", icon: "refresh", hue: 200, group: "Planning", desc: "Time-boxed cycle" },
  { name: "Epic", icon: "layers", hue: 290, group: "Planning", desc: "Large body of work" },
  { name: "Milestone", icon: "pin", hue: 60, group: "Planning", desc: "Key date" },
  { name: "Roadmap", icon: "arrow-right", hue: 230, group: "Planning", desc: "Plan by quarter" },
  { name: "Timeline", icon: "clock", hue: 180, group: "Planning", desc: "Gantt view" },
  { name: "Goal", icon: "star", hue: 75, group: "Planning", desc: "Measurable outcome" },
  { name: "Calendar", icon: "calendar", hue: 20, group: "Planning", desc: "Schedule view" },
  { name: "Wiki", icon: "globe", hue: 140, group: "Planning", desc: "Team knowledge" },
  { name: "Table", icon: "grid", hue: 155, group: "Data", desc: "Spreadsheet-style data" },
  { name: "Dashboard", icon: "layers", hue: 250, group: "Data", desc: "Charts at a glance" },
  { name: "Report", icon: "file", hue: 210, group: "Data", desc: "Scheduled summary" },
  { name: "Poll", icon: "list", hue: 300, group: "Data", desc: "Quick team vote" },
  { name: "Survey", icon: "message", hue: 340, group: "Data", desc: "Multi-question form" },
  { name: "Automation", icon: "sparkle", hue: 45, group: "Automation", desc: "When X, do Y" },
  { name: "Rule", icon: "filter", hue: 100, group: "Automation", desc: "Auto-triage" },
  { name: "Webhook", icon: "link", hue: 190, group: "Automation", desc: "Send events out" },
  { name: "Integration", icon: "external", hue: 0, group: "Automation", desc: "Connect an app" },
];
const ALPHA = [...KINDS].sort((a, b) => a.name.localeCompare(b.name));
const kind = (n: string) => KINDS.find((k) => k.name === n)!;
const tint = (h: number) => `oklch(0.62 0.15 ${h})`;

interface Made { id: number; kind: string }
const SEED: Made[] = [
  { id: 1, kind: "Doc" },
  { id: 2, kind: "Task" },
  { id: 3, kind: "Sprint" },
];

function useOutside(open: boolean, ref: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open, ref, close]);
}

function Page({ made, children, note, toast }: { made: Made[]; children: ReactNode; note: ReactNode; toast: ReactNode }) {
  return (
    <>
      <div className="hk-head">
        {children}
        <h3>Halcyon Labs · Everything</h3>
      </div>
      <div className="hk-body">
        {[...made].reverse().map((m, i) => (
          <div key={m.id} className={`hk-item ${i === 0 && m.id > 3 ? "hk-item--new" : ""}`}>
            <span className="hk-row__ic" style={{ background: tint(kind(m.kind).hue) }}>
              <Icon name={kind(m.kind).icon} size={12} stroke={2} />
            </span>
            <b>Untitled {m.kind.toLowerCase()}</b>
            <span className="hk-item__type">{m.id > 3 ? "just now" : "yesterday"}</span>
          </div>
        ))}
      </div>
      {note}
      {toast}
    </>
  );
}

export function Bad() {
  const [open, setOpen] = useState(false);
  const [made, setMade] = useState<Made[]>(SEED);
  const [took, setTook] = useState<{ ms: number; kind: string } | null>(null);
  const t0 = useRef(0);
  const anchor = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const close = useMemo(() => () => setOpen(false), []);
  useOutside(open, anchor, close);

  const pick = (k: string) => {
    setOpen(false);
    setMade((m) => [...m, { id: Date.now(), kind: k }]);
    setTook({ ms: performance.now() - t0.current, kind: k });
    toast.show(<span>{k} created</span>);
  };

  return (
    <div className="hk-root" tabIndex={-1} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <Page
        made={made}
        toast={toast.node}
        note={took && <Note tone="bad">{secs(took.ms)} to pick “{took.kind}” from 22 equally weighted, alphabetical options.</Note>}
      >
        <div className="hk-anchor" ref={anchor}>
          <button
            className="dk-btn dk-btn--primary"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => {
              t0.current = performance.now();
              setTook(null);
              setOpen((o) => !o);
            }}
          >
            + New
          </button>
          {open && (
            <div className="dk-menu hk-flat" role="menu">
              {ALPHA.map((k) => (
                <button key={k.name} role="menuitem" className="dk-menu__item" onClick={() => pick(k.name)}>
                  {k.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </Page>
    </div>
  );
}

function highlight(name: string, q: string) {
  if (!q) return name;
  const i = name.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return name;
  return (
    <>
      {name.slice(0, i)}
      <mark>{name.slice(i, i + q.length)}</mark>
      {name.slice(i + q.length)}
    </>
  );
}

export function Good() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const [made, setMade] = useState<Made[]>(SEED);
  const [recent, setRecent] = useState<string[]>(["Sprint"]);
  const [took, setTook] = useState<{ ms: number; kind: string } | null>(null);
  const t0 = useRef(0);
  const anchor = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const close = useMemo(() => () => setOpen(false), []);
  useOutside(open, anchor, close);

  const featured = KINDS.filter((k) => k.group === "Featured");
  const groups: Group[] = ["Planning", "Data", "Automation"];
  const recentKinds = recent.filter((r) => !featured.some((f) => f.name === r)).slice(0, 3);
  const results = q.trim() ? KINDS.filter((k) => k.name.toLowerCase().includes(q.trim().toLowerCase()) || k.desc.toLowerCase().includes(q.trim().toLowerCase())) : null;

  // Flat order for arrow-key navigation, matching visual order.
  const order: string[] = results
    ? results.map((k) => k.name)
    : [...featured.map((k) => k.name), ...recentKinds, ...groups.flatMap((g) => KINDS.filter((k) => k.group === g).map((k) => k.name))];
  const activeName = order[Math.min(cursor, order.length - 1)];

  useEffect(() => {
    // Keep the active option visible without scrolling the host page.
    const sc = scroller.current;
    const el = sc?.querySelector<HTMLElement>('[data-active="true"]');
    if (!sc || !el) return;
    const r = el.getBoundingClientRect();
    const b = sc.getBoundingClientRect();
    if (r.top < b.top) sc.scrollTop -= b.top - r.top + 4;
    else if (r.bottom > b.bottom) sc.scrollTop += r.bottom - b.bottom + 4;
  }, [cursor, q]);

  const pick = (k: string) => {
    setOpen(false);
    setMade((m) => [...m, { id: Date.now(), kind: k }]);
    setRecent((r) => [k, ...r.filter((x) => x !== k)]);
    setTook({ ms: performance.now() - t0.current, kind: k });
    toast.show(
      <span>
        <b>Untitled {k.toLowerCase()}</b> created
      </span>,
    );
    btn.current?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { setOpen(false); btn.current?.focus(); e.preventDefault(); }
    else if (e.key === "ArrowDown") { setCursor((c) => Math.min(c + 1, order.length - 1)); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setCursor((c) => Math.max(c - 1, 0)); e.preventDefault(); }
    else if (e.key === "Enter" && activeName) { pick(activeName); e.preventDefault(); }
  };

  const row = (k: Kind) => (
    <button
      key={k.name}
      role="menuitem"
      className="dk-menu__item hk-row"
      data-active={activeName === k.name}
      onMouseMove={() => setCursor(order.indexOf(k.name))}
      onClick={() => pick(k.name)}
    >
      <span className="hk-row__ic" style={{ background: tint(k.hue) }}>
        <Icon name={k.icon} size={12} stroke={2} />
      </span>
      {highlight(k.name, q.trim())}
      <span className="hk-row__desc">{k.desc}</span>
    </button>
  );

  return (
    <div className="hk-root" tabIndex={-1}>
      <Page
        made={made}
        toast={toast.node}
        note={took && <Note tone="good">{secs(took.ms)} to pick “{took.kind}”. Common types first, the rest grouped, or just type.</Note>}
      >
        <div className="hk-anchor" ref={anchor}>
          <button
            ref={btn}
            className="dk-btn dk-btn--primary"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => {
              t0.current = performance.now();
              setTook(null);
              setQ("");
              setCursor(0);
              setOpen((o) => !o);
            }}
          >
            <Icon name="plus" size={14} stroke={2} /> New
          </button>
          {open && (
            <div className="dk-menu hk-menu" role="menu" aria-label="Create new" onKeyDown={onKey}>
              <div className="hk-search">
                <Icon name="search" size={15} />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setCursor(0); }}
                  placeholder="Create…  type to filter"
                  aria-label="Filter types"
                  role="combobox"
                  aria-expanded
                />
                <span className="hk-kbd">esc</span>
              </div>
              <div className="hk-scroll" ref={scroller}>
                {results ? (
                  results.length ? results.map(row) : <div className="hk-empty">No type matches “{q}”</div>
                ) : (
                  <>
                    <div className="hk-tiles">
                      {featured.map((k) => (
                        <button
                          key={k.name}
                          role="menuitem"
                          className="hk-tile"
                          data-active={activeName === k.name}
                          onMouseMove={() => setCursor(order.indexOf(k.name))}
                          onClick={() => pick(k.name)}
                        >
                          <span className="hk-tile__ic" style={{ background: tint(k.hue) }}>
                            <Icon name={k.icon} size={15} stroke={2} />
                          </span>
                          {k.name}
                        </button>
                      ))}
                    </div>
                    {recentKinds.length > 0 && (
                      <>
                        <div className="hk-sec"><Icon name="clock" size={12} /> Recently created</div>
                        <div className="hk-recent">
                          {recentKinds.map((n) => {
                            const k = kind(n);
                            return (
                              <button
                                key={n}
                                role="menuitem"
                                className="dk-menu__item"
                                data-active={activeName === n}
                                onMouseMove={() => setCursor(order.indexOf(n))}
                                onClick={() => pick(n)}
                              >
                                <span className="hk-row__ic" style={{ background: tint(k.hue), width: 16, height: 16 }}>
                                  <Icon name={k.icon} size={10} stroke={2.2} />
                                </span>
                                {n}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                    {groups.map((g) => (
                      <div key={g} role="group" aria-label={g}>
                        <div className="hk-sec">{g}</div>
                        {KINDS.filter((k) => k.group === g).map(row)}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </Page>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  height: 480,
  hint: "Open “New” and create a Task, then a Webhook. Compare the timers.",
};
