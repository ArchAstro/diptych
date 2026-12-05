import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./motion-stagger-entrance.css";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { MoBtn, MoStrip, MoToggle, mulberry32, useMotionCtl, useTimers } from "./motion-shared-b";

/* ── model: 12 sprint widgets whose values depend on the project filter ─ */
const FILTERS = ["All", "Atlas", "Billing v2", "Mobile"] as const;
type Filter = (typeof FILTERS)[number];
const WIDGETS = [
  { id: "open", label: "Open issues", unit: "" },
  { id: "closed", label: "Closed this week", unit: "" },
  { id: "cycle", label: "Cycle time", unit: "d" },
  { id: "vel", label: "Velocity", unit: "pts" },
  { id: "review", label: "In review", unit: "" },
  { id: "bugs", label: "Open bugs", unit: "" },
  { id: "blocked", label: "Blocked", unit: "" },
  { id: "due", label: "Due this week", unit: "" },
  { id: "prs", label: "PRs merged", unit: "" },
  { id: "inc", label: "Incidents", unit: "" },
  { id: "scope", label: "Scope added", unit: "%" },
  { id: "online", label: "Members online", unit: "" },
];
function values(f: Filter) {
  const r = mulberry32(FILTERS.indexOf(f) * 977 + 13);
  return WIDGETS.map((w, i) => ({
    value: Math.round(4 + r() * (i === 0 ? 300 : 60)),
    bars: Array.from({ length: 7 }, () => 0.2 + r() * 0.8),
  }));
}

function Widget({
  i,
  label,
  unit,
  v,
  selected,
  className,
  style,
  onClick,
  onAnimationEnd,
  valueKey,
}: {
  i: number;
  label: string;
  unit: string;
  v: { value: number; bars: number[] };
  selected: boolean;
  className: string;
  style?: CSSProperties;
  onClick: () => void;
  onAnimationEnd?: () => void;
  valueKey?: string;
}) {
  return (
    <button
      type="button"
      className={`most-w ${className}`}
      style={style}
      aria-pressed={selected}
      data-w={i + 1}
      onClick={onClick}
      onAnimationEnd={(e) => e.target === e.currentTarget && onAnimationEnd?.()}
    >
      <span className="most-w__label">
        <span className="most-w__n">{i + 1}</span>
        {label}
      </span>
      <span className="most-w__val" key={valueKey}>
        {v.value}
        {unit && <small>{unit}</small>}
      </span>
      <span className="most-w__bars" aria-hidden>
        {v.bars.map((b, j) => (
          <span key={j} style={{ transform: `scaleY(${b})` }} />
        ))}
      </span>
    </button>
  );
}

function Header({ filter, onFilter, opened }: { filter: Filter; onFilter: (f: Filter) => void; opened: string | null }) {
  return (
    <header className="most-head">
      <b>Sprint 24</b>
      <span className="most-opened dk-faint dk-truncate">{opened ? `Opened “${opened}”` : "Halcyon Labs"}</span>
      <div className="most-tabs" role="tablist" aria-label="Project">
        {FILTERS.map((f) => (
          <button key={f} role="tab" type="button" aria-selected={f === filter} onClick={() => onFilter(f)}>
            {f}
          </button>
        ))}
      </div>
    </header>
  );
}

function Tap({ at }: { at: { x: number; y: number; n: number } | null }) {
  if (!at) return null;
  return <span key={at.n} className="most-tap" style={{ left: at.x, top: at.y }} aria-hidden />;
}

