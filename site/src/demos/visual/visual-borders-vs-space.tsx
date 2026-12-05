import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./visual-borders-vs-space.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { VisControls, VisToggle } from "./vis-shared";

const KPIS = [
  { label: "Open issues", value: "42", delta: "+6", up: true },
  { label: "Closed this week", value: "18", delta: "+4", up: true },
  { label: "Median cycle time", value: "3.2d", delta: "−0.4d", up: false },
  { label: "At risk", value: "3", delta: "+1", up: true },
];
const BARS = [4, 6, 3, 7, 5, 2, 1, 6, 8, 5, 9, 7, 3, 2];
const FEED = [
  { who: "tomas", text: "moved REL-142 to In progress", when: "12m" },
  { who: "mina", text: "requested review on REL-141", when: "40m" },
  { who: "priya", text: "commented on REL-139", when: "2h" },
  { who: "ada", text: "created REL-137", when: "3h" },
  { who: "sam", text: "closed REL-121", when: "5h" },
];
const FILTERS = ["Atlas launch", "Billing v2", "Mobile onboarding", "Infra hardening"];

/** Counts element edges that render a visible border inside `ref`. */
function useBorderCount(ref: RefObject<HTMLElement | null>, dep: unknown) {
  const [n, setN] = useState(0);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let count = 0;
    root.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el.closest(".vis-controls, .dk-note")) return;
      const cs = getComputedStyle(el);
      for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
        const w = parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`));
        const st = cs.getPropertyValue(`border-${side.toLowerCase()}-style`);
        if (w > 0 && st !== "none" && st !== "hidden") count++;
      }
    });
    setN(count);
  }, [ref, dep]);
  return n;
}

function Chart({ className }: { className: string }) {
  const max = Math.max(...BARS);
  return (
    <svg className={className} viewBox="0 0 280 110" preserveAspectRatio="none" role="img" aria-label="Issues closed per day, last 14 days">
      {BARS.map((b, i) => {
        const h = (b / max) * 96;
        return <rect key={i} x={i * 20 + 3} y={104 - h} width={14} height={h} rx={2} />;
      })}
    </svg>
  );
}

function Dashboard({ variant }: { variant: "bad" | "good" }) {
  const [filterOpen, setFilterOpen] = useState(variant === "good");
  const [show, setShow] = useState(false);
  const [sel, setSel] = useState<string[]>(["Atlas launch", "Billing v2"]);
  const ref = useRef<HTMLDivElement>(null);
  const count = useBorderCount(ref, `${filterOpen}-${sel.length}`);
  const v = variant;
  return (
    <div className={`vbs-root vbs-${v}${show ? " is-xray" : ""}`} ref={ref}>
      <div className="vbs-scroll">
        <header className="vbs-head">
          <h2>Overview</h2>
          <span className="vbs-sub">Halcyon Labs · Last 14 days</span>
          <div className="vbs-filter-wrap">
            <button className="vbs-filter" aria-expanded={filterOpen} aria-haspopup="true" onClick={() => setFilterOpen((o) => !o)}>
              <Icon name="filter" size={14} />
              Projects · {sel.length}
              <Icon name="chevron-down" size={14} />
            </button>
            {filterOpen && (
              <div className="vbs-pop" role="group" aria-label="Filter projects">
                {FILTERS.map((f) => (
                  <label key={f} className="vbs-pop__item">
                    <input
                      type="checkbox"
                      checked={sel.includes(f)}
                      onChange={() => setSel((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]))}
                    />
                    {f}
                  </label>
                ))}
              </div>
            )}
          </div>
        </header>

        <section className="vbs-kpis" aria-label="Key metrics">
          {KPIS.map((k) => (
            <div key={k.label} className="vbs-kpi">
              <div className="vbs-kpi__label">{k.label}</div>
              <div className="vbs-kpi__row">
                <span className="vbs-kpi__value">{k.value}</span>
                <span className="vbs-kpi__delta">{k.delta}</span>
              </div>
            </div>
          ))}
        </section>

        <div className="vbs-lower">
          <section className="vbs-panel vbs-chart-panel" aria-labelledby={`${v}-ch`}>
            <h3 id={`${v}-ch`} className="vbs-h">
              Issues closed per day
            </h3>
            <div className="vbs-chart-box">
              <Chart className="vbs-chart" />
            </div>
          </section>
          <section className="vbs-panel vbs-feed-panel" aria-labelledby={`${v}-fd`}>
            <h3 id={`${v}-fd`} className="vbs-h">
              Activity
            </h3>
            <ul className="vbs-feed">
              {FEED.map((f, i) => (
                <li key={i} className="vbs-feed__row">
                  <Avatar id={f.who} size={20} />
                  <span className="vbs-feed__text">{f.text}</span>
                  <time className="vbs-feed__when">{f.when}</time>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      {show && (
        <Note tone={v === "bad" ? "bad" : "good"}>
          {v === "bad"
            ? `${count} border edges. Every region shouts equally; doubled lines where boxes meet.`
            : `${count} border edges, all on things you can type or click, plus one hairline between feed rows.`}
        </Note>
      )}
      <VisControls>
        <VisToggle on={show} onChange={setShow}>
          Highlight borders
        </VisToggle>
        <span>{count} edges</span>
      </VisControls>
    </div>
  );
}

export function Bad() {
  return <Dashboard variant="bad" />;
}
export function Good() {
  return <Dashboard variant="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Where does your eye land first? Then turn on Highlight borders and compare the edge count.",
  height: 520,
};
