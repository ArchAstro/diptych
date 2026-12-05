import { useMemo, useRef, useState, type FocusEvent, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import "./nav-command-palette.css";
import { Icon } from "../kit/Icon";
import { AppShell, Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PEOPLE, PROJECTS, person } from "../kit/data";
import type { DemoModule } from "../registry";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
const MOD = IS_MAC ? "⌘" : "Ctrl";

/* ── shared app scaffolding ─────────────────────────────── */

const PAGES = ["Inbox", "My issues", "Projects", "Members", "Settings"] as const;
const PAGE_ICON: Record<string, string> = { Inbox: "inbox", "My issues": "user", Projects: "layers", Members: "users", Settings: "settings" };

function isModK(e: RKeyboardEvent) {
  return (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
}

function PageBody({ page }: { page: string }) {
  if (page.startsWith("issue:")) {
    const iss = ISSUES.find((i) => i.key === page.slice(6))!;
    return (
      <div className="dk-pad dk-col">
        <span className="dk-faint dk-mono">{iss.key}</span>
        <h3 style={{ fontSize: 17 }}>{iss.title}</h3>
        <div className="dk-row dk-small dk-muted">
          <StatusDot status={iss.status} /> {iss.status} · <Avatar id={iss.assignee} size={18} /> {person(iss.assignee).name}
        </div>
      </div>
    );
  }
  if (page === "Settings") {
    return (
      <div className="dk-pad dk-col">
        <h3>Settings</h3>
        <p className="dk-muted">Profile, preferences, notifications and workspace options for Halcyon Labs.</p>
        <div className="dk-card dk-pad dk-col" style={{ gap: 10 }}>
          <div className="dk-row"><Icon name="user" /> Profile</div>
          <div className="dk-row"><Icon name="bell" /> Notifications</div>
          <div className="dk-row"><Icon name="shield" /> Security &amp; SSO</div>
        </div>
      </div>
    );
  }
  if (page === "Projects") {
    return (
      <div className="dk-pad dk-col">
        {PROJECTS.map((p) => (
          <div key={p.id} className="dk-card cp-proj">
            <span className="cp-dot" style={{ background: `oklch(0.65 0.15 ${p.color})` }} />
            {p.name}
          </div>
        ))}
      </div>
    );
  }
  if (page === "Members") {
    return (
      <div className="dk-pad dk-col">
        {PEOPLE.map((p) => (
          <div key={p.id} className="dk-row">
            <Avatar p={p} /> <span className="dk-grow">{p.name}</span> <span className="dk-badge">{p.role}</span>
          </div>
        ))}
      </div>
    );
  }
  const list = page === "My issues" ? ISSUES.filter((i) => i.assignee === "mina") : ISSUES;
  return (
    <div className="cp-list">
      {list.map((i) => (
        <div key={i.key} className="cp-row">
          <StatusDot status={i.status} />
          <span className="dk-faint dk-mono cp-key">{i.key}</span>
          <span className="dk-truncate dk-grow">{i.title}</span>
          <Avatar id={i.assignee} size={20} />
        </div>
      ))}
    </div>
  );
}

function Sidebar({ page, setPage }: { page: string; setPage: (p: string) => void }) {
  return (
    <>
      <div className="cp-ws">
        <span className="cp-ws__logo">H</span> Halcyon Labs
      </div>
      {PAGES.map((p) => (
        <button key={p} className="dk-navitem" aria-current={page === p ? "page" : undefined} onClick={() => setPage(p)}>
          <Icon name={PAGE_ICON[p]} size={16} /> {p}
        </button>
      ))}
    </>
  );
}

function FocusChip({ focused, onClick }: { focused: boolean; onClick: () => void }) {
  return (
    <button className={`cp-chip${focused ? " is-on" : ""}`} onClick={onClick} tabIndex={-1}>
      {focused ? (
        <>
          Now press <kbd>{MOD}</kbd>
          <kbd>K</kbd>
        </>
      ) : (
        <>
          Click here, then press <kbd>{MOD}</kbd>
          <kbd>K</kbd>
        </>
      )}
    </button>
  );
}

function useDemoFocus() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const bind = {
    ref: rootRef,
    tabIndex: -1,
    onFocus: () => setFocused(true),
    onBlur: (e: FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
    },
  };
  return { rootRef, focused, bind };
}

/* ── BAD ────────────────────────────────────────────────── */

const SCOPES = ["Atlas launch", "Billing v2", "Mobile onboarding", "Infra hardening"];
const KINDS = ["notification settings", "label settings", "cycle settings", "member settings", "integration settings"];
const NOISE = SCOPES.flatMap((s) => KINDS.map((k) => `${s} ${k}`));
const EXTRA = [
  "Reset view settings",
  "Copy settings from template",
  "Import settings",
  "Settings changelog",
  "GitHub integration settings",
  "Slack integration settings",
  "Email digest settings",
  "Export settings JSON",
  "Display settings (legacy)",
  "SLA settings",
  "Triage settings",
  "Settings audit log",
  "Default settings for new projects",
  "API settings",
  "Webhook settings",
  "SAML settings",
  "Theme settings",
  "Keyboard settings",
];
interface BadItem {
  label: string;
  go?: string;
}
const BAD_ITEMS: BadItem[] = [
  ...NOISE.map((label) => ({ label })),
  ...EXTRA.slice(0, 2).map((label) => ({ label })),
  { label: "Settings", go: "Settings" },
  ...EXTRA.slice(2).map((label) => ({ label })),
  { label: "Inbox", go: "Inbox" },
  { label: "My issues", go: "My issues" },
  { label: "Projects", go: "Projects" },
  { label: "Members", go: "Members" },
  ...ISSUES.map((i) => ({ label: `${i.key} ${i.title}`, go: `issue:${i.key}` })),
];

function BadPalette({ onClose, onPick }: { onClose: () => void; onPick: (it: BadItem) => void }) {
  const [q, setQ] = useState("");
  const [note, setNote] = useState<ReactNode>(null);
  const needle = q.trim().toLowerCase();
  const results = needle ? BAD_ITEMS.filter((i) => i.label.toLowerCase().includes(needle)) : [];
  return (
    <div className="cp-bad-layer" onMouseDown={onClose}>
      <div className="cp-bad" onMouseDown={(e) => e.stopPropagation()}>
        <input
          className="cp-bad__input"
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setNote(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") setNote("Enter does nothing. You have to find the row and click it.");
            if (e.key === "Escape") {
              e.stopPropagation();
              setNote("Esc ignored. The only way out is clicking outside.");
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setNote("Arrow keys don't move through results.");
            }
          }}
        />
        {needle && (
          <div className="cp-bad__list">
            {results.length === 0 ? (
              <div className="cp-bad__empty">No results</div>
            ) : (
              results.map((r) => (
                <button key={r.label} className="cp-bad__item" onClick={() => onPick(r)}>
                  {r.label}
                </button>
              ))
            )}
          </div>
        )}
      </div>
      {note && <Note tone="bad">{note}</Note>}
      {!note && needle && results.length === 0 && <Note tone="bad">Exact substring only: a single typo returns nothing.</Note>}
      {!note && results.length > 20 && (
        <Note tone="bad">
          {results.length} unranked results. The Settings page is #{results.findIndex((r) => r.go === "Settings") + 1}.
        </Note>
      )}
    </div>
  );
}