/** Shared scaffolding: filter state, selection, synthetic "visitor click on widget 10". */
function useDash() {
  const [filter, setFilter] = useState<Filter>("All");
  const [opened, setOpened] = useState<string | null>(null);
  const [tap, setTap] = useState<{ x: number; y: number; n: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const timers = useTimers();
  const nextFilter = () => setFilter((f) => FILTERS[(FILTERS.indexOf(f) + 1) % FILTERS.length]);
  const tapAt = (n: number) => {
    const el = gridRef.current?.querySelector<HTMLElement>(`[data-w="${n}"]`);
    const g = gridRef.current?.parentElement;
    if (!el || !g) return;
    const a = el.getBoundingClientRect();
    const b = g.getBoundingClientRect();
    setTap({ x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, n: Date.now() });
  };
  return { filter, setFilter, nextFilter, opened, setOpened, tap, tapAt, gridRef, timers };
}

/* ───────────── Bad: 200ms × i blocking cascade, replays every change ───────────── */
const BAD_STEP = 200;
const BAD_DUR = 400;

export function Bad() {
  const ctl = useMotionCtl();
  const d = useDash();
  const [gen, setGen] = useState(0);
  const [ready, setReady] = useState<Set<number>>(new Set());
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const [ignored, setIgnored] = useState(0);
  const [note, setNote] = useState<ReactNode>(null);
  const vals = values(d.filter);
  const slow = ctl.slow;

  const replay = () => {
    setGen((g) => g + 1);
    setReady(new Set());
  };
  const changeFilter = (f?: Filter) => {
    if (f) d.setFilter(f);
    else d.nextFilter();
    replay(); // the whole cascade replays on every filter change
  };
  const click = (i: number) => {
    if (!readyRef.current.has(i)) {
      // pointer-events: none until animationend: the click lands on nothing
      setIgnored((n) => n + 1);
      setNote(
        <>
          Click ignored: widget {i + 1} isn’t interactive until its animation ends ({((i * BAD_STEP + BAD_DUR) * slow).toLocaleString()}ms).
        </>,
      );
      return;
    }
    setNote(null);
    d.setOpened(WIDGETS[i].label);
  };
  const clickTen = () => {
    d.timers.clearAll();
    changeFilter();
    d.timers.after(350, () => {
      d.tapAt(10);
      click(9);
    });
  };
  const total = (11 * BAD_STEP + BAD_DUR) * slow;

  return (
    <div className="mob-root most-root" style={{ "--slow": slow } as CSSProperties}>
      <div className="mob-stage most-stage">
        <Header filter={d.filter} onFilter={(f) => f !== d.filter && changeFilter(f)} opened={d.opened} />
        <div
          className="most-grid"
          ref={d.gridRef}
          key={gen}
          onClick={(e) => {
            // pointer-events:none widgets let the click fall through to the grid: find what was under the pointer
            if (e.target !== e.currentTarget) return;
            const kids = [...e.currentTarget.children] as HTMLElement[];
            const hit = kids.findIndex((k) => {
              const r = k.getBoundingClientRect();
              return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
            });
            if (hit >= 0) click(hit);
          }}
        >
          {WIDGETS.map((w, i) => (
            <Widget
              key={w.id}
              i={i}
              label={w.label}
              unit={w.unit}
              v={vals[i]}
              selected={d.opened === w.label}
              className={`most-w--bad${ready.has(i) ? " is-ready" : ""}`}
              style={{ animationDelay: `${i * BAD_STEP * slow}ms` }}
              onClick={() => click(i)}
              onAnimationEnd={() => setReady((s) => new Set(s).add(i))}
            />
          ))}
        </div>
        <div className="most-readout">
          last widget usable at <b className="is-bad">{total.toLocaleString()}ms</b> · every filter change · clicks ignored <b>{ignored}</b>
        </div>
        <Tap at={d.tap} />
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <MoStrip ctl={ctl} tone="bad" chip="delay: i × 200ms · translateY(40px) · pointer-events:none until animationend" reducedNote="ignored">
        <MoBtn act="filter" onClick={() => changeFilter()}>
          Change filter
        </MoBtn>
        <MoBtn act="click10" onClick={clickTen}>
          Click widget 10 now
        </MoBtn>
        <MoBtn act="replay" onClick={replay}>
          Replay first load
        </MoBtn>
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: 40ms capped stagger, first load only, never blocks ───────────── */
export function Good() {
  const ctl = useMotionCtl();
  const d = useDash();
  const [gen, setGen] = useState(0);
  const [step, setStep] = useState(40);
  const [cap, setCap] = useState(true);
  const [note, setNote] = useState<ReactNode>(null);
  const vals = values(d.filter);
  const slow = ctl.slow;
  const reduced = ctl.reduced;
  const dur = reduced ? 150 : 200;

  const click = (i: number) => {
    d.setOpened(WIDGETS[i].label);
    setNote(i === 9 ? <>Widget 10 opened on the first click: rows are interactive from frame one.</> : null);
  };
  const clickTen = () => {
    d.timers.clearAll();
    d.nextFilter(); // updates values in place, no cascade
    d.timers.after(350, () => {
      d.tapAt(10);
      click(9);
    });
  };
  const replay = () => {
    setNote(null);
    setGen((g) => g + 1);
  };
  const delayOf = (i: number) => (reduced ? 0 : (cap ? Math.min(i, 8) : i) * step);
  const total = delayOf(11) + dur;

  return (
    <div
      className={`mob-root most-root${reduced ? " is-reduced" : ""}`}
      style={{ "--slow": slow, "--dur": `${dur}ms` } as CSSProperties}
    >
      <div className="mob-stage most-stage">
        <Header filter={d.filter} onFilter={d.setFilter} opened={d.opened} />
        {/* key=gen only changes on "Replay first load": filter changes never re-cascade */}
        <div className="most-grid" ref={d.gridRef} key={gen}>
          {WIDGETS.map((w, i) => (
            <Widget
              key={w.id}
              i={i}
              label={w.label}
              unit={w.unit}
              v={vals[i]}
              valueKey={d.filter}
              selected={d.opened === w.label}
              className="most-w--good"
              style={{ animationDelay: `${delayOf(i) * slow}ms` }}
              onClick={() => click(i)}
            />
          ))}
        </div>
        <div className="most-readout">
          cascade done at <b className="is-good">{(total * slow).toLocaleString()}ms</b> · first load only · clickable from frame 1
        </div>
        <Tap at={d.tap} />
        {note && <Note tone="good">{note}</Note>}
      </div>
      <MoStrip ctl={ctl} tone="good" chip="delay: min(i, 8) × 40ms · translateY(8px) 200ms ease-out · first load only">
        <label className="most-slider">
          Stagger
          <input type="range" min={0} max={200} step={10} value={step} onChange={(e) => setStep(Number(e.target.value))} />
          <span>{step}ms</span>
        </label>
        <MoToggle on={cap} onChange={setCap}>
          Cap at 8
        </MoToggle>
        <MoBtn act="filter" onClick={() => d.nextFilter()}>
          Change filter
        </MoBtn>
        <MoBtn act="click10" onClick={clickTen}>
          Click widget 10 now
        </MoBtn>
        <MoBtn act="replay" onClick={replay}>
          Replay first load
        </MoBtn>
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch the project tabs, then try clicking widget 10 while the cards are still arriving.",
  height: 460,
};
