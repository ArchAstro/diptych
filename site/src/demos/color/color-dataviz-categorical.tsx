import { useState } from "react";
import "./color-dataviz-categorical.css";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { contrast, deltaE, fmtRatio, rgbToHex, simulate, type Cvd } from "./color-shared";
import { CVD_OPTIONS, DemoStrip, Meter, Seg, StripToggle, useCvd, useWidth } from "./color-shared-ui";

const TEAMS = ["Platform", "Billing", "Mobile", "Growth", "Infra", "Support"];
const N = 12;
/** Deterministic, plausible request volumes (k req/h). */
const SERIES = TEAMS.map((_, s) =>
  Array.from({ length: N }, (_, i) => {
    const base = [58, 44, 34, 25, 16, 8][s];
    return Math.max(2, base + Math.sin(i * 0.8 + s * 1.7) * 5 + (i * (s % 2 ? 0.6 : -0.3)) + Math.cos(i * 1.9 + s) * 2);
  }),
);
const MAX = 72;

const RAINBOW = ["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff"];
const OKABE = ["#0072B2", "#E69F00", "#009E73", "#CC79A7", "#D55E00", "#56B4E9"];
const SEQ = ["#edf5ff", "#d0e2ff", "#a6c8ff", "#78a9ff", "#4589ff", "#0f62fe", "#0043ce", "#002d9c", "#001d6c", "#001141"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** p95 latency 0..1 by day × hour: busy weekday afternoons, one bad Thursday spike. */
const HEAT = DAYS.map((_, d) =>
  Array.from({ length: 24 }, (_, h) => {
    const work = d < 5 ? Math.exp(-((h - 14) ** 2) / 18) : 0.25 * Math.exp(-((h - 13) ** 2) / 30);
    const spike = d === 3 && h >= 16 && h <= 18 ? 0.35 : 0;
    return Math.min(1, 0.08 + 0.62 * work + spike + ((d * 7 + h * 3) % 5) * 0.015);
  }),
);
const jet = (t: number) => {
  const c = (v: number) => Math.min(1, Math.max(0, v));
  return rgbToHex([c(1.5 - Math.abs(4 * t - 3)), c(1.5 - Math.abs(4 * t - 2)), c(1.5 - Math.abs(4 * t - 1))]);
};

function Marker({ i, x, y, color, r = 3.6 }: { i: number; x: number; y: number; color: string; r?: number }) {
  const p = { fill: color, stroke: "var(--dv-card)", strokeWidth: 1.2 };
  switch (i) {
    case 0:
      return <circle cx={x} cy={y} r={r} {...p} />;
    case 1:
      return <path d={`M${x} ${y - r - 0.6}L${x + r + 0.4} ${y + r * 0.8}L${x - r - 0.4} ${y + r * 0.8}Z`} {...p} />;
    case 2:
      return <rect x={x - r * 0.85} y={y - r * 0.85} width={r * 1.7} height={r * 1.7} {...p} />;
    case 3:
      return <path d={`M${x} ${y - r - 0.6}L${x + r} ${y}L${x} ${y + r + 0.6}L${x - r} ${y}Z`} {...p} />;
    case 4:
      return <path d={`M${x} ${y + r + 0.6}L${x + r + 0.4} ${y - r * 0.8}L${x - r - 0.4} ${y - r * 0.8}Z`} {...p} />;
    default:
      return <path d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} stroke={color} strokeWidth={2.4} strokeLinecap="round" />;
  }
}

