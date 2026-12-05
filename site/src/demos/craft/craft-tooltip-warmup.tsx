import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import "./craft-tooltip-warmup.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbStrip, now, useLater } from "./craft-shared-b";

interface Tool {
  id: string;
  label: string;
  kbd?: string;
  glyph: ReactNode;
  disabled?: boolean;
}
const G = (s: string, cls = "") => <span className={`ctw-glyph ${cls}`}>{s}</span>;
const TOOLS_BAD: Tool[] = [
  { id: "bold", label: "Bold", glyph: G("B", "is-b") },
  { id: "italic", label: "Italic", glyph: G("I", "is-i") },
  { id: "strike", label: "Strikethrough", glyph: G("S", "is-s") },
  { id: "code", label: "Inline code", glyph: G("</>", "is-code") },
  { id: "link", label: "Link", glyph: <Icon name="link" size={15} /> },
  { id: "bullets", label: "Bulleted list", glyph: <Icon name="list" size={15} /> },
  { id: "numbers", label: "Numbered list", glyph: G("1.", "is-num") },
  { id: "attach", label: "Attach file", glyph: <Icon name="paperclip" size={15} /> },
  { id: "comment", label: "Comments are off for this doc", glyph: <Icon name="message" size={15} />, disabled: true },
];
const TOOLS_GOOD: Tool[] = [
  { id: "bold", label: "Bold", kbd: "⌘B", glyph: G("B", "is-b") },
  { id: "italic", label: "Italic", kbd: "⌘I", glyph: G("I", "is-i") },
  { id: "strike", label: "Strikethrough", kbd: "⌘⇧X", glyph: G("S", "is-s") },
  { id: "code", label: "Inline code", kbd: "⌘E", glyph: G("</>", "is-code") },
  { id: "link", label: "Link", kbd: "⌘K", glyph: <Icon name="link" size={15} /> },
  { id: "bullets", label: "Bulleted list", kbd: "⌘⇧8", glyph: <Icon name="list" size={15} /> },
  { id: "numbers", label: "Numbered list", kbd: "⌘⇧7", glyph: G("1.", "is-num") },
  { id: "attach", label: "Attach file", glyph: <Icon name="paperclip" size={15} /> },
];
const SHORT: Record<string, string> = { bold: "B", italic: "I", strike: "S", code: "</>", link: "Link", bullets: "•", numbers: "1.", attach: "📎", comment: "Cmt" };

interface Rec {
  n: number;
  id: string;
  delay: number | null; // null = never opened
}

const BAD_DELAY = 700;
const GOOD_DELAY = 500;
const COOLDOWN = 300;

/** Delay-group tooltip controller. `group` = warm-up/cool-down; otherwise every tooltip waits `delay`. */
function useTooltips(delay: number, group: boolean) {
  const [open, setOpen] = useState<string | null>(null);
  const [recs, setRecs] = useState<Rec[]>([]);
  const [warmUntil, setWarmUntil] = useState(0);
  const [, bump] = useState(0);
  const { later, cancel } = useLater();
  const timer = useRef<number | undefined>(undefined);
  const entered = useRef<{ id: string; at: number; n: number } | null>(null);
  const openRef = useRef<string | null>(null);
  const warmRef = useRef(0);
  const seq = useRef(0);

  const record = (n: number, id: string, d: number | null) =>
    setRecs((rs) => {
      const i = rs.findIndex((r) => r.n === n);
      if (i >= 0) return rs.map((r) => (r.n === n ? { ...r, delay: d } : r));
      return [...rs.slice(-8), { n, id, delay: d }];
    });

  const show = (id: string) => {
    openRef.current = id;
    setOpen(id);
    const e = entered.current;
    if (e && e.id === id) record(e.n, id, now() - e.at);
  };

  const enter = (id: string) => {
    cancel(timer.current);
    const n = ++seq.current;
    entered.current = { id, at: now(), n };
    record(n, id, null);
    const warm = group && (openRef.current != null || now() < warmRef.current);
    if (warm) show(id);
    else timer.current = later(() => show(id), delay);
  };
  const leave = () => {
    cancel(timer.current);
    if (openRef.current != null && group) {
      warmRef.current = now() + COOLDOWN;
      setWarmUntil(warmRef.current);
      later(() => bump((x) => x + 1), COOLDOWN + 10); // re-render when the warm window ends
    }
    openRef.current = null;
    entered.current = null;
    setOpen(null);
  };
  const focusOpen = (id: string) => {
    cancel(timer.current);
    const n = ++seq.current;
    entered.current = { id, at: now(), n };
    record(n, id, null);
    show(id);
  };
  return { open, recs, enter, leave, focusOpen, warm: open != null || now() < warmUntil, clear: () => setRecs([]) };
}

