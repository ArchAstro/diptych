import { useEffect, useRef, useState } from "react";
import "./motion-remote-cursors.css";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { MoSeg, MoStrip, MoToggle, Spring, fromDuration, mulberry32, useMotionCtl, type MotionCtl } from "./motion-shared-b";

/* ── the whiteboard ─────────────────────────────────────────────────── */
const NOTES = [
  { x: 0.06, y: 0.1, w: 0.2, text: "Billing v2 risks", hue: 85 },
  { x: 0.34, y: 0.06, w: 0.22, text: "Launch checklist", hue: 155 },
  { x: 0.66, y: 0.14, w: 0.24, text: "Proration edge cases", hue: 25 },
  { x: 0.12, y: 0.52, w: 0.22, text: "SSO rollout plan", hue: 263 },
  { x: 0.44, y: 0.46, w: 0.2, text: "Dunning emails", hue: 330 },
  { x: 0.72, y: 0.56, w: 0.2, text: "Q1 OKRs", hue: 200 },
];
const WHO = ["ada", "tomas", "priya", "sam"] as const;

/* ── scripted human motion: move between notes, dwell, circle, idle ── */
type Seg = { t0: number; t1: number; ax: number; ay: number; bx: number; by: number; kind: "move" | "dwell" | "circle" };
function schedule(seed: number, idler: boolean): Seg[] {
  const r = mulberry32(seed);
  const segs: Seg[] = [];
  let t = 0;
  let x = 0.2 + r() * 0.6;
  let y = 0.2 + r() * 0.6;
  while (t < 900) {
    const n = NOTES[Math.floor(r() * NOTES.length)];
    const bx = n.x + n.w * (0.2 + r() * 0.7);
    const by = n.y + 0.04 + r() * 0.16;
    const dur = 0.5 + Math.hypot(bx - x, by - y) * 1.6 + r() * 0.3;
    segs.push({ t0: t, t1: t + dur, ax: x, ay: y, bx, by, kind: "move" });
    t += dur;
    x = bx;
    y = by;
    const roll = r();
    if (roll < 0.3) {
      segs.push({ t0: t, t1: t + 1.4, ax: x, ay: y, bx: x, by: y, kind: "circle" });
      t += 1.4;
    }
    const dwell = idler && roll > 0.55 ? 3.6 + r() * 1.5 : 0.25 + r() * 1.1;
    segs.push({ t0: t, t1: t + dwell, ax: x, ay: y, bx: x, by: y, kind: "dwell" });
    t += dwell;
  }
  return segs;
}
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
function truePos(segs: Seg[], t: number, hint: { i: number }): [number, number] {
  let i = hint.i;
  while (i < segs.length - 1 && segs[i].t1 < t) i++;
  while (i > 0 && segs[i].t0 > t) i--;
  hint.i = i;
  const s = segs[i];
  const k = Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)));
  if (s.kind === "move") {
    const e = easeInOut(k);
    // slight arc, like a wrist
    const bow = Math.sin(k * Math.PI) * 0.03;
    return [s.ax + (s.bx - s.ax) * e - bow * (s.by - s.ay) * 4, s.ay + (s.by - s.ay) * e + bow * (s.bx - s.ax) * 4];
  }
  if (s.kind === "circle") {
    const a = k * Math.PI * 2 * 1.5;
    return [s.ax + Math.sin(a) * 0.05, s.ay - (1 - Math.cos(a)) * 0.05];
  }
  return [s.ax, s.ay];
}

/* ── one simulation per pane: network packets → renderer ─────────── */
type Mode = "teleport" | "ease" | "linear" | "spring" | "spline";
interface Opts {
  rateHz: number;
  jitter: boolean;
  packets: boolean;
  mode: Mode;
}
interface Cur {
  el: HTMLDivElement;
  segs: Seg[];
  hint: { i: number };
  nextSend: number;
  buf: { t: number; x: number; y: number }[];
  sx: Spring;
  sy: Spring;
  lastMove: number;
  idle: boolean;
}