function Lines({ good }: { good: boolean }) {
  const [ref, w] = useWidth<HTMLDivElement>(480);
  const [hover, setHover] = useState<number | null>(null);
  const h = 170;
  const padR = good ? 66 : 8;
  const x = (i: number) => 28 + (i * (w - 28 - padR)) / (N - 1);
  const y = (v: number) => 8 + (1 - v / MAX) * (h - 26);
  const colors = good ? OKABE : RAINBOW;
  // direct labels: keep at least 12px apart
  const ends = SERIES.map((s, i) => ({ i, y: y(s[N - 1]) })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) ends[k].y = Math.max(ends[k].y, ends[k - 1].y + 12);
  return (
    <div ref={ref} className="dv-lines">
      {!good && (
        <div className="dv-legendbox">
          {TEAMS.map((t, i) => (
            <span key={t}>
              <i style={{ background: RAINBOW[i] }} />
              {t}
            </span>
          ))}
        </div>
      )}
      <svg width={w} height={h} role="img" aria-label="Requests per team, last 12 hours" onPointerLeave={() => setHover(null)}>
        {[0, 20, 40, 60].map((v) => (
          <g key={v}>
            <line x1={28} x2={w - padR} y1={y(v)} y2={y(v)} className="dv-grid" />
            <text x={22} y={y(v) + 3} className="dv-axis" textAnchor="end">
              {v}k
            </text>
          </g>
        ))}
        {SERIES.map((s, si) => {
          const dim = good && hover !== null && hover !== si;
          return (
            <g key={si} className="dv-series" style={{ opacity: dim ? 0.2 : 1 }} onPointerEnter={() => good && setHover(si)}>
              <path
                d={s.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={colors[si]}
                strokeWidth={good ? 2 : 1.5}
                strokeLinejoin="round"
              />
              {good && (
                <>
                  <path d={s.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ")} fill="none" stroke="transparent" strokeWidth={12} />
                  {s.map((v, i) => (i % 3 === 2 || i === N - 1 ? <Marker key={i} i={si} x={x(i)} y={y(v)} color={colors[si]} /> : null))}
                </>
              )}
            </g>
          );
        })}
        {good &&
          ends.map((e) => (
            <text
              key={e.i}
              x={w - padR + 8}
              y={e.y + 3.5}
              className="dv-direct"
              style={{ fill: OKABE[e.i], opacity: hover !== null && hover !== e.i ? 0.25 : 1 }}
              onPointerEnter={() => setHover(e.i)}
            >
              {TEAMS[e.i]}
            </text>
          ))}
      </svg>
    </div>
  );
}

function Heat({ good, dark }: { good: boolean; dark: boolean }) {
  const [ref, w] = useWidth<HTMLDivElement>(480);
  const cw = (w - 30) / 24;
  const ch = 13;
  const color = (t: number) => {
    if (!good) return jet(t);
    const idx = Math.min(9, Math.floor(t * 10));
    return dark ? SEQ[9 - idx] : SEQ[idx];
  };
  return (
    <div ref={ref} className="dv-heat">
      <svg width={w} height={DAYS.length * ch + 16} role="img" aria-label="p95 latency by day and hour">
        {DAYS.map((d, di) => (
          <g key={d}>
            <text x={0} y={di * ch + ch - 3} className="dv-axis">
              {d}
            </text>
            {HEAT[di].map((v, hi) => (
              <rect key={hi} x={30 + hi * cw} y={di * ch} width={cw - (good ? 1 : 0)} height={ch - (good ? 1 : 0)} rx={good ? 1.5 : 0} fill={color(v)}>
                <title>{`${d} ${hi}:00 · p95 ${Math.round(80 + v * 620)} ms`}</title>
              </rect>
            ))}
          </g>
        ))}
        {[0, 6, 12, 18].map((hh) => (
          <text key={hh} x={30 + hh * cw} y={DAYS.length * ch + 12} className="dv-axis">
            {hh}:00
          </text>
        ))}
      </svg>
      <div className="dv-scale">
        <span>80 ms</span>
        <span
          className="dv-scale__bar"
          style={{
            background: good
              ? `linear-gradient(to right, ${(dark ? [...SEQ].reverse() : SEQ).map((c, i) => `${c} ${i * 10}% ${(i + 1) * 10}%`).join(", ")})`
              : `linear-gradient(to right, ${Array.from({ length: 9 }, (_, i) => jet(i / 8)).join(", ")})`,
          }}
        />
        <span>700 ms</span>
      </div>
    </div>
  );
}

function worstPair(colors: string[], mode: Cvd) {
  let best = { d: Infinity, a: 0, b: 1 };
  for (let a = 0; a < colors.length; a++)
    for (let b = a + 1; b < colors.length; b++) {
      const d = deltaE(simulate(colors[a], mode), simulate(colors[b], mode));
      if (d < best.d) best = { d, a, b };
    }
  return best;
}

function Board({ good }: { good: boolean }) {
  const [mode, setMode] = useState<Cvd>("none");
  const [dark, setDark] = useState(false);
  const cvd = useCvd();
  const colors = good ? OKABE : RAINBOW;
  const wp = worstPair(colors, mode);
  const minC = Math.min(...colors.map((c) => contrast(c, dark && good ? "#13161c" : "#ffffff")));
  return (
    <div className="dv-root">
      {cvd.defs}
      <div className={`dv-main ${dark && good ? "dv-dark" : ""}`} style={cvd.style(mode)}>
        <section className="dv-card">
          <div className="dv-card__head">
            <h3>Requests per team</h3>
            <span className="dv-sub">last 12 h</span>
          </div>
          <Lines good={good} />
        </section>
        <section className="dv-card">
          <div className="dv-card__head">
            <h3>p95 latency</h3>
            <span className="dv-sub">by hour · last 7 days</span>
          </div>
          <Heat good={good} dark={dark} />
        </section>
      </div>
      {!good && mode !== "none" && (
        <Note tone="bad">
          {TEAMS[wp.a]} and {TEAMS[wp.b]} now look alike (ΔE {wp.d.toFixed(0)}), and the legend can’t tell you which is which.
        </Note>
      )}
      {good && mode !== "none" && <Note tone="good">Hues get closer, but each line keeps its marker and its name at the end.</Note>}
      <DemoStrip>
        <Seg label="Simulate" value={mode} onChange={setMode} options={CVD_OPTIONS} />
        {good && (
          <StripToggle on={dark} onChange={setDark}>
            Dark
          </StripToggle>
        )}
        <Meter tone={wp.d < 10 ? "bad" : "neutral"}>
          Closest pair ΔE {wp.d.toFixed(0)} · weakest line {fmtRatio(minC)}:1
        </Meter>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Board good={false} />;
}
export function Good() {
  return <Board good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Hover a team in Good, then simulate Deuteranopia on both and try to follow Platform vs Mobile.",
  height: 480,
};
