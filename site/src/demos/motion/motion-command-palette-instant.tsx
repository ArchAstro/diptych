import { useId, useLayoutEffect, useRef, useState, type AnimationEvent, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import "./motion-command-palette-instant.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { MoBtn, MoStrip, useMotionCtl, useTimers, type MotionCtl } from "./motion-shared-b";

/* ── shared model ─────────────────────────────────────────────────────── */
interface Cmd {
  id: string;
  label: string;
  icon: string;
  hint?: string;
}
const COMMANDS: Cmd[] = [
  { id: "create", label: "Create issue", icon: "plus", hint: "C" },
  { id: "inbox", label: "Go to Inbox", icon: "inbox", hint: "G I" },
  { id: "mine", label: "Go to My issues", icon: "user", hint: "G M" },
  { id: "assign", label: "Assign to me", icon: "at", hint: "I" },
  { id: "billing", label: "Open project Billing v2", icon: "folder", hint: "G P" },
  { id: "billset", label: "Billing settings", icon: "settings" },
  { id: "theme", label: "Switch theme", icon: "moon" },
  ...ISSUES.slice(0, 6).map((i) => ({ id: i.key, label: `${i.key} ${i.title}`, icon: "file" })),
];
const filter = (q: string) => {
  const s = q.trim().toLowerCase();
  return (s ? COMMANDS.filter((c) => c.label.toLowerCase().includes(s)) : COMMANDS).slice(0, 7);
};
const isPalKey = (e: { key: string; metaKey: boolean; ctrlKey: boolean }) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
const isChar = (e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey?: boolean }) =>
  e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey;

// Macro: the visitor's hands, replayed. 20 cycles of "⌘K → type 'inb' → Enter" at power-user speed.
const CYCLE_MS = 420;
type VKey = { key: string; metaKey: boolean; ctrlKey: boolean };
const K = (key: string, meta = false): VKey => ({ key, metaKey: meta, ctrlKey: false });
const CYCLE: [number, VKey][] = [
  [0, K("k", true)],
  [70, K("i")],
  [105, K("n")],
  [140, K("b")],
  [250, K("Enter")],
];

interface Stats {
  opens: number;
  watchedMs: number;
  lost: string;
  ok: number;
  runs: number;
}
const STATS0: Stats = { opens: 0, watchedMs: 0, lost: "", ok: 0, runs: 0 };

