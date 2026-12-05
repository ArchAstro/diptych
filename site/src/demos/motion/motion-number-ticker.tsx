import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./motion-number-ticker.css";
import { Avatar } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { MoBtn, MoSeg, MoStrip, mulberry32, useMotionCtl, type MotionCtl } from "./motion-shared-b";

/* ── live data: teammates closing (and occasionally filing) issues ───── */
interface Snap {
  open: number;
  closed: number;
  review: number;
  at: number;
}
function useFeed(rateMs: number) {
  const rnd = useRef(mulberry32(42));
  const [snap, setSnap] = useState<Snap>({ open: 1284, closed: 37, review: 18, at: 0 });
  const tick = () =>
    setSnap((s) => {
      const r = rnd.current;
      const d = r() < 0.8 ? -(1 + Math.floor(r() * 6)) : 1 + Math.floor(r() * 3);
      return {
        open: s.open + d,
        closed: s.closed + (d < 0 ? -d : 0),
        review: Math.max(3, s.review + (r() < 0.5 ? -1 : 1)),
        at: performance.now(),
      };
    });
  const tickRef = useRef(tick);
  tickRef.current = tick;
  useEffect(() => {
    const id = window.setInterval(() => tickRef.current(), rateMs);
    return () => window.clearInterval(id);
  }, [rateMs]);
  const burstT = useRef<number[]>([]);
  useEffect(() => () => burstT.current.forEach((t) => window.clearTimeout(t)), []);
  const burst = () => {
    for (let i = 0; i < 10; i++) burstT.current.push(window.setTimeout(() => tickRef.current(), i * 110));
  };
  return { snap, tick: () => tickRef.current(), burst };
}

function FeedControls({ rate, setRate, onTick, onBurst }: { rate: number; setRate: (n: number) => void; onTick: () => void; onBurst: () => void }) {
  return (
    <>
      <MoSeg
        label="Every"
        value={rate}
        options={[
          [500, "0.5s"],
          [2000, "2s"],
          [5000, "5s"],
        ]}
        onChange={setRate}
      />
      <MoBtn act="tick" onClick={onTick}>
        Update now
      </MoBtn>
      <MoBtn act="burst" onClick={onBurst}>
        Burst 10 updates
      </MoBtn>
    </>
  );
}

function Shell({ children, tone, footer }: { children: ReactNode; tone: "bad" | "good"; footer: ReactNode }) {
  return (
    <div className={`motk-app motk-app--${tone}`}>
      <header className="motk-head">
        <b>Sprint dashboard</b>
        <span className="motk-live">
          <span className="motk-dot" /> Live
        </span>
        <span className="motk-avs" aria-label="6 teammates online">
          {["ada", "tomas", "priya", "sam"].map((id) => (
            <Avatar key={id} id={id} size={20} ring="#fff" />
          ))}
        </span>
      </header>
      <div className="motk-body">{children}</div>
      <footer className="motk-foot">{footer}</footer>
    </div>
  );
}

/* ───────────── Bad: proportional figures + count-up from 0 on every update ───────────── */
function CountUp({ value, dur }: { value: number; dur: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(value * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, dur]);
  return <span className="motk-prop">{shown.toLocaleString("en-US")}</span>;
}

