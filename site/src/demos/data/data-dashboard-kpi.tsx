import "./data-dashboard-kpi.css";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";

/* ── data ─────────────────────────────────────────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LY_DEC = { mrr: 612.2, cust: 4180, churn: 2.7, net: 11.3 };

type MetricId = "mrr" | "cust" | "churn" | "net";
interface Metric {
  id: MetricId;
  label: string;
  series: number[];
  target: number;
  fmt: (v: number) => string;
  /** true when a higher value is bad (churn) */
  invert?: boolean;
  /** show delta in absolute points instead of % */
  points?: boolean;
}

const fmtK = (v: number) => `$${v.toFixed(1)}K`;
const METRICS: Metric[] = [
  { id: "mrr", label: "MRR", series: [612, 624, 641, 650, 662, 671, 683, 690, 702, 711, 706.8, 736.5], target: 740, fmt: fmtK },
  {
    id: "cust",
    label: "Active customers",
    series: [4210, 4260, 4335, 4390, 4440, 4502, 4560, 4601, 4655, 4712, 4727, 4812],
    target: 4800,
    fmt: (v) => v.toLocaleString("en-US"),
  },
  {
    id: "churn",
    label: "Churn",
    series: [2.6, 2.5, 2.4, 2.4, 2.3, 2.2, 2.2, 2.1, 2.0, 1.9, 1.9, 2.1],
    target: 2.0,
    fmt: (v) => `${v.toFixed(1)}%`,
    invert: true,
    points: true,
  },
  { id: "net", label: "Net new MRR", series: [14.1, 12.0, 17.2, 9.4, 12.1, 9.3, 12.0, 7.4, 12.1, 9.1, 30.8, 29.8], target: 25, fmt: fmtK },
];

const BY_PLAN = [
  { plan: "Business", v: 12.4 },
  { plan: "Team", v: 8.1 },
  { plan: "Enterprise", v: 6.9 },
  { plan: "Starter", v: 2.4 },
];

type Compare = "month" | "year";
function delta(m: Metric, cmp: Compare) {
  const cur = m.series[11];
  const prev = cmp === "month" ? m.series[10] : MONTHS_LY_DEC[m.id];
  const diff = m.points ? cur - prev : ((cur - prev) / prev) * 100;
  const up = diff >= 0;
  const good = m.invert ? !up : up;
  const txt = m.points ? `${Math.abs(diff).toFixed(1)} pts` : `${Math.abs(diff).toFixed(1)}%`;
  return { up, good, txt };
}

/* ── colour-blind simulation (deuteranopia, Machado 2009) ─── */

function CvdFilter({ id }: { id: string }) {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id={id} colorInterpolationFilters="linearRGB">
        <feColorMatrix
          type="matrix"
          values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
        />
      </filter>
    </svg>
  );
}

function Controls({ cvd, setCvd }: { cvd: boolean; setCvd: (b: boolean) => void }) {
  return (
    <div className="dkp-ctl" aria-label="Demo controls">
      <span className="dkp-ctl__label">Simulate</span>
      <label className="dkp-ctl__check">
        <input type="checkbox" checked={cvd} onChange={(e) => setCvd(e.target.checked)} />
        Red-green colour blindness
      </label>
    </div>
  );
}

function Frame({ children, header }: { children: ReactNode; header: ReactNode }) {
  const fid = `dkp-cvd-${useId().replace(/:/g, "")}`;
  const [cvd, setCvd] = useState(false);
  return (
    <div className="dkp-root">
      <CvdFilter id={fid} />
      <Controls cvd={cvd} setCvd={setCvd} />
      <div className="dkp-page" style={cvd ? { filter: `url(#${fid})` } : undefined}>
        <header className="dkp-head">{header}</header>
        <div className="dkp-body">{children}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────── BAD ─────────────────────────── */

const RAINBOW = ["#e53935", "#fdd835", "#43a047", "#1e88e5"];

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const;
}
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x0, y0] = polar(cx, cy, r, from);
  const [x1, y1] = polar(cx, cy, r, to);
  return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
}

