import { useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type ReactNode } from "react";
import "./nav-context-menu.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PEOPLE, type Issue, type Priority, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const MOD = IS_MAC ? "⌘" : "Ctrl+";
const SHIFT = IS_MAC ? "⇧" : "Shift+";

const STATUSES: Status[] = ["Backlog", "Todo", "In progress", "In review", "Done"];
const PRIORITIES: Priority[] = ["Urgent", "High", "Medium", "Low", "None"];
const LABELS = ["bug", "feature", "security", "copy", "mobile"];
const SEED = ISSUES.filter((i) => i.project === "atlas" || i.project === "billing" || i.key === "REL-141").slice(0, 6);

interface Row extends Issue {
  cycle?: string;
}

function Brief({ onLink }: { onLink: () => void }) {
  return (
    <div className="ctx-brief">
      <div className="dk-row dk-small dk-faint">
        <Icon name="file" size={14} /> Project brief
      </div>
      <p>
        Atlas ships with the new invoicing flow on Dec 12. Read the{" "}
        <a href="https://example.com/relay/atlas-launch-spec" onClick={(e) => { e.preventDefault(); onLink(); }}>
          launch spec
        </a>{" "}
        before picking up work, and select any text here to quote it in a comment.
      </p>
    </div>
  );
}

function RowView({ r, extra }: { r: Row; extra?: ReactNode }) {
  return (
    <>
      <StatusDot status={r.status} />
      <span className="dk-faint dk-mono ctx-key">{r.key}</span>
      <span className="dk-truncate dk-grow ctx-title">{r.title}</span>
      {r.cycle && <span className="dk-badge">{r.cycle}</span>}
      {r.priority === "Urgent" && <span className="dk-badge dk-badge--danger">Urgent</span>}
      <Avatar id={r.assignee} size={20} />
      {extra}
    </>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

interface BadNode {
  label: string;
  disabled?: boolean;
  children?: BadNode[];
  act?: string;
  sep?: boolean;
}
const leaf = (label: string, act?: string, disabled?: boolean): BadNode => ({ label, act, disabled });
const BAD_MENU: BadNode[] = [
  leaf("Open"),
  leaf("Open in new window", undefined, true),
  leaf("Open in desktop app", undefined, true),
  leaf("Pin to sidebar"),
  { label: "-", sep: true },
  {
    label: "Set",
    children: [
      { label: "Status", children: STATUSES.map((s) => leaf(s, `status:${s}`)) },
      { label: "Priority", children: PRIORITIES.map((s) => leaf(s, `prio:${s}`)) },
      { label: "Estimate", children: ["1", "2", "3", "5", "8"].map((s) => leaf(s)) },
    ],
  },
  {
    label: "Move to",
    children: [
      { label: "Cycle", children: ["Cycle 12", "Cycle 13", "Cycle 14"].map((c) => leaf(c, `cycle:${c}`)) },
      { label: "Project", children: ["Atlas launch", "Billing v2", "Mobile onboarding"].map((c) => leaf(c)) },
      { label: "Team", children: [leaf("Platform"), leaf("Design", undefined, true)] },
    ],
  },
  { label: "Assign", children: PEOPLE.map((p) => leaf(p.name)) },
  { label: "Labels", children: LABELS.map((l) => leaf(l)) },
  { label: "-", sep: true },
  leaf("Duplicate", "dup"),
  leaf("Duplicate with sub-issues", undefined, true),
  leaf("Convert to project", undefined, true),
  leaf("Merge into…", undefined, true),
  leaf("Add to favorites"),
  leaf("Subscribe"),
  leaf("Unsubscribe", undefined, true),
  { label: "-", sep: true },
  { label: "Copy", children: [leaf("ID"), leaf("Title"), { label: "Link", children: [leaf("Markdown"), leaf("Plain"), leaf("Slack")] }] },
  leaf("Export", undefined, true),
  leaf("Print"),
  leaf("Share…"),
  leaf("Archive"),
  leaf("Move to trash"),
  leaf("Delete permanently"),
];

function BadMenu({ items, x, y, onPick, depth = 0 }: { items: BadNode[]; x: number; y: number; onPick: (n: BadNode) => void; depth?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="ctx-bmenu" style={{ left: x, top: y, zIndex: 30 + depth }}>
      {items.map((n, i) =>
        n.sep ? (
          <div key={i} className="ctx-bmenu__sep" />
        ) : (
          <div
            key={i}
            className={`ctx-bmenu__item${n.disabled ? " is-off" : ""}${open === i ? " is-open" : ""}`}
            onMouseEnter={() => setOpen(n.children ? i : null)}
            onMouseLeave={() => setOpen(null)}
            onClick={(e) => {
              e.stopPropagation();
              if (!n.disabled && !n.children) onPick(n);
            }}
          >
            <span>{n.label}</span>
            {n.children && <span className="ctx-bmenu__arrow">▸</span>}
            {n.children && open === i && <BadMenu items={n.children} x={176} y={-3} onPick={onPick} depth={depth + 1} />}
          </div>
        ),
      )}
    </div>
  );
}

export function Bad() {
  const [rows, setRows] = useState<Row[]>(SEED);
  const [menu, setMenu] = useState<{ x: number; y: number; rowKey: string | null } | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".ctx-bmenu")) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const onContext = (e: RMouseEvent) => {
    e.preventDefault();
    const root = rootRef.current!.getBoundingClientRect();
    const t = e.target as HTMLElement;
    const sel = window.getSelection()?.toString().trim();
    if (t.closest("a")) setNote("That was a link. “Open in new tab” and “Copy link address” are gone.");
    else if (sel) setNote("You selected text to copy. The browser's Copy is gone.");
    else setNote("Duplicate and Move to ▸ Cycle exist only in this menu. Greyed items never say why.");
    const rowEl = t.closest<HTMLElement>("[data-key]");
    setMenu({ x: Math.min(e.clientX - root.left, root.width - 190), y: e.clientY - root.top, rowKey: rowEl?.dataset.key ?? null });
  };

  const pick = (n: BadNode) => {
    const key = menu?.rowKey;
    setMenu(null);
    if (!key) {
      toast.show(`“${n.label}”: no issue selected`);
      return;
    }
    const a = n.act ?? "";
    if (a === "dup") {
      setRows((rs) => {
        const i = rs.findIndex((r) => r.key === key);
        const src = rs[i];
        return [...rs.slice(0, i + 1), { ...src, key: `REL-${150 + rs.length}`, title: `${src.title} (copy)` }, ...rs.slice(i + 1)];
      });
    } else if (a.startsWith("cycle:")) setRows((rs) => rs.map((r) => (r.key === key ? { ...r, cycle: a.slice(6) } : r)));
    else if (a.startsWith("status:")) setRows((rs) => rs.map((r) => (r.key === key ? { ...r, status: a.slice(7) as Status } : r)));
    else if (a.startsWith("prio:")) setRows((rs) => rs.map((r) => (r.key === key ? { ...r, priority: a.slice(5) as Priority } : r)));
    else toast.show(`${n.label}: ${key}`);
  };

  return (
    <div className="ctx-root" ref={rootRef} onContextMenu={onContext}>
      <div className="ctx-head">
        <strong>Atlas launch</strong>
        <span className="dk-faint">/ Issues</span>
      </div>
      <Brief onLink={() => toast.show("Opening launch spec…")} />
      <div className="ctx-list">
        {rows.map((r) => (
          <div key={r.key} data-key={r.key} className={`ctx-row${menu?.rowKey === r.key ? " is-ctx" : ""}`}>
            <RowView r={r} />
          </div>
        ))}
      </div>
      {menu && <BadMenu items={BAD_MENU} x={menu.x} y={menu.y} onPick={pick} />}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

type Sub = "status" | "priority" | "labels";
interface GMenu {
  key: string;
  x: number;
  y: number;
  sub: Sub | null;
  focusSub: boolean;
  returnTo: HTMLElement | null;
}
const GW = 232;
const GH = 284;
const SUBW = 176;

function Keys({ k }: { k: string }) {
  return <span className="dk-menu__kbd ctx-kbd">{k}</span>;
}

export function Good() {
  const [rows, setRows] = useState<Row[]>(SEED);
  const [menu, setMenu] = useState<GMenu | null>(null);
  const [assignFor, setAssignFor] = useState<string | null>(null);
  const [delFor, setDelFor] = useState<string | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const hoverT = useRef<number | undefined>(undefined);
  const toast = useToast();

  useEffect(() => () => window.clearTimeout(hoverT.current), []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".ctx-gmenu")) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  // focus management: first item on open, first sub item when entering a submenu by keyboard
  const menuKey = menu ? `${menu.key}:${menu.x}:${menu.y}` : "";
  useEffect(() => {
    if (menuKey) menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
  }, [menuKey]);
  useEffect(() => {
    if (menu?.focusSub) subRef.current?.querySelector<HTMLElement>("[role=menuitemradio],[role=menuitemcheckbox]")?.focus({ preventScroll: true });
  }, [menu?.sub, menu?.focusSub]);

  const openAt = (key: string, cx: number, cy: number, returnTo: HTMLElement | null, sub: Sub | null = null) => {
    const root = rootRef.current!.getBoundingClientRect();
    const x = Math.max(6, Math.min(cx - root.left, root.width - GW - 6));
    const y = Math.max(6, Math.min(cy - root.top, root.height - GH - 6));
    setMenu({ key, x, y, sub, focusSub: !!sub, returnTo });
  };
  const close = (restore = true) => {
    if (restore) menu?.returnTo?.focus({ preventScroll: true });
    setMenu(null);
  };
  const update = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const run = (key: string, action: string) => {
    const r = rows.find((x) => x.key === key)!;
    if (action === "assign") setAssignFor(key);
    else if (action === "link") toast.show(<>Copied <span className="dk-mono">relay.app/halcyon/issue/{key}</span></>);
    else if (action === "branch") toast.show(<>Copied <span className="dk-mono">mina/{key.toLowerCase()}-{r.title.toLowerCase().split(" ").slice(0, 3).join("-")}</span></>);
    else if (action === "archive") {
      const at = rows.findIndex((x) => x.key === key);
      setRows((rs) => rs.filter((x) => x.key !== key));
      toast.show(
        <>
          {key} archived
          <button onClick={() => { setRows((rs) => [...rs.slice(0, at), r, ...rs.slice(at)]); toast.hide(); }}>Undo</button>
        </>,
      );
    } else if (action === "delete") setDelFor(key);
  };

  const onRowContext = (e: RMouseEvent<HTMLDivElement>, key: string) => {
    const t = e.target as HTMLElement;
    const sel = window.getSelection();
    if (t.closest("a") || (sel && !sel.isCollapsed && sel.toString().trim())) {
      setNote("Selected text or a link → the browser's own menu, untouched.");
      return; // native menu
    }
    e.preventDefault();
    setNote(null);
    openAt(key, e.clientX, e.clientY, e.currentTarget);
  };

  const onRowKey = (e: RKeyboardEvent<HTMLDivElement>, key: string) => {
    if (e.target !== e.currentTarget) return;
    const el = e.currentTarget;
    const at = () => {
      const b = el.getBoundingClientRect();
      return [b.left + 40, b.bottom] as const;
    };
    const k = e.key.toLowerCase();
    if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
      e.preventDefault();
      openAt(key, ...at(), el);
    } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && k === "c") {
      e.preventDefault();
      run(key, "link");
    } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === "." || e.key === ">")) {
      e.preventDefault();
      run(key, "branch");
    } else if ((e.metaKey || e.ctrlKey) && e.key === "Backspace") {
      e.preventDefault();
      run(key, "delete");
    } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      const sub = ({ s: "status", p: "priority", l: "labels" } as const)[k as "s" | "p" | "l"];
      if (sub) {
        e.preventDefault();
        openAt(key, ...at(), el, sub);
      } else if (k === "a") {
        e.preventDefault();
        run(key, "assign");
      }
    }
  };

  const menuRow = menu ? rows.find((r) => r.key === menu.key) : undefined;

  const hoverItem = (sub: Sub | null) => {
    window.clearTimeout(hoverT.current);
    if (!menu || menu.sub === sub) return;
    // short intent delay so a diagonal path toward an open submenu doesn't flip it
    hoverT.current = window.setTimeout(() => setMenu((m) => (m ? { ...m, sub, focusSub: false } : m)), menu.sub ? 160 : 60);
  };

  const onMenuKey = (e: RKeyboardEvent) => {
    const scope = (e.target as HTMLElement).closest<HTMLElement>("[role=menu]")!;
    const items = Array.from(scope.querySelectorAll<HTMLElement>(":scope > [role^=menuitem], :scope > .ctx-grp > [role^=menuitem]"));
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => items[(n + items.length) % items.length]?.focus();
    const inSub = scope === subRef.current;
    if (e.key === "ArrowDown") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); go(i - 1); }
    else if (e.key === "ArrowRight" && !inSub) {
      const s = (document.activeElement as HTMLElement).dataset.sub as Sub | undefined;
      if (s) { e.preventDefault(); setMenu((m) => (m ? { ...m, sub: s, focusSub: true } : m)); }
    } else if ((e.key === "ArrowLeft" || e.key === "Escape") && inSub) {
      e.preventDefault();
      e.stopPropagation();
      const s = menu?.sub;
      setMenu((m) => (m ? { ...m, sub: null, focusSub: false } : m));
      menuRef.current?.querySelector<HTMLElement>(`[data-sub="${s}"]`)?.focus();
    } else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); close(); }
  };

  const subLeft = menu ? (menu.x + GW + SUBW + 4 > (rootRef.current?.clientWidth ?? 9999) ? -SUBW - 2 : GW - 2) : 0;
  const subTop = { status: 0, priority: 30, labels: 60 };

  const subItem = ({ sub, icon, label, k }: { sub: Sub; icon: string; label: string; k: string }) => (
    <button
      key={sub}
      role="menuitem"
      tabIndex={-1}
      aria-haspopup="menu"
      aria-expanded={menu?.sub === sub}
      data-sub={sub}
      className="dk-menu__item"
      data-active={menu?.sub === sub}
      onMouseEnter={() => hoverItem(sub)}
      onClick={() => setMenu((m) => (m ? { ...m, sub, focusSub: true } : m))}
    >
      <Icon name={icon} size={15} /> {label}
      <Keys k={k} />
      <Icon name="chevron-right" size={13} className="dk-faint" />
    </button>
  );
  const item = ({ icon, label, k, action, danger }: { icon: string; label: string; k?: string; action: string; danger?: boolean }) => (
    <button
      key={action}
      role="menuitem"
      tabIndex={-1}
      className={`dk-menu__item${danger ? " dk-menu__item--danger" : ""}`}
      onMouseEnter={() => hoverItem(null)}
      onClick={() => {
        const key = menu!.key;
        close();
        run(key, action);
      }}
    >
      <Icon name={icon} size={15} /> {label}
      {k && <Keys k={k} />}
    </button>
  );

  return (
    <div className="ctx-root ctx-good" ref={rootRef}>
      <div className="ctx-head">
        <strong>Atlas launch</strong>
        <span className="dk-faint">/ Issues</span>
      </div>
      <Brief onLink={() => toast.show("Opening launch spec…")} />
      <div className="ctx-list" role="list">
        {rows.map((r) => (
          <div
            key={r.key}
            role="listitem"
            tabIndex={0}
            aria-label={`${r.key} ${r.title}`}
            className={`ctx-row${menu?.key === r.key ? " is-ctx" : ""}`}
            onContextMenu={(e) => onRowContext(e, r.key)}
            onKeyDown={(e) => onRowKey(e, r.key)}
          >
            <RowView
              r={r}
              extra={
                <button
                  className="dk-btn dk-btn--ghost dk-btn--icon ctx-more"
                  aria-label={`Actions for ${r.key}`}
                  aria-haspopup="menu"
                  onMouseDown={(e) => menu?.key === r.key && e.stopPropagation()}
                  onClick={(e) => {
                    if (menu?.key === r.key) return close(false);
                    const b = e.currentTarget.getBoundingClientRect();
                    openAt(r.key, b.right - GW, b.bottom + 4, e.currentTarget);
                  }}
                >
                  <Icon name="more-h" size={16} stroke={2.2} />
                </button>
              }
            />
          </div>
        ))}
        {rows.length === 0 && <div className="dk-pad dk-muted">All issues archived.</div>}
      </div>

      {menu && menuRow && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`${menuRow.key} actions`}
          className="dk-menu ctx-gmenu"
          style={{ left: menu.x, top: menu.y, width: GW }}
          onKeyDown={onMenuKey}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="ctx-grp">
            {subItem({ sub: "status", icon: "check", label: "Status", k: "S" })}
            {subItem({ sub: "priority", icon: "alert", label: "Priority", k: "P" })}
            {subItem({ sub: "labels", icon: "hash", label: "Labels", k: "L" })}
            {item({ icon: "user", label: "Assign…", k: "A", action: "assign" })}
          </div>
          <div className="dk-menu__sep" role="separator" />
          <div className="ctx-grp">
            {item({ icon: "link", label: "Copy link", k: `${MOD}${SHIFT}C`, action: "link" })}
            {item({ icon: "copy", label: "Copy branch name", k: `${MOD}${SHIFT}.`, action: "branch" })}
          </div>
          <div className="dk-menu__sep" role="separator" />
          <div className="ctx-grp">
            {item({ icon: "archive", label: "Archive", action: "archive" })}
            {item({ icon: "trash", label: "Delete…", k: `${MOD}⌫`, action: "delete", danger: true })}
          </div>

          {menu.sub && (
            <div
              ref={subRef}
              role="menu"
              aria-label={menu.sub}
              className="dk-menu ctx-gmenu ctx-sub"
              style={{ left: subLeft, top: subTop[menu.sub], width: SUBW, minWidth: SUBW }}
              onMouseEnter={() => window.clearTimeout(hoverT.current)}
            >
              {menu.sub === "status" &&
                STATUSES.map((s) => (
                  <button key={s} role="menuitemradio" aria-checked={menuRow.status === s} tabIndex={-1} className="dk-menu__item" onClick={() => { update(menuRow.key, { status: s }); close(); }}>
                    <StatusDot status={s} /> {s}
                    {menuRow.status === s && <Icon name="check" size={14} className="ctx-check" />}
                  </button>
                ))}
              {menu.sub === "priority" &&
                PRIORITIES.map((p) => (
                  <button key={p} role="menuitemradio" aria-checked={menuRow.priority === p} tabIndex={-1} className="dk-menu__item" onClick={() => { update(menuRow.key, { priority: p }); close(); }}>
                    {p}
                    {menuRow.priority === p && <Icon name="check" size={14} className="ctx-check" />}
                  </button>
                ))}
              {menu.sub === "labels" &&
                LABELS.map((l) => {
                  const on = menuRow.labels.includes(l);
                  return (
                    <button
                      key={l}
                      role="menuitemcheckbox"
                      aria-checked={on}
                      tabIndex={-1}
                      className="dk-menu__item"
                      onClick={() => update(menuRow.key, { labels: on ? menuRow.labels.filter((x) => x !== l) : [...menuRow.labels, l] })}
                    >
                      <span className={`ctx-box${on ? " is-on" : ""}`}>{on && <Icon name="check" size={11} stroke={2.4} />}</span>
                      {l}
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {assignFor && (
        <div className="dk-backdrop" onMouseDown={() => setAssignFor(null)}>
          <div className="dk-dialog ctx-assign" role="dialog" aria-label={`Assign ${assignFor}`} onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && setAssignFor(null)}>
            <h3>Assign {assignFor}</h3>
            <div className="ctx-people">
              {PEOPLE.map((p, i) => (
                <button key={p.id} className="dk-menu__item" autoFocus={i === 0} onClick={() => { update(assignFor, { assignee: p.id }); toast.show(`${assignFor} assigned to ${p.name}`); setAssignFor(null); }}>
                  <Avatar p={p} size={20} /> {p.name}
                  <span className="dk-menu__kbd">{p.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {delFor && (
        <div className="dk-backdrop" onMouseDown={() => setDelFor(null)}>
          <div className="dk-dialog" role="alertdialog" aria-label="Delete issue" onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && setDelFor(null)}>
            <h3>Delete {delFor}?</h3>
            <p className="dk-muted">This removes the issue and its comments for everyone. Archive instead if you might need it later.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" autoFocus onClick={() => setDelFor(null)}>Cancel</button>
              <button className="dk-btn dk-btn--danger" onClick={() => { setRows((rs) => rs.filter((r) => r.key !== delFor)); toast.show(`${delFor} deleted`); setDelFor(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Right-click an issue row, then right-click the “launch spec” link and some selected text.",
  height: 480,
};
