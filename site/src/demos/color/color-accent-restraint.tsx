import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./color-accent-restraint.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { ok } from "./color-shared";
import { DemoStrip, Meter, StripToggle, useWidth } from "./color-shared-ui";

const H = 295;
const VIOLET: CSSProperties = {
  "--ar-v9": ok(0.52, 0.18, H),
  "--ar-v10": ok(0.47, 0.18, H),
  "--ar-v3": ok(0.94, 0.03, H),
  "--ar-v4": ok(0.91, 0.045, H),
  "--ar-v11": ok(0.47, 0.16, H),
  "--ar-v12": ok(0.3, 0.09, H),
} as CSSProperties;

const NAV = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "tasks", label: "Tasks", icon: "list" },
  { id: "timeline", label: "Timeline", icon: "calendar" },
  { id: "docs", label: "Docs", icon: "file" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const TASKS = [
  { title: "Launch page hero copy review", tag: "copy", who: "ada" },
  { title: "Press kit download page", tag: "web", who: "leo" },
  { title: "Rate-limit public API tokens", tag: "security", who: "mina" },
];

const DONE = [12, 15, 14, 19, 18, 23, 26];
const WIP = [8, 9, 12, 10, 13, 12, 15];

/** Live estimate of how much of the view is painted in the accent, from the elements that use it. */
function useCoverage(dep: unknown, setPct: (n: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const total = root.clientWidth * root.clientHeight;
      if (!total) return;
      let a = 0;
      root.querySelectorAll<HTMLElement | SVGGraphicsElement>("[data-acc]").forEach((el) => {
        const kind = el.getAttribute("data-acc");
        if (kind === "stroke" && el instanceof SVGGeometryElement) {
          a += el.getTotalLength() * Number(el.getAttribute("stroke-width") ?? 1);
          return;
        }
        const r = el.getBoundingClientRect();
        const w = kind === "fill" ? 1 : kind === "area" ? 0.5 : 0.3; // ink ≈ 30% of a text/icon box
        a += r.width * r.height * w;
      });
      setPct(Math.round((a / total) * 100));
    };
    measure();
    const t = window.setTimeout(measure, 80); // after the chart has sized itself
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, [dep, setPct]);
  return ref;
}

function Chart({ bad }: { bad: boolean }) {
  const [ref, w] = useWidth<HTMLDivElement>(360);
  const h = 92;
  const max = 30;
  const pts = (d: number[]) => d.map((v, i) => [8 + (i * (w - 16)) / (d.length - 1), h - 6 - (v / max) * (h - 14)] as const);
  const line = (d: number[]) => pts(d).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = (d: number[]) => `${line(d)} L${w - 8} ${h - 6} L8 ${h - 6} Z`;
  return (
    <div ref={ref} className="ar-chart">
      <svg width={w} height={h} role="img" aria-label="Tasks completed per week">
        {[0.33, 0.66].map((f) => (
          <line key={f} x1={8} x2={w - 8} y1={h * f} y2={h * f} className="ar-grid" />
        ))}
        {bad ? (
          <>
            <path d={area(DONE)} fill="var(--ar-v4)" data-acc="area" />
            <path d={line(DONE)} fill="none" stroke="var(--ar-v9)" strokeWidth={2.5} data-acc="stroke" />
            <path d={line(WIP)} fill="none" stroke="var(--ar-v9)" strokeWidth={2.5} strokeDasharray="4 3" data-acc="stroke" />
            {pts(DONE).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3.5} fill="var(--ar-v9)" />
            ))}
          </>
        ) : (
          <>
            <path d={line(WIP)} fill="none" stroke="#e69f00" strokeWidth={2} />
            <path d={line(DONE)} fill="none" stroke="#0072b2" strokeWidth={2} />
          </>
        )}
      </svg>
    </div>
  );
}