export function Bad() {
  const ctl = useMotionCtl();
  const [rate, setRate] = useState(2000);
  const { snap, tick, burst } = useFeed(rate);
  const dur = 600 * ctl.slow;
  return (
    <div className="mob-root motk-root">
      <div className="mob-stage">
        <Shell
          tone="bad"
          footer={
            <>
              Halcyon Labs has <CountUp value={snap.open} dur={dur} /> open issues across 4 projects.
            </>
          }
        >
          <section className="motk-kpi">
            <div className="motk-label">Open issues</div>
            <div className="motk-line">
              <span className="motk-big">
                <CountUp value={snap.open} dur={dur} />
              </span>
              <span className="motk-after">open · sprint ends Fri</span>
            </div>
          </section>
          <div className="motk-row">
            <section className="motk-mini">
              <div className="motk-label">Closed today</div>
              <div className="motk-line">
                <span className="motk-med">
                  <CountUp value={snap.closed} dur={dur} />
                </span>
                <span className="motk-after">by 6 people</span>
              </div>
            </section>
            <section className="motk-mini">
              <div className="motk-label">In review</div>
              <div className="motk-line">
                <span className="motk-med">
                  <CountUp value={snap.review} dur={dur} />
                </span>
                <span className="motk-after">PRs</span>
              </div>
            </section>
          </div>
        </Shell>
      </div>
      <MoStrip ctl={ctl} tone="bad" chip="proportional-nums · count-up 0→n 600ms on every update" reducedNote="ignored">
        <FeedControls rate={rate} setRate={setRate} onTick={tick} onBurst={burst} />
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: tabular digits, only changed places roll, throttled ───────────── */
const ROLL = 400;
const CELL = 1.15; // em per digit cell

/** One decimal place. Strip holds 0–9 three times; position walks in the trend direction. */
function Digit({ d, dir, mode, dur }: { d: number; dir: number; mode: "roll" | "instant" | "fade"; dur: number }) {
  const strip = useRef<HTMLSpanElement>(null);
  const pos = useRef(10 + d);
  const prev = useRef(d);
  const settle = useRef<number | undefined>(undefined);
  const initial = useRef({ transform: `translateY(${-pos.current * CELL}em)` }); // stable: React never rewrites it
  useEffect(() => () => window.clearTimeout(settle.current), []);
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el || d === prev.current) return;
    const old = prev.current;
    prev.current = d;
    const apply = (p: number, animate: boolean) => {
      el.style.transition = animate ? `transform ${dur}ms cubic-bezier(0.2, 0, 0, 1)` : "none";
      el.style.transform = `translateY(${-p * CELL}em)`;
    };
    if (mode !== "roll") {
      pos.current = 10 + d;
      apply(pos.current, false);
      return;
    }
    const steps = dir >= 0 ? (d - old + 10) % 10 : -((old - d + 10) % 10);
    let p = pos.current + steps;
    if (p < 0 || p > 29) {
      // ran off the strip mid-flight: re-centre (rare, only under heavy interruption)
      apply(10 + old, false);
      void el.offsetHeight;
      p = 10 + old + steps;
    }
    pos.current = p;
    apply(p, true); // CSS transition retargets from the current position if one is running
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      pos.current = 10 + (((pos.current % 10) + 10) % 10);
      apply(pos.current, false);
    }, dur + 30);
  }, [d, dir, mode, dur]);
  if (mode === "fade") {
    return (
      <span className="motk-digit">
        <span key={d} className="motk-fade" style={{ animationDuration: `${dur}ms` }}>
          {d}
        </span>
      </span>
    );
  }
  return (
    <span className="motk-digit" aria-hidden>
      <span ref={strip} className="motk-strip" style={initial.current}>
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i}>{i % 10}</span>
        ))}
      </span>
    </span>
  );
}

function Roller({ value, prev, mode, dur }: { value: number; prev: number; mode: "roll" | "instant" | "fade"; dur: number }) {
  const s = String(Math.abs(value));
  const places = s.length;
  const dir = value >= prev ? 1 : -1;
  const out = [];
  for (let k = places - 1; k >= 0; k--) {
    const digit = Number(s[places - 1 - k]);
    out.push(<Digit key={`p${k}`} d={digit} dir={dir} mode={mode} dur={dur} />);
    if (k > 0 && k % 3 === 0)
      out.push(
        <span key={`c${k}`} className="motk-sep" aria-hidden>
          ,
        </span>,
      );
  }
  return (
    <span className="motk-roller" aria-label={value.toLocaleString("en-US")} role="img">
      {out}
    </span>
  );
}