function useBoard(ctl: MotionCtl, opts: Opts) {
  const boardRef = useRef<HTMLDivElement>(null);
  const curEls = useRef<(HTMLDivElement | null)[]>([]);
  const dotLayer = useRef<HTMLDivElement>(null);
  const live = useRef({ ctl, opts });
  live.current = { ctl, opts };

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const rnd = mulberry32(7);
    let W = board.clientWidth;
    let H = board.clientHeight;
    const ro = new ResizeObserver(() => {
      W = board.clientWidth;
      H = board.clientHeight;
    });
    ro.observe(board);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); // pause off-screen
    io.observe(board);

    const curs: Cur[] = WHO.map((id, i) => ({
      el: curEls.current[i]!,
      segs: schedule(100 + i * 31, id === "sam"),
      hint: { i: 0 },
      nextSend: 0,
      buf: [],
      sx: new Spring(0, fromDuration(0.15, 0)),
      sy: new Spring(0, fromDuration(0.15, 0)),
      lastMove: 0,
      idle: false,
    }));
    let sim = 0.2;
    let last = performance.now();
    let raf = 0;
    let lastMode: Mode | null = null;

    const place = (c: Cur, x: number, y: number, how: "pos" | "xf") => {
      if (how === "pos") {
        c.el.style.left = `${x}px`; // layout property: what the Bad pane does
        c.el.style.top = `${y}px`;
      } else c.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const dot = (x: number, y: number, color: string) => {
      const layer = dotLayer.current;
      if (!layer || layer.childElementCount > 120) return;
      const d = document.createElement("span");
      d.className = "morc-dot";
      d.style.transform = `translate(${x}px, ${y}px)`;
      d.style.background = color;
      layer.appendChild(d);
      window.setTimeout(() => d.remove(), 1200 * live.current.ctl.slow);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const { ctl: c, opts: o } = live.current;
      const dtReal = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const dt = dtReal / c.slow; // slow-mo slows the whole world, network included
      sim += dt;
      const interval = 1 / o.rateHz;
      let mode = o.mode;
      if (c.reduced && (mode === "spring" || mode === "spline")) mode = "linear"; // no overshoot under reduced motion
      if (mode !== lastMode) {
        curs.forEach((cu) => {
          cu.el.style.transition = "";
          cu.el.style.transform = "";
          cu.el.style.left = "0px";
          cu.el.style.top = "0px";
          cu.buf = [];
        });
        lastMode = mode;
      }

      curs.forEach((cu, i) => {
        // network: send a sample of the true position at the throttled rate (+ jitter)
        if (sim >= cu.nextSend) {
          const [nx, ny] = truePos(cu.segs, sim, cu.hint);
          const x = nx * W;
          const y = ny * H;
          const prev = cu.buf[cu.buf.length - 1];
          if (!prev || Math.hypot(prev.x - x, prev.y - y) > 1) cu.lastMove = sim;
          cu.buf.push({ t: sim, x, y });
          if (cu.buf.length > 8) cu.buf.shift();
          cu.nextSend = sim + interval + (o.jitter ? (rnd() - 0.5) * 0.04 : 0);
          if (o.packets) dot(x, y, `oklch(0.6 0.17 ${person(WHO[i]).hue})`);
          if (mode === "teleport") {
            cu.el.style.transition = "none";
            place(cu, x, y, "pos");
          } else if (mode === "ease") {
            cu.el.style.transition = !prev ? "none" : `left ${1000 * c.slow}ms ease-in-out, top ${1000 * c.slow}ms ease-in-out`;
            place(cu, x, y, "pos");
          } else if (mode === "linear") {
            // linear, matched to the packet interval: one segment ends as the next begins
            cu.el.style.transition = prev ? `transform ${Math.round(interval * 1000 * c.slow)}ms linear` : "none";
            place(cu, x, y, "xf");
          } else if (mode === "spring") {
            if (!prev) {
              cu.sx.x = x;
              cu.sy.x = y;
            }
            cu.sx.target = x;
            cu.sy.target = y;
          }
        }
        if (mode === "spring") {
          cu.el.style.transition = "none";
          place(cu, cu.sx.step(dt), cu.sy.step(dt), "xf");
        } else if (mode === "spline") {
          cu.el.style.transition = "none";
          const p = splineAt(cu.buf, sim - interval); // render one interval behind
          if (p) place(cu, p[0], p[1], "xf");
        }
        const idle = sim - cu.lastMove > 3;
        if (idle !== cu.idle) {
          cu.idle = idle;
          cu.el.dataset.idle = idle ? "true" : "false";
        }
      });
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  return { boardRef, curEls, dotLayer };
}

/** Catmull-Rom through buffered packets (perfect-cursors-style), sampled at time t. */
function splineAt(buf: { t: number; x: number; y: number }[], t: number): [number, number] | null {
  const n = buf.length;
  if (!n) return null;
  if (t <= buf[0].t) return [buf[0].x, buf[0].y];
  let i = n - 2;
  while (i > 0 && buf[i].t > t) i--;
  if (i < 0 || t >= buf[n - 1].t) return [buf[n - 1].x, buf[n - 1].y];
  const p0 = buf[Math.max(0, i - 1)];
  const p1 = buf[i];
  const p2 = buf[i + 1];
  const p3 = buf[Math.min(n - 1, i + 2)];
  const u = (t - p1.t) / Math.max(1e-6, p2.t - p1.t);
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return [cr(p0.x, p1.x, p2.x, p3.x), cr(p0.y, p1.y, p2.y, p3.y)];
}

function Board({ ctl, opts, tone }: { ctl: MotionCtl; opts: Opts; tone: "bad" | "good" }) {
  const { boardRef, curEls, dotLayer } = useBoard(ctl, opts);
  return (
    <div className={`morc-board morc-board--${tone}`} ref={boardRef} aria-label="Whiteboard with 4 collaborators">
      {NOTES.map((n) => (
        <div
          key={n.text}
          className="morc-note"
          style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%`, width: `${n.w * 100}%`, background: `oklch(0.95 0.06 ${n.hue})` }}
        >
          {n.text}
        </div>
      ))}
      <div className="morc-dots" ref={dotLayer} aria-hidden />
      {WHO.map((id, i) => {
        const p = person(id);
        const color = `oklch(0.6 0.17 ${p.hue})`;
        return (
          <div key={id} className={`morc-cur morc-cur--${tone}`} ref={(el) => void (curEls.current[i] = el)} aria-hidden>
            <span className="morc-cur__in">
            <svg width="16" height="18" viewBox="0 0 16 18">
              <path d="M1 1 L1 15 L5 11.5 L8 17 L10.5 15.8 L7.6 10.4 L13 10 Z" fill={color} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <span className="morc-name" style={{ background: color }}>
              {p.name.split(" ")[0]}
            </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

const RATES: [number, string][] = [
  [1, "1Hz"],
  [4, "4Hz"],
  [12.5, "12.5Hz"],
];

/* ───────────── Bad: apply each packet to left/top (teleport), or ease 1s per packet ───────────── */
export function Bad() {
  const ctl = useMotionCtl();
  const [rate, setRate] = useState(1);
  const [ease, setEase] = useState(false);
  const [jitter, setJitter] = useState(true);
  const [packets, setPackets] = useState(false);
  return (
    <div className="mob-root morc-root">
      <div className="mob-stage">
        <Board ctl={ctl} tone="bad" opts={{ rateHz: rate, jitter, packets, mode: ease ? "ease" : "teleport" }} />
        <div className="morc-readout">
          {rate}Hz · {ease ? "transition: left/top 1s ease-in-out" : "style.left/top per packet"}
        </div>
      </div>
      <MoStrip
        ctl={ctl}
        tone="bad"
        chip={ease ? "el.style.left/top + transition 1s ease-in-out (stop-start, 1s behind)" : "el.style.left = x; el.style.top = y  // per packet"}
        reducedNote="ignored"
      >
        <MoSeg label="Rate" value={rate} options={RATES} onChange={setRate} />
        <MoToggle on={ease} onChange={setEase}>
          + ease 1s
        </MoToggle>
        <MoToggle on={jitter} onChange={setJitter}>
          Jitter ±20ms
        </MoToggle>
        <MoToggle on={packets} onChange={setPackets}>
          Show packets
        </MoToggle>
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: ~80ms packets, transform + interpolation (3 modes) ───────────── */
const CHIP: Record<string, string> = {
  linear: "transform + transition: <interval>ms linear",
  spring: "2 springs (x, y) · duration .15s, bounce 0 · transform",
  spline: "Catmull-Rom through buffered packets · 1 interval behind",
};
export function Good() {
  const ctl = useMotionCtl();
  const [rate, setRate] = useState(12.5);
  const [mode, setMode] = useState<"linear" | "spring" | "spline">("linear");
  const [jitter, setJitter] = useState(true);
  const [packets, setPackets] = useState(false);
  const eff = ctl.reduced ? "linear" : mode;
  return (
    <div className="mob-root morc-root">
      <div className="mob-stage">
        <Board ctl={ctl} tone="good" opts={{ rateHz: rate, jitter, packets, mode }} />
        <div className="morc-readout">
          {rate}Hz · {eff}
          {ctl.reduced && mode !== "linear" ? " (reduced: no spring/spline overshoot)" : ""} · idle 3s → 40%
        </div>
      </div>
      <MoStrip ctl={ctl} tone="good" chip={CHIP[eff]}>
        <MoSeg
          label="Mode"
          value={mode}
          options={[
            ["linear", "Linear"],
            ["spring", "Spring"],
            ["spline", "Spline"],
          ]}
          onChange={setMode}
        />
        <MoSeg label="Rate" value={rate} options={RATES} onChange={setRate} />
        <MoToggle on={jitter} onChange={setJitter}>
          Jitter
        </MoToggle>
        <MoToggle on={packets} onChange={setPackets}>
          Show packets
        </MoToggle>
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Follow one teammate’s cursor. Turn on Show packets, then try Spring and Spline, and drop Good to 1Hz.",
  height: 480,
};