export function Bad() {
  const { focused, bind, rootRef } = useDemoFocus();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState("Inbox");
  const toast = useToast();
  return (
    <div
      className="cp-root"
      {...bind}
      onKeyDown={(e) => {
        if (isModK(e)) {
          e.preventDefault();
          setOpen(true);
        }
      }}
    >
      <AppShell sidebar={<Sidebar page={page} setPage={setPage} />} header={<strong>{page.startsWith("issue:") ? page.slice(6) : page}</strong>}>
        <PageBody page={page} />
      </AppShell>
      {open && (
        <BadPalette
          onClose={() => setOpen(false)}
          onPick={(it) => {
            setOpen(false);
            if (it.go) setPage(it.go);
            else toast.show(`Opened “${it.label}”`);
            rootRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
      {!open && <FocusChip focused={focused} onClick={() => rootRef.current?.focus({ preventScroll: true })} />}
      {toast.node}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

type Group = "Pages" | "Issues" | "Actions" | "People";
const GROUP_ORDER: Group[] = ["Pages", "Issues", "Actions", "People"];

interface Cmd {
  id: string;
  label: string;
  group: Group;
  icon: ReactNode;
  keys?: string[];
  aliases?: string[];
  sub?: string;
  run: () => void;
}

/** Subsequence fuzzy score with bonuses for consecutive and word-start hits. null = no match. */
function fuzzy(query: string, text: string): number | null {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (!q) return 0;
  const sub = t.indexOf(q);
  if (sub >= 0) return 200 - sub + (sub === 0 || t[sub - 1] === " " ? 60 : 0);
  let ti = 0;
  let prev = -2;
  let score = 0;
  for (const ch of q.replace(/\s+/g, "")) {
    const idx = t.indexOf(ch, ti);
    if (idx < 0) return null;
    score += idx === prev + 1 ? 8 : 1;
    if (idx === 0 || t[idx - 1] === " ") score += 6;
    prev = idx;
    ti = idx + 1;
  }
  const min = q.replace(/\s+/g, "").length * 3;
  return score >= min ? score - t.length * 0.2 : null;
}

function scoreCmd(q: string, c: Cmd): number | null {
  let best = fuzzy(q, c.label);
  for (const a of c.aliases ?? []) {
    const s = fuzzy(q, a);
    if (s !== null && (best === null || s - 5 > best)) best = s - 5;
  }
  return best;
}

function Kbd({ keys }: { keys: string[] }) {
  return (
    <span className="cp-keys">
      {keys.map((k, i) => (
        <kbd key={i}>{k}</kbd>
      ))}
    </span>
  );
}

const optId = (id: string) => `cp-opt-${id.replace(/[^\w-]/g, "-")}`;

interface Section {
  title: string;
  items: Cmd[];
}

function GoodPalette({
  commands,
  recent,
  suggested,
  onClose,
}: {
  commands: Cmd[];
  recent: Cmd[];
  suggested: Cmd[];
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Group | null>(null);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const sections: Section[] = useMemo(() => {
    const pool = scope ? commands.filter((c) => c.group === scope) : commands;
    if (!q.trim()) {
      if (scope) return [{ title: scope, items: pool }];
      return [
        { title: "Recent", items: recent },
        { title: "Suggested", items: suggested },
      ];
    }
    const scored = pool
      .map((c) => ({ c, s: scoreCmd(q, c) }))
      .filter((x): x is { c: Cmd; s: number } => x.s !== null)
      .sort((a, b) => b.s - a.s);
    if (!scored.length) return [];
    const top = scored[0].c;
    const out: Section[] = [{ title: "Top result", items: [top] }];
    for (const g of GROUP_ORDER) {
      const items = scored.filter((x) => x.c.group === g && x.c !== top).map((x) => x.c);
      if (items.length) out.push({ title: g, items: items.slice(0, 5) });
    }
    return out;
  }, [q, scope, commands, recent, suggested]);

  const flat = sections.flatMap((s) => s.items);
  const act = Math.min(active, Math.max(flat.length - 1, 0));

  const move = (d: number) => {
    if (!flat.length) return;
    const next = (act + d + flat.length) % flat.length;
    setActive(next);
    requestAnimationFrame(() => {
      const list = listRef.current;
      const el = list?.querySelector<HTMLElement>(`[data-idx="${next}"]`);
      if (!list || !el) return;
      const top = el.offsetTop - 28;
      const bottom = el.offsetTop + el.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top);
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 4;
    });
  };

  const onKey = (e: RKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      flat[act]?.run();
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) setScope(null);
      else if (flat[act]) {
        setScope(flat[act].group);
        setQ("");
        setActive(0);
      }
    } else if (e.key === "Backspace" && !q && scope) {
      setScope(null);
    } else if (e.key === "Escape" || isModK(e)) {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  };

  let idx = -1;
  return (
    <div className="cp-good-layer" onMouseDown={onClose}>
      <div className="cp-good" role="dialog" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cp-good__head">
          <Icon name="search" size={18} className="dk-faint" />
          {scope && (
            <span className="cp-pill">
              {scope}
              <button aria-label={`Remove ${scope} filter`} onClick={() => setScope(null)}>
                <Icon name="x" size={12} stroke={2} />
              </button>
            </span>
          )}
          <input
            className="cp-good__input"
            autoFocus
            placeholder={scope ? `Search ${scope.toLowerCase()}…` : "Type a command or search…"}
            value={q}
            role="combobox"
            aria-expanded="true"
            aria-controls="cp-good-list"
            aria-activedescendant={flat[act] ? optId(flat[act].id) : undefined}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
              if (listRef.current) listRef.current.scrollTop = 0;
            }}
            onKeyDown={onKey}
          />
          <kbd className="cp-esc">esc</kbd>
        </div>
        <div className="cp-good__list" id="cp-good-list" role="listbox" ref={listRef}>
          {sections.length === 0 && (
            <div className="cp-good__empty">
              <strong>No matches for “{q}”</strong>
              <span className="dk-muted">Try fewer letters, or press Shift+Tab to search everything.</span>
            </div>
          )}
          {sections.map((s) => (
            <div key={s.title} role="group" aria-label={s.title}>
              <div className="cp-sec">{s.title}</div>
              {s.items.map((c) => {
                idx += 1;
                const i = idx;
                return (
                  <div
                    key={s.title + c.id}
                    id={optId(c.id)}
                    data-idx={i}
                    role="option"
                    aria-selected={i === act}
                    className="cp-opt"
                    onMouseMove={() => i !== act && setActive(i)}
                    onClick={() => c.run()}
                  >
                    <span className="cp-opt__icon">{c.icon}</span>
                    <span className="dk-truncate">{c.label}</span>
                    {c.sub && <span className="cp-opt__sub dk-truncate">{c.sub}</span>}
                    {c.keys && <Kbd keys={c.keys} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="cp-good__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> run</span>
          <span><kbd>tab</kbd> narrow to group</span>
          <span className="cp-foot-r"><kbd>{MOD}</kbd><kbd>K</kbd> close</span>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const { focused, bind, rootRef } = useDemoFocus();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState("Inbox");
  const [recentIds, setRecentIds] = useState<string[]>(["page:My issues", "issue:REL-142", "page:Projects", "page:Members", "issue:REL-139"]);
  const returnTo = useRef<HTMLElement | null>(null);
  const toast = useToast();

  const close = () => {
    setOpen(false);
    const el = returnTo.current;
    (el && rootRef.current?.contains(el) ? el : rootRef.current)?.focus({ preventScroll: true });
  };
  const openPalette = () => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  };
  const visit = (id: string, p: string) => {
    setPage(p);
    setRecentIds((r) => [id, ...r.filter((x) => x !== id)].slice(0, 5));
    close();
  };
  const act = (msg: ReactNode) => {
    toast.show(msg);
    close();
  };

  const commands: Cmd[] = useMemo(() => {
    const pageKeys: Record<string, string[]> = { Inbox: ["G", "I"], "My issues": ["G", "M"], Projects: ["G", "P"], Members: ["G", "T"] };
    const pages: Cmd[] = (["Inbox", "My issues", "Projects", "Members"] as const).map((p) => ({
      id: `page:${p}`,
      label: p,
      group: "Pages",
      icon: <Icon name={PAGE_ICON[p]} size={16} />,
      keys: pageKeys[p],
      aliases: p === "Members" ? ["people", "team", "users"] : undefined,
      run: () => visit(`page:${p}`, p),
    }));
    const issues: Cmd[] = ISSUES.map((i) => ({
      id: `issue:${i.key}`,
      label: i.title,
      sub: i.key,
      group: "Issues",
      icon: <StatusDot status={i.status} />,
      aliases: [i.key],
      run: () => visit(`issue:${i.key}`, `issue:${i.key}`),
    }));
    const actions: Cmd[] = [
      { id: "a:settings", label: "Open settings", keys: ["G", "S"], icon: <Icon name="settings" size={16} />, aliases: ["preferences", "options", "config"], run: () => visit("a:settings", "Settings") },
      { id: "a:create", label: "Create issue", keys: ["C"], icon: <Icon name="plus" size={16} />, aliases: ["new issue", "add ticket"], run: () => act("New issue draft opened") },
      { id: "a:assign", label: "Assign to me", keys: ["I"], icon: <Icon name="user" size={16} />, aliases: ["take", "claim"], run: () => act("REL-142 assigned to you") },
      { id: "a:status", label: "Change status…", keys: ["S"], icon: <Icon name="check" size={16} />, aliases: ["move", "mark done"], run: () => act("Status menu opened") },
      { id: "a:priority", label: "Set priority…", keys: ["P"], icon: <Icon name="alert" size={16} />, aliases: ["urgent"], run: () => act("Priority menu opened") },
      { id: "a:copy", label: "Copy issue link", keys: [MOD, "⇧", "C"], icon: <Icon name="link" size={16} />, aliases: ["share", "url"], run: () => act("Link to REL-142 copied") },
      { id: "a:theme", label: "Switch to dark theme", keys: [MOD, "⇧", "L"], icon: <Icon name="moon" size={16} />, aliases: ["appearance", "night mode"], run: () => act("Theme: dark") },
      { id: "a:invite", label: "Invite people", icon: <Icon name="users" size={16} />, aliases: ["add member", "teammate"], run: () => act("Invite dialog opened") },
    ].map((a) => ({ ...a, group: "Actions" as const }));
    const people: Cmd[] = PEOPLE.map((p) => ({
      id: `person:${p.id}`,
      label: p.name,
      sub: p.role,
      group: "People",
      icon: <Avatar p={p} size={18} />,
      aliases: [p.email],
      run: () => visit("page:Members", "Members"),
    }));
    return [...pages, ...issues, ...actions, ...people];
  }, []);

  const byId = (id: string) => commands.find((c) => c.id === id)!;
  const recent = recentIds.map(byId).filter(Boolean);
  const suggested = ["a:create", "a:assign", "a:status", "a:copy"].map(byId);

  return (
    <div
      className="cp-root"
      {...bind}
      onKeyDown={(e) => {
        if (isModK(e)) {
          e.preventDefault();
          if (open) close();
          else openPalette();
        }
      }}
    >
      <AppShell
        sidebar={<Sidebar page={page} setPage={setPage} />}
        header={
          <>
            <strong className="dk-grow dk-truncate">{page.startsWith("issue:") ? page.slice(6) : page}</strong>
            <button className="cp-trigger" onClick={openPalette} aria-keyshortcuts={IS_MAC ? "Meta+K" : "Control+K"}>
              <Icon name="search" size={15} />
              <span>Search or jump to…</span>
              <Kbd keys={[MOD, "K"]} />
            </button>
          </>
        }
      >
        <PageBody page={page} />
      </AppShell>
      {open && <GoodPalette commands={commands} recent={recent} suggested={suggested} onClose={close} />}
      {!open && <FocusChip focused={focused} onClick={() => rootRef.current?.focus({ preventScroll: true })} />}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press ⌘K (or Ctrl K), type “opn settngs”, then try “settings”, arrows, Enter and Esc.",
  height: 480,
};