/** Auto-cursor that sweeps across the toolbar, driving the same enter/leave handlers as a real pointer. */
function useSweep(btns: React.MutableRefObject<(HTMLElement | null)[]>, enter: (id: string) => void, leave: () => void, ids: string[]) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [running, setRunning] = useState(false);
  const { later } = useLater();
  const center = (i: number) => {
    const b = btns.current[i];
    return b ? { x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2 } : { x: 0, y: 0 };
  };
  const run = () => {
    if (running) return;
    setRunning(true);
    const first = center(0);
    setPos({ x: first.x - 40, y: first.y + 40 });
    let t = 60;
    later(() => setPos(first), t);
    later(() => enter(ids[0]), (t += 200));
    t += 900;
    for (let i = 1; i < Math.min(ids.length, 7); i++) {
      const at = t;
      later(() => {
        leave();
        setPos(center(i));
        enter(ids[i]);
      }, at);
      t += 280;
    }
    later(() => {
      leave();
      const c = center(6);
      setPos({ x: c.x + 30, y: c.y + 70 });
    }, t);
    later(() => {
      setPos(null);
      setRunning(false);
    }, t + 700);
  };
  return { pos, running, run };
}

function Readout({ recs, tools, warm, group }: { recs: Rec[]; tools: Tool[]; warm: boolean; group: boolean }) {
  return (
    <div className="ctw-read" aria-label="Tooltip delays">
      <span className="ctw-read__lab">Delay before each tooltip</span>
      <span className="ctw-read__list">
        {recs.length === 0 && <span className="dk-faint">Sweep the toolbar.</span>}
        {recs.map((r) => {
          const t = tools.find((x) => x.id === r.id);
          return (
            <span key={r.n} className={`ctw-rec ${r.delay == null ? "is-none" : r.delay < 40 ? "is-zero" : ""}`} title={t?.label}>
              <span className="ctw-rec__k">{SHORT[r.id]}</span>
              <b>{r.delay == null ? "—" : `${Math.round(r.delay / 10) * 10}`}</b>
            </span>
          );
        })}
      </span>
      {group && <span className={`ctw-warm ${warm ? "is-on" : ""}`}>{warm ? "group warm" : "group cold"}</span>}
    </div>
  );
}

function Doc() {
  return (
    <div className="ctw-doc">
      <p>
        <b>Steps to reproduce.</b> Open any invoice for a customer billed in EUR and export to PDF. The total row shows <code>$</code> instead of{" "}
        <code>€</code>, while the line items are correct.
      </p>
      <p className="dk-muted">Probably the template reads the workspace currency instead of the invoice currency.</p>
    </div>
  );
}