function fmt(ms: number) {
  const s = ms / 1000;
  return s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`;
}

function Meter({ stats, perOpenMs, tone }: { stats: Stats; perOpenMs: number; tone: "bad" | "good" }) {
  return (
    <div className={`mocp-meter mocp-meter--${tone}`} aria-live="polite">
      <div>
        <b>{stats.opens}</b> opens · watched <b>{fmt(stats.watchedMs)}</b>
      </div>
      <div>
        keystrokes lost <b>{stats.lost.length}</b>
        {stats.runs > 0 && (
          <>
            {" "}
            · macro <b>{stats.ok}/{stats.runs}</b> right command
          </>
        )}
      </div>
      <div className="mocp-meter__proj">
        at 500 opens/day: <b>{perOpenMs === 0 ? "0s" : fmt(perOpenMs * 500)}</b>
      </div>
    </div>
  );
}

function AppBody({ view, onSearch, children }: { view: string; onSearch: (e: MouseEvent) => void; children?: ReactNode }) {
  return (
    <>
      <header className="mocp-head">
        <span className="mocp-ws">H</span>
        <b className="mocp-title">{view}</b>
        <button type="button" className="mocp-search" onClick={onSearch}>
          <Icon name="search" size={14} />
          <span className="dk-grow">Search or jump to…</span>
          <kbd>⌘K</kbd>
        </button>
      </header>
      <ul className="mocp-list" aria-label="Issues">
        {ISSUES.slice(0, 8).map((i) => (
          <li key={i.key}>
            <StatusDot status={i.status} />
            <span className="mocp-key">{i.key}</span>
            <span className="dk-truncate dk-grow">{i.title}</span>
            <Avatar id={i.assignee} size={18} />
          </li>
        ))}
      </ul>
      {children}
    </>
  );
}

function Results({
  items,
  active,
  listId,
  optId,
  blink,
  onPick,
  onHover,
  stagger,
}: {
  items: Cmd[];
  active: number;
  listId: string;
  optId: (i: number) => string;
  blink?: string | null;
  onPick: (c: Cmd) => void;
  onHover: (i: number) => void;
  stagger?: number;
}) {
  if (!items.length) return <div className="mocp-empty">No results</div>;
  return (
    <ul className="mocp-results" role="listbox" id={listId}>
      {items.map((c, i) => (
        <li
          key={c.id}
          id={optId(i)}
          role="option"
          aria-selected={i === active}
          data-blink={blink === c.id || undefined}
          className="mocp-opt"
          style={stagger !== undefined ? ({ "--i": i, "--st": `${stagger}ms` } as CSSProperties) : undefined}
          onPointerMove={() => onHover(i)}
          onClick={() => onPick(c)}
        >
          <Icon name={c.icon} size={15} />
          <span className="dk-truncate dk-grow">{c.label}</span>
          {c.hint && <kbd>{c.hint}</kbd>}
        </li>
      ))}
    </ul>
  );
}

/* Shared controller: one key router for real keys and the macro, so both hit the same code path. */
function usePalette(ctl: MotionCtl, kind: "bad" | "good") {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useTimers();
  const [stats, setStats] = useState<Stats>(STATS0);
  const [view, setView] = useState("All issues");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [note, setNote] = useState<ReactNode>(null);
  const macroTarget = useRef<string | null>(null);
  const items = filter(query);
  return { rootRef, inputRef, timers, stats, setStats, view, setView, query, setQuery, active, setActive, note, setNote, macroTarget, items, ctl, kind };
}
type Pal = ReturnType<typeof usePalette>;

function runCommand(p: Pal, c: Cmd) {
  const label = c.id === "inbox" ? "Inbox" : c.id === "mine" ? "My issues" : c.id === "billing" ? "Billing v2" : c.id === "billset" ? "Billing settings" : c.id.startsWith("REL") ? c.id : p.view;
  p.setView(label);
  if (p.macroTarget.current !== null) {
    const ok = c.id === p.macroTarget.current;
    p.setStats((s) => ({ ...s, ok: s.ok + (ok ? 1 : 0) }));
  }
}

/* ───────────── Bad: 300ms zoom + blur, focus at animationend ───────────── */
type Phase = "closed" | "opening" | "open" | "closing";
const BAD_IN = 300;
const BAD_OUT = 200;

export function Bad() {
  const ctl = useMotionCtl();
  const p = usePalette(ctl, "bad");
  const [phase, setPhaseState] = useState<Phase>("closed");
  const phaseRef = useRef<Phase>("closed");
  const setPhase = (ph: Phase) => {
    phaseRef.current = ph;
    setPhaseState(ph);
  };
  const [gen, setGen] = useState(0);
  const lostRef = useRef("");
  const listId = useId();
  const slow = ctl.slow;

  const open = () => {
    if (phaseRef.current !== "closed") return false; // keyframes can't reverse: ⌘K during exit is swallowed
    lostRef.current = "";
    p.setQuery("");
    p.setActive(0);
    setGen((g) => g + 1);
    setPhase("opening");
    p.setStats((s) => ({ ...s, opens: s.opens + 1, watchedMs: s.watchedMs + BAD_IN + BAD_OUT }));
    return true;
  };
  const close = () => {
    if (phaseRef.current !== "open") return;
    setPhase("closing");
  };
  const pick = (c: Cmd) => {
    if (phaseRef.current !== "open") return;
    runCommand(p, c);
    close();
  };
  const lose = (ch: string) => {
    lostRef.current += ch;
    p.setStats((s) => ({ ...s, lost: s.lost + ch }));
    p.setNote(
      <>
        Lost “{lostRef.current}”: the input only gets focus after the {BAD_IN * slow}ms zoom ends.
      </>,
    );
  };

  // Router for keys that arrive while the input is NOT focused (opening/closing, or palette closed).
  const route = (e: VKey, prevent?: () => void) => {
    if (isPalKey(e)) {
      prevent?.();
      if (!open() && phaseRef.current === "closing") p.setNote("⌘K swallowed: the 200ms exit animation can't be interrupted.");
      return;
    }
    const ph = phaseRef.current;
    if (ph === "opening" && isChar(e)) lose(e.key);
    if (ph === "opening" && e.key === "Enter") lose("⏎");
  };
  // Keys that arrive at the input (only once it's focused).
  const inputKey = (e: VKey, prevent?: () => void) => {
    if (isPalKey(e)) {
      prevent?.();
      return;
    }
    if (e.key === "Escape") {
      prevent?.();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      prevent?.();
      const n = p.items.length;
      p.setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") {
      prevent?.();
      const c = p.items[p.active];
      if (c) pick(c);
    }
  };
  // Macro dispatch: what a real keypress would do at this instant.
  const vpress = (e: VKey) => {
    if (phaseRef.current === "open" && document.activeElement === p.inputRef.current) {
      if (isChar(e)) {
        p.setQuery((q) => q + e.key);
        p.setActive(0);
      } else inputKey(e);
    } else route(e);
  };
  const latest = useRef(vpress);
  latest.current = vpress;

  const macro = (cycles: number, text?: string) => {
    p.timers.clearAll();
    p.setNote(null);
    p.rootRef.current?.focus({ preventScroll: true });
    if (text) {
      p.macroTarget.current = null;
      latest.current(K("k", true));
      [...text].forEach((ch, i) => p.timers.after(40 + i * 45, () => latest.current(K(ch))));
      return;
    }
    p.macroTarget.current = "inbox";
    p.setStats((s) => ({ ...s, ok: 0, runs: cycles }));
    for (let c = 0; c < cycles; c++) for (const [t, k] of CYCLE) p.timers.after(c * CYCLE_MS + t, () => latest.current(k));
    p.timers.after(cycles * CYCLE_MS + 300, () => {
      p.macroTarget.current = null;
      if (phaseRef.current === "open") close();
    });
  };

  const onAnimEnd = (e: AnimationEvent) => {
    if (e.target !== e.currentTarget) return; // ignore row stagger animations
    if (phaseRef.current === "opening") {
      setPhase("open");
      p.inputRef.current?.focus({ preventScroll: true }); // focus deferred until the animation finishes
    } else if (phaseRef.current === "closing") {
      setPhase("closed");
      p.rootRef.current?.focus({ preventScroll: true });
    }
  };

  const optId = (i: number) => `${listId}-o${i}`;
  return (
    <div
      ref={p.rootRef}
      className="mob-root mocp-root"
      tabIndex={-1}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.target === p.inputRef.current) return;
        route(e, () => e.preventDefault());
      }}
      style={{ "--slow": slow } as CSSProperties}
    >
      <div className="mob-stage">
        <AppBody view={p.view} onSearch={() => open()}>
          <Meter stats={p.stats} perOpenMs={BAD_IN + BAD_OUT} tone="bad" />
        </AppBody>
        {phase !== "closed" && (
          <div key={gen} className={`mocp-backdrop mocp-backdrop--bad is-${phase}`} onPointerDown={(e) => e.target === e.currentTarget && close()}>
            <div className={`mocp-pal mocp-pal--bad is-${phase}`} role="dialog" aria-label="Command palette" onAnimationEnd={onAnimEnd}>
              <div className="mocp-inputrow">
                <Icon name="search" size={16} />
                <input
                  ref={p.inputRef}
                  className="mocp-input"
                  placeholder="Type a command or search…"
                  value={p.query}
                  readOnly={phase !== "open"}
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={p.items.length ? optId(p.active) : undefined}
                  onChange={(e) => {
                    p.setQuery(e.target.value);
                    p.setActive(0);
                  }}
                  onKeyDown={(e) => inputKey(e, () => e.preventDefault())}
                />
              </div>
              <Results items={p.items} active={p.active} listId={listId} optId={optId} onPick={pick} onHover={p.setActive} stagger={30 * slow} />
            </div>
          </div>
        )}
        {p.note && <Note tone="bad">{p.note}</Note>}
      </div>
      <MoStrip ctl={ctl} tone="bad" chip="@keyframes zoom .9→1 300ms + blur(8px) · focus() on animationend" reducedNote="ignored">
        <MoBtn act="type" onClick={() => macro(0, "billing")}>
          ⌘K + type “billing”
        </MoBtn>
        <MoBtn act="spam" onClick={() => macro(20)}>
          Open 20× via keyboard
        </MoBtn>
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: same-frame open, focus now, 80ms selection blink ───────────── */
const BLINK = 80;

export function Good() {
  const ctl = useMotionCtl();
  const p = usePalette(ctl, "good");
  const [open, setOpenState] = useState(false);
  const openRef = useRef(false);
  const [viaPointer, setViaPointer] = useState(false);
  const [blink, setBlink] = useState<string | null>(null);
  const blinkRef = useRef(false);
  const listId = useId();
  const slow = ctl.slow;

  const setOpen = (v: boolean) => {
    openRef.current = v;
    setOpenState(v);
  };
  const show = (pointer: boolean) => {
    if (openRef.current) {
      // ⌘K while open: select the query, like Linear/Raycast
      p.inputRef.current?.select();
      return;
    }
    p.setQuery("");
    p.setActive(0);
    setViaPointer(pointer);
    setOpen(true);
    p.setStats((s) => ({ ...s, opens: s.opens + 1, watchedMs: s.watchedMs + (pointer ? 100 : 0) }));
  };
  const hide = () => {
    setOpen(false);
    p.rootRef.current?.focus({ preventScroll: true });
  };
  // Focus in the same commit that shows the palette: no keystroke can fall through.
  useLayoutEffect(() => {
    if (open) p.inputRef.current?.focus({ preventScroll: true });
  }, [open, p.inputRef]);

  const pick = (c: Cmd) => {
    if (blinkRef.current) return;
    blinkRef.current = true;
    setBlink(c.id);
    p.timers.after(BLINK * slow, () => {
      blinkRef.current = false;
      setBlink(null);
      runCommand(p, c);
      hide();
    });
  };
  const inputKey = (e: VKey, prevent?: () => void) => {
    if (isPalKey(e)) {
      prevent?.();
      show(false);
    } else if (e.key === "Escape") {
      prevent?.();
      hide();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      prevent?.();
      const n = p.items.length;
      p.setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") {
      prevent?.();
      const c = p.items[p.active];
      if (c) pick(c);
    }
  };
  // Macro dispatch mirrors real input. Uses refs so queued keys see fresh state.
  const qRef = useRef("");
  qRef.current = p.query;
  const vpress = (e: VKey) => {
    if (!openRef.current) {
      if (isPalKey(e)) show(false);
      return;
    }
    if (isChar(e)) {
      const q = qRef.current + e.key;
      qRef.current = q;
      p.setQuery(q);
      p.setActive(0);
    } else if (e.key === "Enter") {
      const c = filter(qRef.current)[0];
      if (c) pick(c);
    } else inputKey(e);
  };
  const latest = useRef(vpress);
  latest.current = vpress;

  const macro = (cycles: number, text?: string) => {
    p.timers.clearAll();
    blinkRef.current = false;
    setBlink(null);
    p.rootRef.current?.focus({ preventScroll: true });
    if (text) {
      p.macroTarget.current = null;
      latest.current(K("k", true));
      [...text].forEach((ch, i) => p.timers.after(40 + i * 45, () => latest.current(K(ch))));
      return;
    }
    p.macroTarget.current = "inbox";
    p.setStats((s) => ({ ...s, ok: 0, runs: cycles }));
    for (let c = 0; c < cycles; c++) for (const [t, k] of CYCLE) p.timers.after(c * CYCLE_MS + t, () => latest.current(k));
    p.timers.after(cycles * CYCLE_MS + 300, () => (p.macroTarget.current = null));
  };

  const optId = (i: number) => `${listId}-o${i}`;
  const fade = viaPointer && !ctl.reduced;
  return (
    <div
      ref={p.rootRef}
      className="mob-root mocp-root"
      tabIndex={-1}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.target === p.inputRef.current) return;
        if (isPalKey(e)) {
          e.preventDefault();
          show(false);
        }
      }}
      style={{ "--slow": slow } as CSSProperties}
    >
      <div className="mob-stage">
        <AppBody view={p.view} onSearch={(e) => show(e.detail !== 0)}>
          <Meter stats={p.stats} perOpenMs={0} tone="good" />
        </AppBody>
        {open && (
          <div className={`mocp-backdrop mocp-backdrop--good${fade ? " is-fade" : ""}`} onPointerDown={(e) => e.target === e.currentTarget && hide()}>
            <div className={`mocp-pal mocp-pal--good${fade ? " is-fade" : ""}`} role="dialog" aria-label="Command palette">
              <div className="mocp-inputrow">
                <Icon name="search" size={16} />
                <input
                  ref={p.inputRef}
                  className="mocp-input"
                  placeholder="Type a command or search…"
                  value={p.query}
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={p.items.length ? optId(p.active) : undefined}
                  onChange={(e) => {
                    p.setQuery(e.target.value);
                    p.setActive(0);
                  }}
                  onKeyDown={(e) => inputKey(e, () => e.preventDefault())}
                />
              </div>
              <Results items={p.items} active={p.active} listId={listId} optId={optId} blink={blink} onPick={pick} onHover={p.setActive} />
            </div>
          </div>
        )}
      </div>
      <MoStrip ctl={ctl} tone="good" chip="display toggle + focus() same frame · data-instant on ⌘K · 80ms pick blink">
        <MoBtn act="type" onClick={() => macro(0, "billing")}>
          ⌘K + type “billing”
        </MoBtn>
        <MoBtn act="spam" onClick={() => macro(20)}>
          Open 20× via keyboard
        </MoBtn>
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click inside a pane, press ⌘K and type straight away (or use “Open 20× via keyboard”). Bad loses your first keystrokes.",
  height: 460,
};
