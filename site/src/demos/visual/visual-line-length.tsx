import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import "./visual-line-length.css";
import { Avatar } from "../kit/primitives";
import type { DemoModule } from "../registry";

const PARAS = [
  "Atlas is the first release where Relay ships a public status page alongside the app. The goal is simple: when something breaks, customers should hear it from us before they hear it from each other, and they should be able to see exactly which part of the product is affected without opening a ticket.",
  "The launch is split into three tracks. Infrastructure owns the uptime probes and the incident pipeline that turns an alert into a draft update. Design owns the page itself, the email digest, and the copy guidelines for writing incident updates in plain language. Support owns the runbook and the macros that link customers to the right incident.",
  "We are deliberately not shipping custom domains or historical uptime charts in this release. Both were requested, both are reasonable, and both would push the date by at least three weeks. They are tracked as follow-ups in Billing v2 because custom domains will be a paid add-on.",
  "If you are reviewing this doc, the most useful feedback is on the incident severity definitions in the next section. Everything else can change after launch; the severity names will end up in customer contracts and are expensive to rename later.",
];

/** Average characters per line of the first paragraph inside `ref` (layout width, unaffected by zoom). */
function useCharsPerLine(ref: RefObject<HTMLElement | null>, dep: unknown) {
  const [cpl, setCpl] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = document.createElement("canvas").getContext("2d");
    const calc = () => {
      const p = el.querySelector("p");
      if (!p || !ctx) return;
      const cs = getComputedStyle(p);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const sample = PARAS.join(" ");
      const avg = ctx.measureText(sample).width / sample.length;
      setCpl(Math.round(p.clientWidth / avg));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, dep]);
  return cpl;
}

/**
 * Simulated browser window. The slider sets a real layout width in CSS px (up to 1440);
 * when that is wider than the demo frame, the window is zoomed out to fit so you can see
 * the whole line at once.
 */
function WindowSim({ children, measureRef }: { children: (winWidth: number) => ReactNode; measureRef: RefObject<HTMLElement | null> }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [target, setTarget] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const min = Math.max(320, Math.round(stage.w));
  const W = Math.max(min, target ?? min);
  const scale = stage.w ? Math.min(1, stage.w / W) : 1;
  const cpl = useCharsPerLine(measureRef, `${W}-${stage.w}`);
  const ok = cpl >= 45 && cpl <= 90;
  return (
    <div className="vll-root">
      <div className="vll-bar">
        <label className="vll-bar__label">
          Window
          <input
            type="range"
            min={min}
            max={1440}
            step={10}
            value={W}
            onChange={(e) => setTarget(Number(e.target.value))}
            aria-label="Window width in pixels"
          />
          <span className="vll-bar__px">{W}px</span>
        </label>
        <span className={`vll-meter ${ok ? "vll-meter--ok" : "vll-meter--bad"}`} aria-live="polite">
          ≈ {cpl} chars / line
        </span>
      </div>
      <div className="vll-stage" ref={stageRef}>
        {stage.w > 0 && (
          <div
            className="vll-window"
            style={{ width: W, height: stage.h / scale, transform: `scale(${scale})` }}
          >
            {children(W)}
          </div>
        )}
        {scale < 1 && <span className="vll-zoom">Zoomed to {Math.round(scale * 100)}% to fit</span>}
      </div>
    </div>
  );
}

export function Bad() {
  const ref = useRef<HTMLElement>(null);
  return (
    <WindowSim measureRef={ref}>
      {() => (
        <article className="vll-bad" ref={ref}>
          <h1>Atlas launch: public status page</h1>
          {PARAS.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
      )}
    </WindowSim>
  );
}

const noop = (e: MouseEvent) => e.preventDefault();

export function Good() {
  const ref = useRef<HTMLElement>(null);
  return (
    <WindowSim measureRef={ref}>
      {(W) => {
        const wide = W >= 860;
        return (
          <div className="vll-good">
            {wide && (
              <nav className="vll-toc" aria-label="On this page">
                <div className="vll-side-h">On this page</div>
                <a href="#" aria-current="true" onClick={noop}>Overview</a>
                <a href="#" onClick={noop}>Tracks</a>
                <a href="#" onClick={noop}>Out of scope</a>
                <a href="#" onClick={noop}>Severity levels</a>
              </nav>
            )}
            <article className="vll-good__doc" ref={ref}>
              <h1>Atlas launch: public status page</h1>
              {!wide && (
                <div className="vll-inline-meta">
                  <Avatar id="ada" size={18} /> Ada Okafor · Updated 2h ago
                </div>
              )}
              {PARAS.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </article>
            {wide && (
              <aside className="vll-meta" aria-label="Details">
                <div className="vll-side-h">Owner</div>
                <div className="vll-meta__v">
                  <Avatar id="ada" size={18} /> Ada Okafor
                </div>
                <div className="vll-side-h">Project</div>
                <div className="vll-meta__v">Atlas launch</div>
                <div className="vll-side-h">Updated</div>
                <div className="vll-meta__v">2 hours ago</div>
              </aside>
            )}
          </div>
        );
      }}
    </WindowSim>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Drag Window toward 1440px in each: the Bad measure grows without limit, the Good one holds at ~66 characters and fills the margins.",
  height: 520,
};