/** Decide per update: roll (slow enough to read), or instant + delta chip (too fast to animate). */
function useTicker(value: number, ctl: MotionCtl) {
  const [state, setState] = useState({ value, prev: value, mode: "roll" as "roll" | "instant" | "fade" });
  const last = useRef(0);
  const [delta, setDelta] = useState<{ n: number; k: number } | null>(null);
  const deltaT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(deltaT.current), []);
  useEffect(() => {
    if (value === state.value) return;
    const now = performance.now();
    const fast = now - last.current < 1000 * ctl.slow;
    last.current = now;
    const mode = ctl.reduced ? "fade" : fast ? "instant" : "roll";
    setState((s) => ({ value, prev: s.value, mode }));
    if (fast) {
      setDelta((d) => ({ n: (d?.n ?? 0) + (value - state.value), k: (d?.k ?? 0) + 1 }));
      window.clearTimeout(deltaT.current);
      deltaT.current = window.setTimeout(() => setDelta(null), 1500 * ctl.slow);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return { ...state, delta };
}

function Live({ value, ctl, size, chip }: { value: number; ctl: MotionCtl; size: "big" | "med" | "inline"; chip?: boolean }) {
  const t = useTicker(value, ctl);
  const dur = (t.mode === "fade" ? 120 : ROLL) * ctl.slow;
  const d = t.delta?.n ?? 0;
  return (
    <span className={`motk-num motk-${size}`}>
      <Roller value={t.value} prev={t.prev} mode={t.mode} dur={dur} />
      {chip && (
        // out of flow: the chip never pushes the label around
        <span className={`motk-delta${t.delta ? " is-on" : ""}${d > 0 ? " is-up" : ""}`} aria-hidden>
          {d > 0 ? "+" : "−"}
          {Math.abs(d)}
        </span>
      )}
    </span>
  );
}

/** Screen readers get the settled value at most every 5s. */
function useThrottled(value: number, ms: number) {
  const [v, setV] = useState(value);
  const latest = useRef(value);
  latest.current = value;
  useEffect(() => {
    const id = window.setInterval(() => setV(latest.current), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return v;
}

export function Good() {
  const ctl = useMotionCtl();
  const [rate, setRate] = useState(2000);
  const { snap, tick, burst } = useFeed(rate);
  const announced = useThrottled(snap.open, 5000);
  return (
    <div className="mob-root motk-root">
      <div className="mob-stage">
        <Shell
          tone="good"
          footer={
            <>
              Halcyon Labs has <Live value={snap.open} ctl={ctl} size="inline" /> open issues across 4 projects.
            </>
          }
        >
          <section className="motk-kpi">
            <div className="motk-label">Open issues</div>
            <div className="motk-line">
              <span className="motk-big">
                <Live value={snap.open} ctl={ctl} size="big" chip />
              </span>
              <span className="motk-after">open · sprint ends Fri</span>
            </div>
          </section>
          <div className="motk-row">
            <section className="motk-mini">
              <div className="motk-label">Closed today</div>
              <div className="motk-line">
                <span className="motk-med">
                  <Live value={snap.closed} ctl={ctl} size="med" />
                </span>
                <span className="motk-after">by 6 people</span>
              </div>
            </section>
            <section className="motk-mini">
              <div className="motk-label">In review</div>
              <div className="motk-line">
                <span className="motk-med">
                  <Live value={snap.review} ctl={ctl} size="med" />
                </span>
                <span className="motk-after">PRs</span>
              </div>
            </section>
          </div>
          <div className="mob-sr" aria-live="polite">
            {announced.toLocaleString("en-US")} open issues
          </div>
        </Shell>
      </div>
      <MoStrip ctl={ctl} tone="good" chip="tabular-nums · per-digit translateY 400ms (0.2,0,0,1) · >1/s → instant + delta">
        <FeedControls rate={rate} setRate={setRate} onTick={tick} onBurst={burst} />
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Watch the words after each number, then switch to 0.5s or hit Burst. Only the Good counter stays readable.",
  height: 440,
};
