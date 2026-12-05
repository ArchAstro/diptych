import "./nav-dropdown-desktop.css";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PROJECTS, ME, person, type Status, type Priority } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── shared model ─────────────────────────────────────────── */

type SubId = "move" | "status" | "priority";
type Item =
  | { kind: "item"; id: string; label: string; icon?: string; kbd?: string; sub?: SubId; danger?: boolean }
  | { kind: "sep"; id: string };

interface TopMenu {
  id: string;
  label: string;
  items: Item[];
}

const STATUSES: Status[] = ["Backlog", "Todo", "In progress", "In review", "Done"];
const PRIORITIES: Priority[] = ["Urgent", "High", "Medium", "Low"];

const MENUS: TopMenu[] = [
  {
    id: "issue",
    label: "Issue",
    items: [
      { kind: "item", id: "move", label: "Move to", icon: "folder", sub: "move" },
      { kind: "item", id: "status", label: "Set status", icon: "check", sub: "status" },
      { kind: "item", id: "priority", label: "Set priority", icon: "alert", sub: "priority" },
      { kind: "item", id: "assign", label: "Assign to me", icon: "user", kbd: "I" },
      { kind: "sep", id: "s1" },
      { kind: "item", id: "copy", label: "Copy link", icon: "link", kbd: "⌘L" },
      { kind: "item", id: "archive", label: "Archive", icon: "archive", kbd: "⌘⌫", danger: true },
    ],
  },
  {
    id: "view",
    label: "View",
    items: [
      { kind: "item", id: "v-list", label: "List", icon: "list", kbd: "⌘1" },
      { kind: "item", id: "v-board", label: "Board", icon: "board", kbd: "⌘2" },
      { kind: "item", id: "v-time", label: "Timeline", icon: "calendar", kbd: "⌘3" },
      { kind: "sep", id: "s2" },
      { kind: "item", id: "v-sub", label: "Show sub-issues", icon: "layers" },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    items: PROJECTS.map((p) => ({ kind: "item" as const, id: `p-${p.id}`, label: p.name, icon: "folder" })),
  },
  {
    id: "help",
    label: "Help",
    items: [
      { kind: "item", id: "h-docs", label: "Documentation", icon: "file" },
      { kind: "item", id: "h-keys", label: "Keyboard shortcuts", icon: "command", kbd: "?" },
      { kind: "item", id: "h-support", label: "Contact support", icon: "message" },
    ],
  },
];

const ISSUE0 = ISSUES[0];

interface IssueState {
  status: Status;
  priority: Priority;
  project: string;
  assignee: string;
}

function subOptions(sub: SubId): { id: string; label: string }[] {
  if (sub === "move") return PROJECTS.map((p) => ({ id: p.id, label: p.name }));
  if (sub === "status") return STATUSES.map((s) => ({ id: s, label: s }));
  return PRIORITIES.map((p) => ({ id: p, label: p }));
}

function isCurrent(sub: SubId, id: string, s: IssueState) {
  return (sub === "move" && s.project === id) || (sub === "status" && s.status === id) || (sub === "priority" && s.priority === id);
}

function applySub(sub: SubId, id: string, s: IssueState): [IssueState, string] {
  if (sub === "move") {
    const p = PROJECTS.find((x) => x.id === id)!;
    return [{ ...s, project: id }, `Moved ${ISSUE0.key} to ${p.name}`];
  }
  if (sub === "status") return [{ ...s, status: id as Status }, `Status → ${id}`];
  return [{ ...s, priority: id as Priority }, `Priority → ${id}`];
}

function SubLead({ sub, id }: { sub: SubId; id: string }) {
  if (sub === "status") return <StatusDot status={id} />;
  if (sub === "move") {
    const p = PROJECTS.find((x) => x.id === id)!;
    return <span className="ndd-swatch" style={{ background: `oklch(0.62 0.15 ${p.color})` }} />;
  }
  return <Icon name="alert" size={14} />;
}

function IssueCard({ s }: { s: IssueState }) {
  const proj = PROJECTS.find((p) => p.id === s.project)!;
  return (
    <div className="ndd-page">
      <div className="ndd-crumb dk-faint dk-small">
        {proj.name} <span aria-hidden>›</span> <span className="dk-mono">{ISSUE0.key}</span>
      </div>
      <h2 className="ndd-title">{ISSUE0.title}</h2>
      <dl className="ndd-props">
        <dt>Status</dt>
        <dd>
          <StatusDot status={s.status} /> {s.status}
        </dd>
        <dt>Priority</dt>
        <dd>{s.priority}</dd>
        <dt>Project</dt>
        <dd>
          <span className="ndd-swatch" style={{ background: `oklch(0.62 0.15 ${proj.color})` }} /> {proj.name}
        </dd>
        <dt>Assignee</dt>
        <dd>
          <Avatar id={s.assignee} size={18} /> {person(s.assignee).name}
        </dd>
      </dl>
      <p className="dk-muted ndd-body">
        Customers on EUR plans see “$” on generated invoice PDFs. The template reads the workspace locale instead of the
        invoice currency.
      </p>
    </div>
  );
}

const INITIAL: IssueState = {
  status: ISSUE0.status,
  priority: ISSUE0.priority,
  project: ISSUE0.project,
  assignee: ISSUE0.assignee,
};

/* ── BAD: hover-only, zero delay, no safe zone ─────────────── */

export function Bad() {
  const [open, setOpen] = useState<string | null>(null);
  const [sub, setSub] = useState<SubId | null>(null);
  const [s, setS] = useState<IssueState>(INITIAL);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();
  const openedAt = useRef(0);
  const flashes = useRef<number[]>([]);
  const lastX = useRef(0);
  const noteT = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(noteT.current), []);

  const flag = (msg: string) => {
    setNote(msg);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 2600);
  };

  const enterTop = (id: string) => {
    setOpen(id);
    setSub(null);
    openedAt.current = performance.now();
  };
  const leaveTop = () => {
    const now = performance.now();
    if (now - openedAt.current < 350) {
      flashes.current = [...flashes.current.filter((t) => now - t < 1500), now];
      if (flashes.current.length >= 2) flag(`${flashes.current.length} menus flashed open just because the pointer passed over them`);
    }
    setOpen(null);
    setSub(null);
  };

  const enterItem = (it: Extract<Item, { kind: "item" }>, movingRight: boolean) => {
    if (sub && sub !== it.sub && movingRight) {
      flag(
        it.sub
          ? `Submenu swapped to “${it.label}”: your diagonal path crossed it`
          : `Submenu closed: your diagonal path crossed “${it.label}”`,
      );
    }
    setSub(it.sub ?? null);
  };

  const pick = (msg: string) => {
    setOpen(null);
    setSub(null);
    toast.show(msg);
  };

  return (
    <div className="ndd-root">
      <header className="ndd-bar">
        <span className="ndd-logo">
          <span className="ndd-mark" /> Relay
        </span>
        <nav className="ndd-nav">
          {MENUS.map((m) => (
            <div key={m.id} className="ndd-hoverwrap" onMouseEnter={() => enterTop(m.id)} onMouseLeave={leaveTop}>
              <span className={`ndd-trigger ndd-trigger--bad ${open === m.id ? "is-open" : ""}`}>{m.label}</span>
              {open === m.id && (
                <div
                  className="ndd-menu ndd-menu--bad"
                  onMouseMove={(e) => {
                    lastX.current = e.movementX;
                  }}
                >
                  {m.items.map((it) =>
                    it.kind === "sep" ? (
                      <div key={it.id} className="ndd-sep" />
                    ) : (
                      <div
                        key={it.id}
                        className={`ndd-item ${sub && sub === it.sub ? "is-active" : ""}`}
                        onMouseEnter={(e) => enterItem(it, e.movementX > 0 || lastX.current > 0)}
                        onClick={() => !it.sub && pick(`${it.label}`)}
                      >
                        {it.icon && <Icon name={it.icon} size={15} />}
                        <span className="dk-grow">{it.label}</span>
                        {it.sub && <Icon name="chevron-right" size={13} />}
                        {it.sub && sub === it.sub && (
                          <div className="ndd-menu ndd-sub ndd-menu--bad">
                            {subOptions(it.sub).map((o) => (
                              <div
                                key={o.id}
                                className="ndd-item"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const [n, msg] = applySub(it.sub!, o.id, s);
                                  setS(n);
                                  pick(msg);
                                }}
                              >
                                <SubLead sub={it.sub!} id={o.id} />
                                <span className="dk-grow">{o.label}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="ndd-search">
          <Icon name="search" size={14} />
          <input placeholder="Search issues" aria-label="Search issues" />
        </div>
      </header>
      <IssueCard s={s} />
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── GOOD: click to open, safe triangle, full keyboard ─────── */

type Pt = { x: number; y: number };

function sign(p1: Pt, p2: Pt, p3: Pt) {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}
function inTriangle(p: Pt, a: Pt, b: Pt, c: Pt) {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const subItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const subRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [sub, setSub] = useState<SubId | null>(null);
  const [subActive, setSubActive] = useState(-1);
  const [s, setS] = useState<IssueState>(INITIAL);
  const [showZone, setShowZone] = useState(false);
  const [tri, setTri] = useState<Pt[] | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const toast = useToast();

  const apex = useRef<Pt | null>(null);
  const hovered = useRef<string | null>(null);
  const usedZone = useRef(false);
  const idle = useRef<number | undefined>(undefined);
  const savedT = useRef<number | undefined>(undefined);

  const menu = MENUS.find((m) => m.id === open) ?? null;
  const items = (menu?.items.filter((i) => i.kind === "item") ?? []) as Extract<Item, { kind: "item" }>[];

  useEffect(
    () => () => {
      window.clearTimeout(idle.current);
      window.clearTimeout(savedT.current);
    },
    [],
  );

  // Outside click closes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      const inMenu = rootRef.current?.querySelector(".ndd-menu")?.contains(t);
      const onTrigger = Object.values(triggerRefs.current).some((b) => b?.contains(t));
      if (!inMenu && !onTrigger) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });

  const close = (focusTrigger: boolean) => {
    const was = open;
    setOpen(null);
    setSub(null);
    setActive(null);
    setSubActive(-1);
    setTri(null);
    apex.current = null;
    window.clearTimeout(idle.current);
    if (focusTrigger && was) triggerRefs.current[was]?.focus();
  };

  const openMenu = (id: string, focus: "first" | "last" | "none") => {
    setOpen(id);
    setSub(null);
    setSubActive(-1);
    usedZone.current = false;
    const m = MENUS.find((x) => x.id === id)!;
    const its = m.items.filter((i) => i.kind === "item");
    const target = focus === "first" ? its[0] : focus === "last" ? its[its.length - 1] : null;
    setActive(target?.id ?? null);
    if (target) requestAnimationFrame(() => itemRefs.current[target.id]?.focus());
  };

  const activate = (id: string | null) => {
    window.clearTimeout(idle.current);
    setTri(null);
    setActive(id);
    const it = items.find((i) => i.id === id);
    if (it?.sub) {
      if (sub !== it.sub) setSubActive(-1);
      setSub(it.sub);
    } else setSub(null);
    if (id) itemRefs.current[id]?.focus({ preventScroll: true });
  };

  const rel = (p: Pt): Pt => {
    const r = rootRef.current!.getBoundingClientRect();
    const k = rootRef.current!.offsetWidth / r.width || 1;
    return { x: (p.x - r.left) * k, y: (p.y - r.top) * k };
  };

  const onMenuMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const p = { x: e.clientX, y: e.clientY };
    const t = e.target as HTMLElement;
    if (t.closest("[data-sub]")) {
      apex.current = null;
      window.clearTimeout(idle.current);
      setTri(null);
      return;
    }
    const el = t.closest("[data-item]") as HTMLElement | null;
    const id = el?.dataset.item ?? null;
    hovered.current = id;
    const parent = items.find((i) => i.sub && i.sub === sub);
    if (sub && parent && id === parent.id) {
      apex.current = p;
      window.clearTimeout(idle.current);
      if (active !== id) setActive(id);
      return;
    }
    if (sub && apex.current && subRef.current) {
      const r = subRef.current.getBoundingClientRect();
      const a = { x: apex.current.x - 3, y: apex.current.y };
      const b = { x: r.left, y: r.top - 8 };
      const c = { x: r.left, y: r.bottom + 8 };
      if (inTriangle(p, a, b, c)) {
        // Heading toward the submenu: keep it open. If the pointer rests here, switch after a beat.
        apex.current = p;
        if (id && id !== parent?.id) usedZone.current = true;
        if (showZone) setTri([rel(p), rel(b), rel(c)]);
        window.clearTimeout(idle.current);
        idle.current = window.setTimeout(() => activate(hovered.current), 320);
        return;
      }
    }
    const hit = items.find((i) => i.id === id);
    if (id !== active || (hit?.sub && sub !== hit.sub)) activate(id);
  };

  const choose = (it: Extract<Item, { kind: "item" }>) => {
    if (it.sub) {
      setSub(it.sub);
      setActive(it.id);
      setSubActive(0);
      requestAnimationFrame(() => subItemRefs.current[0]?.focus());
      return;
    }
    close(true);
    if (it.id === "copy") toast.show("Link copied");
    else if (it.id === "assign") {
      setS((x) => ({ ...x, assignee: ME.id }));
      toast.show(`${ISSUE0.key} assigned to you`);
    } else toast.show(it.label);
  };

  const chooseSub = (id: string) => {
    if (!sub) return;
    const [n, msg] = applySub(sub, id, s);
    setS(n);
    close(true);
    toast.show(msg);
    if (!usedZone.current) return;
    usedZone.current = false;
    setSaved(msg);
    window.clearTimeout(savedT.current);
    savedT.current = window.setTimeout(() => setSaved(null), 2600);
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const i = MENUS.findIndex((m) => m.id === id);
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openMenu(id, "first");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(id, "last");
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const n = MENUS[(i + (e.key === "ArrowRight" ? 1 : MENUS.length - 1)) % MENUS.length];
      triggerRefs.current[n.id]?.focus();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close(true);
    }
  };

  const onItemKey = (e: KeyboardEvent<HTMLButtonElement>, it: Extract<Item, { kind: "item" }>) => {
    const i = items.findIndex((x) => x.id === it.id);
    const go = (n: number) => {
      const t = items[(n + items.length) % items.length];
      setActive(t.id);
      if (sub) setSub(null);
      itemRefs.current[t.id]?.focus();
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        go(i + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        go(i - 1);
        break;
      case "Home":
        e.preventDefault();
        go(0);
        break;
      case "End":
        e.preventDefault();
        go(items.length - 1);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (it.sub) choose(it);
        else {
          const mi = MENUS.findIndex((m) => m.id === open);
          openMenu(MENUS[(mi + 1) % MENUS.length].id, "first");
        }
        break;
      case "ArrowLeft": {
        e.preventDefault();
        const mi = MENUS.findIndex((m) => m.id === open);
        openMenu(MENUS[(mi + MENUS.length - 1) % MENUS.length].id, "first");
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        choose(it);
        break;
      case "Escape":
        e.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const onSubKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number, id: string, count: number) => {
    const go = (n: number) => {
      const k = (n + count) % count;
      setSubActive(k);
      subItemRefs.current[k]?.focus();
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        go(idx + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        go(idx - 1);
        break;
      case "Home":
        e.preventDefault();
        go(0);
        break;
      case "End":
        e.preventDefault();
        go(count - 1);
        break;
      case "ArrowLeft":
      case "Escape": {
        e.preventDefault();
        const parent = items.find((x) => x.sub === sub);
        setSub(null);
        setSubActive(-1);
        if (parent) itemRefs.current[parent.id]?.focus();
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        chooseSub(id);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  return (
    <div className="ndd-root" ref={rootRef}>
      <header className="ndd-bar">
        <span className="ndd-logo">
          <span className="ndd-mark" /> Relay
        </span>
        <nav className="ndd-nav" aria-label="App menu">
          {MENUS.map((m) => (
            <div key={m.id} className="ndd-anchor">
              <button
                ref={(el) => {
                  triggerRefs.current[m.id] = el;
                }}
                className={`ndd-trigger ndd-trigger--good ${open === m.id ? "is-open" : ""}`}
                aria-haspopup="menu"
                aria-expanded={open === m.id}
                aria-controls={open === m.id ? `ndd-menu-${m.id}` : undefined}
                onClick={() => (open === m.id ? close(false) : openMenu(m.id, "none"))}
                onPointerEnter={(e) => {
                  // Menubar convention: once a menu is open, hovering a sibling trigger switches to it.
                  if (e.pointerType === "mouse" && open && open !== m.id) openMenu(m.id, "none");
                }}
                onKeyDown={(e) => onTriggerKey(e, m.id)}
              >
                {m.label}
                <Icon name="chevron-down" size={12} className="ndd-caret" />
              </button>
              {open === m.id && (
                <div
                  className="ndd-menu ndd-menu--good"
                  role="menu"
                  id={`ndd-menu-${m.id}`}
                  aria-label={m.label}
                  onPointerMove={onMenuMove}
                >
                  {m.items.map((it) =>
                    it.kind === "sep" ? (
                      <div key={it.id} className="ndd-sep" role="separator" />
                    ) : (
                      <button
                        key={it.id}
                        ref={(el) => {
                          itemRefs.current[it.id] = el;
                        }}
                        data-item={it.id}
                        role="menuitem"
                        tabIndex={-1}
                        aria-haspopup={it.sub ? "menu" : undefined}
                        aria-expanded={it.sub ? sub === it.sub : undefined}
                        className={`ndd-item ${it.danger ? "ndd-item--danger" : ""}`}
                        data-active={active === it.id}
                        onClick={() => choose(it)}
                        onKeyDown={(e) => onItemKey(e, it)}
                      >
                        {it.icon && <Icon name={it.icon} size={15} className="ndd-ico" />}
                        <span className="dk-grow">{it.label}</span>
                        {it.kbd && <kbd className="ndd-kbd">{it.kbd}</kbd>}
                        {it.sub && <Icon name="chevron-right" size={13} className="ndd-chev" />}
                      </button>
                    ),
                  )}
                  {sub && (
                    <div
                      ref={subRef}
                      data-sub
                      className="ndd-menu ndd-sub ndd-menu--good"
                      role="menu"
                      aria-label={items.find((i) => i.sub === sub)?.label}
                      style={{ top: subTop(m, sub) }}
                    >
                      {subOptions(sub).map((o, idx, arr) => (
                        <button
                          key={o.id}
                          ref={(el) => {
                            subItemRefs.current[idx] = el;
                          }}
                          role="menuitemradio"
                          aria-checked={isCurrent(sub, o.id, s)}
                          tabIndex={-1}
                          className="ndd-item"
                          data-active={subActive === idx}
                          onPointerEnter={() => {
                            setSubActive(idx);
                            subItemRefs.current[idx]?.focus({ preventScroll: true });
                          }}
                          onClick={() => chooseSub(o.id)}
                          onKeyDown={(e) => onSubKey(e, idx, o.id, arr.length)}
                        >
                          <SubLead sub={sub} id={o.id} />
                          <span className="dk-grow">{o.label}</span>
                          {isCurrent(sub, o.id, s) && <Icon name="check" size={14} className="ndd-check" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="ndd-search">
          <Icon name="search" size={14} />
          <input placeholder="Search issues" aria-label="Search issues" />
          <kbd className="ndd-kbd">⌘K</kbd>
        </div>
      </header>
      <IssueCard s={s} />
      <label className="ndd-zone-toggle">
        <input type="checkbox" checked={showZone} onChange={(e) => setShowZone(e.target.checked)} /> Show safe triangle
      </label>
      {showZone && tri && (
        <svg className="ndd-tri" aria-hidden>
          <polygon points={tri.map((p) => `${p.x},${p.y}`).join(" ")} />
        </svg>
      )}
      {saved && <Note tone="good">{saved} — the submenu stayed open along your diagonal path.</Note>}
      {toast.node}
    </div>
  );
}

/** Submenu aligns its first row with its parent row. */
function subTop(m: TopMenu, sub: SubId) {
  let y = 4;
  for (const it of m.items) {
    if (it.kind === "item" && it.sub === sub) break;
    y += it.kind === "sep" ? 9 : 30;
  }
  return y - 5;
}

export const meta: DemoModule["meta"] = {
  hint: "Open Issue › Move to, then glide diagonally down to Mobile onboarding. Also sweep across the top bar toward Search.",
  height: 460,
};