function Gauge({ label, value, frac, delta, deltaColor }: { label: string; value: string; frac: number; delta: string; deltaColor: string }) {
  const gid = useId().replace(/:/g, "");
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 120);
    return () => window.clearTimeout(t);
  }, []);
  const angle = 180 - (on ? frac : 0) * 180;
  return (
    <div className="dkp-gauge">
      <div className="dkp-gauge__label">{label}</div>
      <svg viewBox="0 0 120 72" className="dkp-gauge__svg" aria-hidden>
        <defs>
          <linearGradient id={`c${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fdfdfd" />
            <stop offset="0.45" stopColor="#9aa1ab" />
            <stop offset="0.55" stopColor="#e9ebee" />
            <stop offset="1" stopColor="#6b7280" />
          </linearGradient>
          <radialGradient id={`f${gid}`} cx="0.5" cy="0.9" r="0.9">
            <stop offset="0" stopColor="#3b3f46" />
            <stop offset="1" stopColor="#111318" />
          </radialGradient>
        </defs>
        <path d={`${arc(60, 62, 54, 180, 0)} Z`} fill={`url(#f${gid})`} />
        <path d={arc(60, 62, 54, 180, 0)} fill="none" stroke={`url(#c${gid})`} strokeWidth="7" />
        <path d={arc(60, 62, 44, 180, 120)} fill="none" stroke="#e53935" strokeWidth="7" />
        <path d={arc(60, 62, 44, 120, 60)} fill="none" stroke="#fdd835" strokeWidth="7" />
        <path d={arc(60, 62, 44, 60, 0)} fill="none" stroke="#43a047" strokeWidth="7" />
        {Array.from({ length: 11 }, (_, i) => {
          const [x0, y0] = polar(60, 62, 36, 180 - i * 18);
          const [x1, y1] = polar(60, 62, 31, 180 - i * 18);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#cfd3d9" strokeWidth="1" />;
        })}
        <g className="dkp-gauge__needle" style={{ transform: `rotate(${-angle + 180}deg)` }}>
          <path d="M60,59.5 L18,62 L60,64.5 Z" fill="#ff5a36" />
        </g>
        <circle cx="60" cy="62" r="5" fill={`url(#c${gid})`} stroke="#555" strokeWidth="0.6" />
      </svg>
      <div className="dkp-gauge__value">{value}</div>
      <div className="dkp-gauge__delta" style={{ color: deltaColor }}>
        {delta}
      </div>
    </div>
  );
}

function Pie3D() {
  const total = BY_PLAN.reduce((s, p) => s + p.v, 0);
  const order = ["Starter", "Team", "Business", "Enterprise"];
  const slices = order.map((plan, i) => ({ plan, v: BY_PLAN.find((p) => p.plan === plan)!.v, color: RAINBOW[i] }));
  const cx = 70;
  const cy = 42;
  const rx = 62;
  const ry = 30;
  const depth = 12;
  const [hover, setHover] = useState<string | null>(null);
  let a = -Math.PI / 2 + 0.6;
  const wedges = slices.map((s) => {
    const a0 = a;
    const a1 = a + (s.v / total) * Math.PI * 2;
    a = a1;
    return { ...s, a0, a1 };
  });
  const wedge = (a0: number, a1: number, dy: number) => {
    const x0 = cx + rx * Math.cos(a0);
    const y0 = cy + dy + ry * Math.sin(a0);
    const x1 = cx + rx * Math.cos(a1);
    const y1 = cy + dy + ry * Math.sin(a1);
    return `M${cx},${cy + dy} L${x0},${y0} A${rx},${ry} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
  };
  return (
    <div className="dkp-pie">
      <svg viewBox="0 0 140 90" className="dkp-pie__svg" aria-hidden>
        {Array.from({ length: depth }, (_, k) => depth - k).map((dy) =>
          wedges.map((w) => <path key={`${w.plan}${dy}`} d={wedge(w.a0, w.a1, dy)} fill={w.color} style={{ filter: "brightness(0.62)" }} />),
        )}
        {wedges.map((w) => (
          <path
            key={w.plan}
            d={wedge(w.a0, w.a1, 0)}
            fill={w.color}
            stroke="#fff"
            strokeWidth="0.4"
            onPointerEnter={() => setHover(w.plan)}
            onPointerLeave={() => setHover(null)}
          />
        ))}
        <ellipse cx={cx - 18} cy={cy - 12} rx="26" ry="8" fill="#fff" opacity="0.22" />
      </svg>
      <ul className="dkp-legend">
        {slices.map((s) => (
          <li key={s.plan}>
            <span style={{ background: s.color }} />
            {s.plan}
          </li>
        ))}
      </ul>
      {hover && <div className="dkp-pie__tip">{hover}</div>}
    </div>
  );
}

function StackedArea() {
  const shares = [0.12, 0.28, 0.38, 0.22];
  const mrr = METRICS[0].series;
  const max = 760;
  let lower = mrr.map(() => 0);
  const layers = shares.map((sh, li) => {
    const upper = mrr.map((v, i) => lower[i] + v * (sh + Math.sin(i + li) * 0.015));
    const top = upper.map((v, i) => `${(i / 11) * 100},${50 - (v / max) * 50}`);
    const bot = lower.map((v, i) => `${(i / 11) * 100},${50 - (v / max) * 50}`).reverse();
    lower = upper;
    return { d: `M${top.join(" L")} L${bot.join(" L")} Z`, color: RAINBOW[li] };
  });
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="dkp-area" aria-hidden>
      {layers.map((l, i) => (
        <path key={i} d={l.d} fill={l.color} opacity="0.85" />
      ))}
    </svg>
  );
}

export function Bad() {
  return (
    <Frame header={<h3>Overview</h3>}>
      <div className="dkp-gauges">
        <Gauge label="MRR" value="$736,502.18" frac={0.74} delta="4.2%" deltaColor="#2e9d3a" />
        <Gauge label="Active Customers" value="4,812" frac={0.62} delta="1.8%" deltaColor="#2e9d3a" />
        <Gauge label="Churn" value="2.13847%" frac={0.21} delta="0.2%" deltaColor="#2e9d3a" />
        <Gauge label="Net New MRR" value="$29,814.07" frac={0.48} delta="3.2%" deltaColor="#d32f2f" />
      </div>
      <div className="dkp-row2">
        <section className="dk-card dkp-card">
          <h4 className="dkp-card__title">Net New MRR by Plan</h4>
          <Pie3D />
        </section>
        <section className="dk-card dkp-card">
          <h4 className="dkp-card__title">MRR Trend by Plan</h4>
          <StackedArea />
          <ul className="dkp-legend dkp-legend--row">
            {["Starter", "Team", "Business", "Enterprise"].map((p, i) => (
              <li key={p}>
                <span style={{ background: RAINBOW[i] }} />
                {p}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

const PERIODS = [
  { n: 12, label: "Last 12 months" },
  { n: 6, label: "Last 6 months" },
  { n: 3, label: "Last 3 months" },
];

function Sparkline({ data, target, good }: { data: number[]; target: number; good: boolean }) {
  const lo = Math.min(...data, target);
  const hi = Math.max(...data, target);
  const pad = (hi - lo) * 0.12 || 1;
  const y = (v: number) => 24 - ((v - lo + pad) / (hi - lo + pad * 2)) * 24;
  const x = (i: number) => (i / (data.length - 1)) * 100;
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="dkp-spark" aria-hidden>
      <line x1="0" x2="100" y1={y(target)} y2={y(target)} className="dkp-target" vectorEffect="non-scaling-stroke" />
      <path d={d} fill="none" stroke={good ? "var(--dk-ink-2)" : "var(--dk-ink-2)"} strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function Tile({ m, n, cmp, onOpen }: { m: Metric; n: number; cmp: Compare; onOpen: () => void }) {
  const d = delta(m, cmp);
  return (
    <button className="dk-card dkp-tile" onClick={onOpen} aria-label={`${m.label}: ${m.fmt(m.series[11])}. Open table`}>
      <span className="dkp-tile__label">
        {m.label}
        <Icon name="chevron-right" size={13} className="dkp-tile__chev" />
      </span>
      <span className="dkp-tile__value">{m.fmt(m.series[11])}</span>
      <span className={`dkp-tile__delta ${d.good ? "is-good" : "is-bad"}`}>
        {d.up ? "▲" : "▼"} {d.txt}
        <span className="dkp-tile__vs">{cmp === "month" ? "vs last month" : "vs Dec 2025"}</span>
      </span>
      <Sparkline data={m.series.slice(12 - n)} target={m.target} good={d.good} />
    </button>
  );
}

function PlanBars() {
  const max = Math.max(...BY_PLAN.map((p) => p.v));
  return (
    <div className="dkp-bars" role="list">
      {BY_PLAN.map((p) => (
        <div key={p.plan} className="dkp-bar" role="listitem" aria-label={`${p.plan}: $${p.v}K`}>
          <span className="dkp-bar__label">{p.plan}</span>
          <span className="dkp-bar__track">
            <span className="dkp-bar__fill" style={{ width: `${(p.v / max) * 100}%` }} />
            <span className="dkp-bar__val">${p.v.toFixed(1)}K</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function MrrLine({ n }: { n: number }) {
  const data = METRICS[0].series.slice(12 - n);
  const months = MONTHS.slice(12 - n);
  const target = METRICS[0].target;
  const lo = 600;
  const hi = 760;
  const yPct = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  const xPct = (i: number) => (i / (data.length - 1)) * 100;
  const d = data.map((v, i) => `${i ? "L" : "M"}${xPct(i).toFixed(2)},${yPct(v).toFixed(2)}`).join(" ");
  const [hi_, setHi] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent) => {
    const r = plotRef.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHi(Math.round(f * (data.length - 1)));
  };
  return (
    <div className="dkp-line">
      <div className="dkp-line__y" aria-hidden>
        <span style={{ top: `${yPct(750)}%` }}>$750K</span>
        <span style={{ top: `${yPct(700)}%` }}>$700K</span>
        <span style={{ top: `${yPct(650)}%` }}>$650K</span>
      </div>
      <div className="dkp-line__plot" ref={plotRef} onPointerMove={onMove} onPointerLeave={() => setHi(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {[750, 700, 650].map((v) => (
            <line key={v} x1="0" x2="100" y1={yPct(v)} y2={yPct(v)} className="dkp-gridline" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2="100" y1={yPct(target)} y2={yPct(target)} className="dkp-target dkp-target--strong" vectorEffect="non-scaling-stroke" />
          <path d={d} fill="none" stroke="var(--dk-accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span className="dkp-line__tlabel" style={{ top: `${yPct(target)}%` }}>
          Target $740K
        </span>
        <span className="dkp-line__dot" style={{ left: `${xPct(data.length - 1)}%`, top: `${yPct(data[data.length - 1])}%` }} />
        {hi_ !== null && (
          <>
            <span className="dkp-line__cross" style={{ left: `${xPct(hi_)}%` }} />
            <span className="dkp-line__dot dkp-line__dot--hover" style={{ left: `${xPct(hi_)}%`, top: `${yPct(data[hi_])}%` }} />
            <span className="dkp-line__tip" style={{ left: `${xPct(hi_)}%`, transform: `translateX(${hi_ > data.length / 2 ? "-100%" : "0"})` }}>
              <strong>{months[hi_]} 2026</strong> · {fmtK(data[hi_])}
              <span className="dk-faint"> · {data[hi_] >= target ? "above" : `${fmtK(target - data[hi_])} below`} target</span>
            </span>
          </>
        )}
      </div>
      <div className="dkp-line__x" aria-hidden>
        {months.map((m, i) => (
          <span key={i} style={{ left: `${xPct(i)}%` }}>
            {n > 6 && i % 2 === 1 ? "" : m}
          </span>
        ))}
      </div>
      <table className="dkp-sr">
        <caption>MRR by month</caption>
        <tbody>
          {data.map((v, i) => (
            <tr key={i}>
              <th>{months[i]}</th>
              <td>{fmtK(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Picker<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: ReactNode;
  value: T;
  options: { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);
  return (
    <div className="dkp-picker" ref={ref} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button className="dkp-picker__btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label}
        <Icon name="chevron-down" size={13} />
      </button>
      {open && (
        <div className="dk-menu" role="listbox" style={{ top: 30, right: 0, minWidth: 170, transformOrigin: "top right" }}>
          {options.map((o) => (
            <button
              key={String(o.v)}
              role="option"
              aria-selected={o.v === value}
              className="dk-menu__item"
              onClick={() => {
                onChange(o.v);
                setOpen(false);
              }}
            >
              <span className="dk-grow">{o.label}</span>
              {o.v === value && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Drill({ m, n, onClose }: { m: Metric; n: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  const rows = m.series.map((v, i) => ({ month: MONTHS[i], v, prev: m.series[i - 1] })).slice(12 - n).reverse();
  return (
    <div className="dkp-drill-wrap" onKeyDown={(e: KeyboardEvent) => e.key === "Escape" && onClose()}>
      <div className="dkp-drill-scrim" onClick={onClose} />
      <aside className="dkp-drill" role="dialog" aria-label={`${m.label} by month`}>
        <header className="dkp-drill__head">
          <h4>{m.label} by month</h4>
          <button ref={closeRef} className="dk-btn dk-btn--ghost dk-btn--icon" onClick={onClose} aria-label="Close">
            <Icon name="x" size={15} />
          </button>
        </header>
        <div className="dkp-drill__body">
          <table className="dk-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="dk-num">{m.label}</th>
                <th className="dk-num">Change</th>
                <th className="dk-num">Target</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const ch = r.prev === undefined ? null : m.points ? r.v - r.prev : ((r.v - r.prev) / r.prev) * 100;
                const meets = m.invert ? r.v <= m.target : r.v >= m.target;
                return (
                  <tr key={r.month}>
                    <td>{r.month} 2026</td>
                    <td className="dk-num">{m.fmt(r.v)}</td>
                    <td className="dk-num dk-muted">
                      {ch === null ? "—" : `${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch).toFixed(1)}${m.points ? " pts" : "%"}`}
                    </td>
                    <td className="dk-num">
                      <span className={meets ? "dkp-met" : "dkp-miss"}>{meets ? "Met" : "Missed"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </aside>
    </div>
  );
}

export function Good() {
  const [n, setN] = useState(12);
  const [cmp, setCmp] = useState<Compare>("month");
  const [open, setOpen] = useState<MetricId | null>(null);
  const tileRefs = useRef<Partial<Record<MetricId, HTMLDivElement | null>>>({});
  const close = () => {
    const id = open;
    setOpen(null);
    if (id) tileRefs.current[id]?.querySelector("button")?.focus();
  };
  const header = (
    <>
      <h3>Overview</h3>
      <span className="dk-grow" />
      <Picker
        label={PERIODS.find((p) => p.n === n)!.label}
        value={n}
        options={PERIODS.map((p) => ({ v: p.n, label: p.label }))}
        onChange={setN}
      />
      <span className="dk-faint">·</span>
      <Picker
        label={
          <>
            <span className="dk-faint">compare to:</span> {cmp === "month" ? "previous period" : "last year"}
          </>
        }
        value={cmp}
        options={[
          { v: "month" as Compare, label: "Previous period" },
          { v: "year" as Compare, label: "Same period last year" },
        ]}
        onChange={setCmp}
      />
    </>
  );
  const metric = METRICS.find((m) => m.id === open);
  return (
    <Frame header={header}>
      <div className="dkp-tiles">
        {METRICS.map((m) => (
          <div key={m.id} ref={(el) => void (tileRefs.current[m.id] = el)} style={{ display: "contents" }}>
            <Tile m={m} n={n} cmp={cmp} onOpen={() => setOpen(m.id)} />
          </div>
        ))}
      </div>
      <div className="dkp-row2">
        <section className="dk-card dkp-card">
          <h4 className="dkp-card__title">
            Net new MRR by plan <span className="dk-faint">· Dec</span>
          </h4>
          <PlanBars />
        </section>
        <section className="dk-card dkp-card">
          <h4 className="dkp-card__title">
            MRR <span className="dk-faint">· {PERIODS.find((p) => p.n === n)!.label.toLowerCase()}</span>
          </h4>
          <MrrLine key={n} n={n} />
        </section>
      </div>
      {metric && <Drill m={metric} n={n} onClose={close} />}
    </Frame>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to tell whether churn is good or bad, then turn on colour-blindness. In Good, click a tile and hover the line.",
  height: 540,
};
