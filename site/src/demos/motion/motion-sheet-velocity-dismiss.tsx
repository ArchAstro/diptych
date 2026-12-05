import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import "./motion-sheet-velocity-dismiss.css";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot } from "../kit/primitives";
import { ISSUES, PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { fromDuration, LabButton, MotionLab, rubber, Spring, useMotionLab, type Lab } from "./motion-shared-a";

const ISSUE = ISSUES[0];
const LINES = [
  "Repro on EUR invoices only.",
  "Looks like the locale falls back to en-US.",
  "Can we pin the currency to the workspace?",
  "PR is up, needs review.",
  "Tested with JPY too, no decimals now.",
  "Ship behind a flag first?",
];
const COMMENTS = Array.from({ length: 30 }, (_, i) => ({ who: PEOPLE[i % PEOPLE.length], text: LINES[i % LINES.length], ago: `${30 - i}m` }));

function Comments() {
  return (
    <ul className="msv-comments">
      {COMMENTS.map((c, i) => (
        <li key={i}>
          <Avatar p={c.who} size={26} />
          <div>
            <div className="msv-cwho">
              {c.who.name.split(" ")[0]} <span>{c.ago}</span>
            </div>
            <div className="msv-ctext">{c.text}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Page({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <div className="msv-nav">
        <span className="msv-navback">
          <Icon name="chevron-left" size={20} /> Issues
        </span>
        <b>{ISSUE.key}</b>
        <span style={{ width: 60 }} />
      </div>
      <div className="msv-pbody">
        <h2 className="msv-ptitle">{ISSUE.title}</h2>
        <div className="msv-pmeta">
          <StatusDot status={ISSUE.status} /> {ISSUE.status} · Urgent
        </div>
        <button type="button" className="msv-cell" onClick={onOpen}>
          <Icon name="message" size={18} /> Comments <span className="msv-count">30</span>
          <Icon name="chevron-right" size={16} />
        </button>
        <p className="msv-pdesc">Invoices for EUR workspaces render “$” in the PDF header and totals.</p>
      </div>
    </>
  );
}

function SheetHead({ onClose }: { onClose: () => void }) {
  return (
    <div className="msv-shead">
      <div className="msv-grab" aria-hidden />
      <div className="msv-stitle">
        <b>Comments</b> <span>30</span>
        <button type="button" className="msv-x" onClick={onClose} aria-label="Close comments">
          <Icon name="x" size={14} />
        </button>
      </div>
    </div>
  );
}

type Readout = { v: number; d: number; verdict: string };
function ReadoutLine({ r }: { r: Readout | null }) {
  return (
    <span className="mla__readout msv-readout">
      v <b>{r ? r.v.toFixed(2) : "0.00"}</b> px/ms
      <span className="msv-verdict">{r?.verdict || "drag it"}</span>
    </span>
  );
}

/** Scripted gestures for the "Flick" / "Slow drag" buttons, fed through the same handlers as a real pointer. */
type Handlers = { start: (y: number, t: number) => boolean; move: (y: number, t: number) => void; end: (y: number, t: number) => void };
function runGesture(h: Handlers, dist: number, ms: number) {
  const t0 = performance.now();
  if (!h.start(0, t0)) return;
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms);
    const y = dist * (ms < 120 ? p : p * p * (3 - 2 * p));
    h.move(y, now);
    if (p < 1) requestAnimationFrame(step);
    else h.end(y, now);
  };
  requestAnimationFrame(step);
}

function useHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [h, setH] = useState(420);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    setH(el.offsetHeight);
    return () => ro.disconnect();
  }, []);
  return [ref, h] as const;
}

function Shell({ lab, children, chip, controls, extra }: { lab: Lab; children: ReactNode; chip: ReactNode; controls: ReactNode; extra: ReactNode }) {
  return (
    <div className="msv-root" {...lab.rootProps}>
      <div className="msv-top" />
      <MotionLab lab={lab} compact chip={chip} extra={extra} className="msv-lab">
        {controls}
      </MotionLab>
      {children}
    </div>
  );
}

/* ───────────── Bad: 50% distance threshold, dead stop at top, fixed 300ms linear, --drag via React state ───────────── */
export function Bad() {
  const lab = useMotionLab();
  const [stageRef, H] = useHeight<HTMLDivElement>();
  const SH = Math.round(H * 0.8);
  const [open, setOpen] = useState(true);
  const [drag, setDrag] = useState<number | null>(null); // re-renders all 30 comments per pointermove
  const [releasing, setReleasing] = useState(false);
  const [readout, setReadout] = useState<Readout | null>(null);
  const g = useRef<{ y0: number; t0: number } | null>(null);
  const tm = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(tm.current), []);

  const settle = (nextOpen: boolean) => {
    setReleasing(true);
    setDrag(null);
    setOpen(nextOpen);
    window.clearTimeout(tm.current);
    tm.current = window.setTimeout(() => setReleasing(false), 300 * lab.kRef.current);
  };
  const h: Handlers = {
    start: (y, t) => {
      if (!open) return false;
      g.current = { y0: y, t0: t };
      setReleasing(false);
      setDrag(0);
      return true;
    },
    move: (y) => {
      if (!g.current) return;
      setDrag(Math.max(0, y - g.current.y0)); // stops dead at the top
    },
    end: (y, t) => {
      const s = g.current;
      g.current = null;
      if (!s) return;
      const d = y - s.y0;
      const v = Math.abs(d) / Math.max(1, t - s.t0);
      const close = d > SH * 0.5; // distance only: a fast flick doesn't count
      setReadout({ v, d, verdict: close ? "→ past 50%" : d > 0 ? "→ snapped back" : "" });
      settle(!close);
    },
  };
  const pd = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const content = (e.currentTarget as HTMLElement).querySelector(".msv-scroll");
    if (content && content.contains(e.target as Node) && content.scrollTop > 0) return;
    if (h.start(e.clientY, e.timeStamp)) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const scripted = (dist: number, ms: number) => {
    if (!open) {
      settle(true);
      window.setTimeout(() => runGesture(h, dist, ms), 400 * lab.kRef.current);
    } else runGesture(h, dist, ms);
  };

  const y = drag ?? (open ? 0 : SH + 20);
  return (
    <Shell
      lab={lab}
      chip={
        <>
          <b>--drag</b> var · close if <b>Δ &gt; 50%</b> · <b>300ms linear</b>
        </>
      }
      controls={
        <>
          <span className="msv-flick">
            <LabButton onClick={() => scripted(60, 50)}>Flick</LabButton>
          </span>
          <LabButton onClick={() => scripted(SH * 0.4, 900)}>Slow drag</LabButton>
        </>
      }
      extra={<ReadoutLine r={readout} />}
    >
      <div ref={stageRef} className="msv-stage">
        <div className="msv-page">
          <Page onOpen={() => settle(true)} />
        </div>
        <div className="msv-scrim msv-scrim--bad" style={{ opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none" }} onClick={() => settle(false)} />
        <div
          className={`msv-sheet msv-sheet--bad ${releasing ? "is-releasing" : ""}`}
          style={{ "--drag": `${y}px`, height: SH } as CSSProperties}
          role="dialog"
          aria-label="Comments"
          onPointerDown={pd}
          onPointerMove={(e) => h.move(e.clientY, e.timeStamp)}
          onPointerUp={(e) => h.end(e.clientY, e.timeStamp)}
          onPointerCancel={(e) => h.end(e.clientY, e.timeStamp)}
        >
          <SheetHead onClose={() => settle(false)} />
          <div className="msv-scroll">
            <Comments />
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ───────────── Good: pointer capture, direct transform, rubber band, velocity → spring ───────────── */
type Mode = "pending" | "drag" | "scroll" | "none";

export function Good() {
  const lab = useMotionLab();
  const [stageRef, H] = useHeight<HTMLDivElement>();
  const SH = Math.round(H * 0.8);
  const shRef = useRef(SH);
  shRef.current = SH;
  const sheetRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  const [threshold, setThreshold] = useState(0.11);
  const thrRef = useRef(threshold);
  thrRef.current = threshold;
  const [readout, setReadout] = useState<Readout | null>(null);
  const topAt = useRef(0);
  const tw = useRef(0);

  /** One writer for everything that follows the sheet: transform on the sheet, scale on the page, scrim opacity. */
  const paint = (y: number) => {
    const sh = shRef.current;
    const p = Math.max(0, Math.min(1, 1 - y / sh));
    if (sheetRef.current) sheetRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
    if (pageRef.current) pageRef.current.style.transform = `scale(${1 - 0.04 * p})`;
    if (pageRef.current) pageRef.current.style.borderRadius = `${10 * p}px`;
    if (scrimRef.current) scrimRef.current.style.opacity = String(p);
  };
  const spring = useRef<Spring | null>(null);
  if (!spring.current) spring.current = new Spring(0, fromDuration(0.4, 0), paint, () => lab.kRef.current);

  useLayoutEffect(() => {
    if (!spring.current!.running) spring.current!.set(open ? 0 : shRef.current + 20);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [SH]);
  useEffect(
    () => () => {
      spring.current?.stop();
      cancelAnimationFrame(tw.current);
    },
    [],
  );

  /** Reduced motion: direct manipulation stays, but release is a plain 200ms ease-out, no momentum. */
  const tween = (to: number, done?: () => void) => {
    cancelAnimationFrame(tw.current);
    const s = spring.current!;
    s.stop();
    const from = s.x;
    const t0 = performance.now();
    const dur = 200 * lab.kRef.current;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      s.x = from + (to - from) * e;
      paint(s.x);
      if (p < 1) tw.current = requestAnimationFrame(step);
      else done?.();
    };
    tw.current = requestAnimationFrame(step);
  };
  const settle = (nextOpen: boolean, velocity = 0) => {
    const to = nextOpen ? 0 : shRef.current + 20;
    if (nextOpen) setOpen(true);
    const done = () => {
      if (!nextOpen) setOpen(false);
    };
    if (lab.reducedRef.current) tween(to, done);
    else spring.current!.to(to, velocity, done); // hand the finger's px/s to the spring
  };

  const g = useRef<{ y0: number; t0: number; base: number; mode: Mode; samples: { y: number; t: number }[]; inContent: boolean; last: number } | null>(null);
  const h: Handlers & { begin: (y: number, t: number, inContent: boolean) => boolean } = {
    begin: (y, t, inContent) => {
      if (!open) return false;
      const sc = scrollRef.current;
      // Vaul: content that is scrolled keeps scrolling; and block dragging for 100ms after it reaches the top
      const blocked = inContent && sc && (sc.scrollTop > 0 || performance.now() - topAt.current < 100);
      cancelAnimationFrame(tw.current);
      spring.current!.stop(); // re-grab mid-flight from where it is
      g.current = { y0: y, t0: t, base: spring.current!.x, mode: blocked ? "scroll" : "pending", samples: [{ y, t }], inContent, last: y };
      return true;
    },
    start: (y, t) => h.begin(y, t, false),
    move: (y, t) => {
      const s = g.current;
      if (!s) return;
      const dy = y - s.y0;
      if (s.mode === "pending" && Math.abs(dy) > 3) s.mode = s.inContent && dy < 0 ? "scroll" : "drag";
      if (s.mode === "scroll") {
        if (scrollRef.current) scrollRef.current.scrollTop -= y - s.last;
        s.last = y;
        return;
      }
      s.last = y;
      if (s.mode !== "drag") return;
      s.samples.push({ y, t });
      while (s.samples.length > 2 && t - s.samples[0].t > 100) s.samples.shift();
      const raw = s.base + dy;
      const pos = raw >= 0 ? raw : -rubber(-raw, shRef.current); // 1:1 down, resistance up
      spring.current!.x = pos;
      paint(pos);
    },
    end: (y, t) => {
      const s = g.current;
      g.current = null;
      if (!s || s.mode !== "drag") return;
      const d = y - s.y0;
      const first = s.samples[0];
      const vRelease = ((y - first.y) / Math.max(1, t - first.t)) * 1000; // px/s over the last ~100ms
      const avg = d / Math.max(1, t - s.t0); // px/ms since pointerdown (Sonner/Vaul)
      const byDist = s.base + d > shRef.current * 0.25;
      const byVel = d > 0 && (avg > thrRef.current || vRelease > 500);
      const close = byDist || byVel;
      setReadout({ v: Math.max(Math.abs(avg), Math.abs(vRelease) / 1000), d, verdict: close ? (byVel && !byDist ? "→ thrown shut" : "→ past 25%") : "→ sprang back" });
      settle(!close, vRelease);
    },
  };
  const pd = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const inContent = !!scrollRef.current?.contains(e.target as Node);
    if (h.begin(e.clientY, e.timeStamp, inContent)) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const scripted = (dist: number, ms: number) => {
    if (!open) {
      settle(true);
      window.setTimeout(() => runGesture(h, dist, ms), 500 * lab.kRef.current);
    } else runGesture(h, dist, ms);
  };

  return (
    <Shell
      lab={lab}
      chip={
        lab.reduced ? (
          <>
            reduced: finger still drives translateY; release <i>200ms ease-out</i>, no spring
          </>
        ) : (
          <>
            <i>el.style.transform</i> · close if <i>Δ&gt;25% | v&gt;{threshold.toFixed(2)}</i> · <i>spring(.4s)</i> gets finger v
          </>
        )
      }
      controls={
        <>
          <span className="msv-flick">
            <LabButton onClick={() => scripted(60, 50)}>Flick</LabButton>
          </span>
          <LabButton onClick={() => scripted(SH * 0.4, 900)}>Slow drag</LabButton>
        </>
      }
      extra={
        <>
          <ReadoutLine r={readout} />
          <label className="msv-thr" title="Velocity threshold (px/ms)">
            <input
              className="mla__range"
              type="range"
              min={0.05}
              max={0.5}
              step={0.01}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              aria-label="Velocity threshold in px per ms"
            />
          </label>
        </>
      }
    >
      <div ref={stageRef} className="msv-stage msv-stage--good">
        <div ref={pageRef} className="msv-page msv-page--good">
          <Page onOpen={() => settle(true)} />
        </div>
        <div ref={scrimRef} className="msv-scrim" style={{ pointerEvents: open ? "auto" : "none" }} onClick={() => settle(false)} />
        <div
          ref={sheetRef}
          className="msv-sheet msv-sheet--good"
          data-open={open}
          style={{ height: SH }}
          role="dialog"
          aria-label="Comments"
          onPointerDown={pd}
          onPointerMove={(e) => h.move(e.clientY, e.timeStamp)}
          onPointerUp={(e) => h.end(e.clientY, e.timeStamp)}
          onPointerCancel={(e) => h.end(e.clientY, e.timeStamp)}
        >
          <SheetHead onClose={() => settle(false)} />
          <div
            ref={scrollRef}
            className="msv-scroll"
            onScroll={(e) => {
              if (e.currentTarget.scrollTop <= 0) topAt.current = performance.now();
            }}
          >
            <Comments />
          </div>
        </div>
      </div>
    </Shell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Flick the sheet down quickly, then try a slow 40% drag. Drag up past the top too. Turn on 5× to watch the release.",
  frame: "iphone",
};