function Frame({ children, toolbar }: { children: ReactNode; toolbar: ReactNode }) {
  return (
    <div className="ctw-editor">
      <div className="ctw-title">
        <span className="dk-mono dk-faint">REL-142</span> Invoice PDF renders wrong currency symbol
      </div>
      {toolbar}
      {children}
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const tt = useTooltips(BAD_DELAY, false);
  const btns = useRef<(HTMLElement | null)[]>([]);
  const sweep = useSweep(btns, tt.enter, tt.leave, TOOLS_BAD.map((t) => t.id));
  const [note, setNote] = useState(false);
  const { later } = useLater();

  const onLeave = (e: RPointerEvent<HTMLElement>, id: string) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (id === "link" && tt.open === "link" && e.clientY >= r.bottom - 2) {
      setNote(true);
      later(() => setNote(false), 2400);
    }
    tt.leave();
  };
  const tip = TOOLS_BAD.find((t) => t.id === tt.open);
  const tipIdx = TOOLS_BAD.findIndex((t) => t.id === tt.open);
  const anchor = btns.current[tipIdx];

  return (
    <div className="ctw-root">
      <Frame
        toolbar={
          <div className="ctw-bar" role="toolbar" aria-label="Formatting">
            {TOOLS_BAD.map((t, i) => (
              // Wrapper span so the disabled button can still show a (hover-only) tooltip
              <span
                key={t.id}
                className="ctw-wrap"
                ref={(el) => {
                  btns.current[i] = el;
                }}
                onPointerEnter={() => tt.enter(t.id)}
                onPointerLeave={(e) => onLeave(e, t.id)}
              >
                <button className="ctw-btn" disabled={t.disabled} aria-label={t.label}>
                  {t.glyph}
                </button>
              </span>
            ))}
            {tip && anchor && (
              <div className="ctw-tip ctw-tip--fade" role="tooltip" style={{ left: anchor.offsetLeft + anchor.offsetWidth / 2 }}>
                {tip.label}
                {tip.id === "link" && (
                  <>
                    {" · "}
                    <a href="#learn" onClick={(e) => e.preventDefault()}>
                      Learn more
                    </a>
                  </>
                )}
              </div>
            )}
            {sweep.pos && <Cursor x={sweep.pos.x} y={sweep.pos.y} />}
          </div>
        }
      >
        <Doc />
      </Frame>
      <Readout recs={tt.recs} tools={TOOLS_BAD} warm={false} group={false} />
      <CbStrip chip={<CbChip tone="bad" rule={`every tooltip ${BAD_DELAY}ms + 300ms fade`} />}>
        <CbButton onClick={sweep.run} disabled={sweep.running}>
          ▶ Sweep cursor
        </CbButton>
        <CbButton onClick={tt.clear}>Clear</CbButton>
      </CbStrip>
      {note && <Note tone="bad">“Learn more” vanished as the pointer moved toward it.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ─────────────────────────── */

export function Good() {
  const tt = useTooltips(GOOD_DELAY, true);
  const btns = useRef<(HTMLElement | null)[]>([]);
  const sweep = useSweep(btns, tt.enter, tt.leave, TOOLS_GOOD.map((t) => t.id));
  const [menu, setMenu] = useState(false);
  const tip = TOOLS_GOOD.find((t) => t.id === tt.open);
  const tipIdx = TOOLS_GOOD.findIndex((t) => t.id === tt.open);
  const anchor = btns.current[tipIdx];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      if (menu) setMenu(false);
      else tt.leave();
      return;
    }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const els = btns.current.filter(Boolean) as HTMLElement[];
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    els[(i + (e.key === "ArrowRight" ? 1 : -1) + els.length) % els.length].focus();
  };

  return (
    <div className="ctw-root" onKeyDown={onKey}>
      <Frame
        toolbar={
          <div className="ctw-bar" role="toolbar" aria-label="Formatting" onPointerLeave={() => tt.leave()}>
            {TOOLS_GOOD.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                className="ctw-btn"
                aria-label={t.label}
                aria-keyshortcuts={t.kbd?.replace("⌘", "Meta+").replace("⇧", "Shift+")}
                aria-describedby={tt.open === t.id ? "ctw-tip-good" : undefined}
                tabIndex={i === 0 ? 0 : -1}
                onPointerEnter={() => tt.enter(t.id)}
                onPointerLeave={() => tt.leave()}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && tt.focusOpen(t.id)}
                onBlur={() => tt.leave()}
              >
                {t.glyph}
              </button>
            ))}
            <span className="ctw-sep" />
            <span className="ctw-more">
              <button
                ref={(el) => {
                  btns.current[TOOLS_GOOD.length] = el;
                }}
                className="ctw-btn"
                aria-label="More formatting"
                aria-haspopup="menu"
                aria-expanded={menu}
                tabIndex={-1}
                onClick={() => setMenu((m) => !m)}
              >
                <Icon name="more-h" size={15} />
              </button>
              {menu && (
                <div className="dk-menu ctw-menu" role="menu">
                  <button className="dk-menu__item" role="menuitem" onClick={() => setMenu(false)}>
                    <Icon name="x" size={14} /> Clear formatting <span className="dk-menu__kbd">⌘\</span>
                  </button>
                  <div className="ctw-menu__off" role="menuitem" aria-disabled="true">
                    <Icon name="message" size={14} />
                    <span>
                      Comment
                      <span className="ctw-menu__why">Comments are off for this doc</span>
                    </span>
                  </div>
                </div>
              )}
            </span>
            {tip && anchor && (
              <div id="ctw-tip-good" className="ctw-tip" role="tooltip" style={{ left: anchor.offsetLeft + anchor.offsetWidth / 2 }}>
                {tip.label}
                {tip.kbd && <kbd>{tip.kbd}</kbd>}
              </div>
            )}
            {sweep.pos && <Cursor x={sweep.pos.x} y={sweep.pos.y} />}
          </div>
        }
      >
        <Doc />
      </Frame>
      <Readout recs={tt.recs} tools={TOOLS_GOOD} warm={tt.warm} group />
      <CbStrip chip={<CbChip tone="good" rule={`first ${GOOD_DELAY}ms · then 0 · cool-down ${COOLDOWN}ms`} source="Vercel WIG · Emil" />}>
        <CbButton onClick={sweep.run} disabled={sweep.running}>
          ▶ Sweep cursor
        </CbButton>
        <CbButton onClick={tt.clear}>Clear</CbButton>
      </CbStrip>
    </div>
  );
}

function Cursor({ x, y }: { x: number; y: number }) {
  return (
    <svg className="ctw-cursor" width="16" height="22" viewBox="0 0 16 22" style={{ transform: `translate(${x - 2}px, ${y - 2}px)` }} aria-hidden>
      <path d="M1 1v17l4.5-4.2 3 6.7 2.6-1.1-3-6.6H14Z" fill="#111" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Rest on Bold until its tooltip shows, then slide across the toolbar. Or press ▶ Sweep cursor.",
  height: 380,
};