function Dashboard({ bad, squint, hl, onPct }: { bad: boolean; squint: boolean; hl: boolean; onPct: (n: number) => void }) {
  const [nav, setNav] = useState("overview");
  const toast = useToast();
  const ref = useCoverage(nav, onPct);
  const acc = (kind: "fill" | "ink" | "area" | "stroke") => (bad ? { "data-acc": kind } : {});
  return (
    <div className={`ar-app ${bad ? "ar-bad" : "ar-good"} ${squint ? "is-squint" : ""} ${hl ? "is-hl" : ""}`} style={VIOLET} ref={ref}>
      <aside className="ar-side">
        <div className="ar-ws">
          <span className="ar-logo" data-acc="fill">A</span> Atlas launch
        </div>
        {NAV.map((n) => (
          <button
            key={n.id}
            className="ar-nav"
            aria-current={nav === n.id ? "page" : undefined}
            onClick={() => setNav(n.id)}
            {...(nav === n.id ? { "data-acc": bad ? "fill" : "ink" } : {})}
          >
            <span className="ar-nav__ico" {...(nav !== n.id ? acc("ink") : {})}>
              <Icon name={n.icon} size={14} />
            </span>
            {n.label}
          </button>
        ))}
      </aside>
      <div className="ar-main">
        <div className="ar-head">
          <h2 {...acc("ink")}>Overview</h2>
          <div className="ar-actions">
            <button className="ar-btn ar-btn--primary" data-acc="fill" onClick={() => toast.show("Task REL-143 created")}>
              <Icon name="plus" size={13} stroke={2.2} /> New task
            </button>
            {[
              ["filter", "Filter"],
              ["download", "Export"],
              ["share", "Share"],
            ].map(([ic, label]) => (
              <button key={label} className="ar-btn ar-btn--sec" {...acc("fill")}>
                <Icon name={ic} size={13} /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="ar-stats">
          {[
            ["Open tasks", "24", 0.48],
            ["Done this week", "26", 0.65],
            ["On track", "82%", 0.82],
          ].map(([label, v, f]) => (
            <div key={label as string} className="ar-stat" {...acc("area")}>
              <span className="ar-stat__label">{label}</span>
              <span className="ar-stat__v" {...acc("ink")}>
                {v}
              </span>
              <span className="ar-bar">
                <span style={{ width: `${(f as number) * 100}%` }} {...acc("fill")} />
              </span>
            </div>
          ))}
        </div>
        <section className="ar-card">
          <div className="ar-card__head">
            <h3 {...acc("ink")}>Weekly throughput</h3>
            {!bad && (
              <span className="ar-legend">
                <i style={{ background: "#0072b2" }} /> Done <i style={{ background: "#e69f00" }} /> In progress
              </span>
            )}
          </div>
          <Chart bad={bad} />
        </section>
        <section className="ar-card">
          <div className="ar-card__head">
            <h3 {...acc("ink")}>Due this week</h3>
            <a className="ar-link" href="#" onClick={(e) => e.preventDefault()} data-acc="ink">
              View all
            </a>
          </div>
          {TASKS.map((t) => (
            <div key={t.title} className="ar-task">
              <span className="dk-truncate dk-grow">{t.title}</span>
              <span className="ar-tag" {...acc("fill")}>
                {t.tag}
              </span>
              <Avatar id={t.who} size={18} />
            </div>
          ))}
        </section>
      </div>
      {toast.node}
    </div>
  );
}

function Variant({ bad }: { bad: boolean }) {
  const [squint, setSquint] = useState(false);
  const [hl, setHl] = useState(false);
  const [pct, setPct] = useState(0);
  return (
    <div className="ar-root">
      <Dashboard bad={bad} squint={squint} hl={hl} onPct={setPct} />
      {squint && bad && <Note tone="bad">Squinting, five violet blocks compete. Nothing reads as “click here first”.</Note>}
      {squint && !bad && <Note tone="good">Squinting, one violet block remains: New task.</Note>}
      <DemoStrip>
        <StripToggle on={squint} onChange={setSquint}>
          Squint
        </StripToggle>
        <StripToggle on={hl} onChange={setHl}>
          Outline accent
        </StripToggle>
        <Meter tone={pct > 9 ? "bad" : "good"}>Accent coverage ≈ {pct}%</Meter>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Variant bad />;
}
export function Good() {
  return <Variant bad={false} />;
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on Squint and see what each dashboard asks you to click first.",
  height: 470,
};
