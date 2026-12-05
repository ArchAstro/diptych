import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import "./motion-tabs-shared-axis.css";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot } from "../kit/primitives";
import { ISSUES, PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { freezeAnimations, LabButton, MotionLab, rubber, useMotionLab } from "./motion-shared-a";

const TABS = ["Overview", "Issues", "Activity"] as const;

function Overview() {
  return (
    <div className="mta-pad">
      <p className="mta-desc">Public launch of Relay Atlas: landing page, press kit and onboarding polish. Ships Dec 19.</p>
      <div className="mta-progress" aria-label="64% complete">
        <span style={{ width: "64%" }} />
      </div>
      <div className="mta-stats">
        <div>
          <b>12</b>open
        </div>
        <div>
          <b>31</b>done
        </div>
        <div>
          <b>Dec 19</b>due
        </div>
      </div>
    </div>
  );
}
function Issues() {
  return (
    <ul className="mta-list">
      {ISSUES.slice(0, 6).map((i) => (
        <li key={i.key}>
          <StatusDot status={i.status} />
          <span className="mta-ik">{i.key}</span>
          <span className="mta-it">{i.title}</span>
        </li>
      ))}
    </ul>
  );
}
function Activity() {
  const rows = [
    ["ada", "changed due date to Dec 19", "2m"],
    ["priya", "closed REL-130", "1h"],
    ["tomas", "commented on REL-142", "3h"],
  ] as const;
  return (
    <ul className="mta-list mta-act">
      {rows.map(([who, t, at]) => (
        <li key={t}>
          <Avatar id={who} size={22} />
          <span className="mta-it">
            <b>{PEOPLE.find((p) => p.id === who)!.name.split(" ")[0]}</b> {t}
          </span>
          <span className="mta-at">{at}</span>
        </li>
      ))}
    </ul>
  );
}
const PANELS = [Overview, Issues, Activity];

function Chrome({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="md-topbar mta-top">
        <span className="md-icon-btn">
          <Icon name="arrow-left" size={22} />
        </span>
        <h1>Atlas launch</h1>
        <span className="md-icon-btn">
          <Icon name="more-v" size={22} />
        </span>
      </div>
      {children}
    </>
  );
}
function Members() {
  return (
    <div className="mta-members">
      <div className="mta-mlabel">Members</div>
      <div className="mta-avs">
        {PEOPLE.map((p) => (
          <Avatar key={p.id} p={p} size={28} />
        ))}
      </div>
    </div>
  );
}

function useSwipe(onSwipe: (dir: 1 | -1) => void) {
  const s = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: RPointerEvent) => (s.current = { x: e.clientX, y: e.clientY }),
    onPointerUp: (e: RPointerEvent) => {
      const st = s.current;
      s.current = null;
      if (!st) return;
      const dx = e.clientX - st.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - st.y)) onSwipe(dx < 0 ? 1 : -1);
    },
  };
}

/* ───────────── Bad: hard snap (A) or long overlapping crossfade (B), height jumps ───────────── */
export function Bad() {
  const lab = useMotionLab();
  const [tab, setTab] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const [variant, setVariant] = useState<"snap" | "fade">("snap");
  const go = (i: number) => {
    if (i === tab || i < 0 || i > 2) return;
    setPrev(variant === "fade" ? tab : null);
    setTab(i);
    setN((x) => x + 1);
  };
  const swipe = useSwipe((d) => go(tab + d));
  const Cur = PANELS[tab];
  const Prev = prev !== null ? PANELS[prev] : null;
  return (
    <div className="mta-root" {...lab.rootProps}>
      <div className="mta-app">
        <Chrome>
          <div className="mta-tabs" role="tablist">
            {TABS.map((t, i) => (
              <button key={t} role="tab" aria-selected={i === tab} className="mta-tab" onClick={() => go(i)}>
                {t}
              </button>
            ))}
            <span className="mta-ind mta-ind--bad" style={{ "--idx": tab } as CSSProperties} aria-hidden>
              <span />
            </span>
          </div>
          <div className="mta-scroll">
            <div className="mta-bad-stage" {...swipe}>
              <div key={`c${n}`} className={`mta-panel ${prev !== null ? "mta-bad-in" : ""}`} role="tabpanel">
                <Cur />
              </div>
              {Prev && (
                <div key={`p${n}`} className="mta-panel mta-bad-out" aria-hidden onAnimationEnd={() => setPrev(null)}>
                  <Prev />
                </div>
              )}
            </div>
            <Members />
          </div>
        </Chrome>
      </div>
      <MotionLab
        lab={lab}
        compact
        chip={
          variant === "snap" ? (
            <>
              variant A: content swaps in <b>1 frame</b>, height jumps
            </>
          ) : (
            <>
              variant B: <b>opacity 400ms</b> crossfade, both panels overlap
            </>
          )
        }
      >
        <span className="mta-variant">
          <LabButton pressed={variant === "fade"} onClick={() => setVariant(variant === "snap" ? "fade" : "snap")}>
            {variant === "snap" ? "A: snap" : "B: fade"}
          </LabButton>
        </span>
        <span className="mta-next">
          <LabButton onClick={() => go(tab === 2 ? 0 : tab + 1)}>Next tab</LabButton>
        </span>
      </MotionLab>
    </div>
  );
}

/* ───────────── Good: direction-aware shared axis X, WAAPI retargets, gesture-driven ───────────── */
const OFF = 30;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

export function Good() {
  const lab = useMotionLab();
  const [tab, setTab] = useState(0);
  const [instant, setInstant] = useState(false);
  const tabRef = useRef(0);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const indRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x0: number; y0: number; t0: number; on: boolean; id: number } | null>(null);

  /** Animate every panel from wherever it is *now* (mid-flight or mid-drag) to the state for `to`. */
  const go = (to: number, dir: 1 | -1, opts: { instant?: boolean } = {}) => {
    const k = lab.kRef.current;
    const reduce = lab.reducedRef.current;
    const from = panels.current.map((el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { t: cs.transform === "none" ? "translateX(0px)" : cs.transform, o: Number(cs.opacity) };
    });
    panels.current.forEach((el) => {
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = "";
      el.style.opacity = "";
    });
    tabRef.current = to;
    setInstant(!!opts.instant);
    setTab(to);
    if (opts.instant) return; // keyboard: instant
    panels.current.forEach((el, i) => {
      const f = from[i];
      if (!el || !f) return;
      if (i === to) {
        const startT = reduce ? "none" : f.o > 0.01 ? f.t : `translateX(${dir * OFF}px)`;
        if (!reduce) el.animate({ transform: [startT, "none"] }, { duration: 300 * k, easing: EASE });
        const fresh = f.o <= 0.01;
        el.animate(
          { opacity: [f.o, 1] },
          reduce ? { duration: 150 * k, easing: "linear" } : { duration: 210 * k, delay: fresh ? 90 * k : 0, easing: EASE, fill: "backwards" },
        );
      } else if (f.o > 0.01) {
        if (!reduce) el.animate({ transform: [f.t, `translateX(${-dir * OFF}px)`] }, { duration: 300 * k, easing: EASE });
        el.animate({ opacity: [f.o, 0] }, { duration: (reduce ? 75 : 90) * k, easing: "linear" });
      }
    });
  };
  const select = (i: number) => {
    const cur = tabRef.current;
    if (i === cur || i < 0 || i > 2) return;
    go(i, i > cur ? 1 : -1);
  };
  const onKey = (e: KeyboardEvent) => {
    const cur = tabRef.current;
    const n = e.key === "ArrowRight" ? cur + 1 : e.key === "ArrowLeft" ? cur - 1 : e.key === "Home" ? 0 : e.key === "End" ? 2 : null;
    if (n === null || n < 0 || n > 2 || n === cur) return;
    e.preventDefault();
    go(n, n > cur ? 1 : -1, { instant: true });
    tabsRef.current[n]?.focus();
  };

  /* swipe: the finger drives the same transform 1:1 */
  const W = () => stageRef.current?.offsetWidth ?? 278;
  const paint = (dx: number) => {
    const cur = tabRef.current;
    const dir: 1 | -1 = dx < 0 ? 1 : -1;
    const tgt = cur + dir;
    const out = panels.current[cur];
    if (!out) return;
    const reduce = lab.reducedRef.current;
    const ind = indRef.current;
    if (tgt < 0 || tgt > 2) {
      // edge: rubber band, no neighbour
      out.style.transform = `translateX(${-dir * rubber(Math.abs(dx), W(), 0.25) * (reduce ? 0 : 1)}px)`;
      return;
    }
    const p = Math.min(1, Math.abs(dx) / (W() * 0.6));
    const inc = panels.current[tgt];
    out.style.transform = reduce ? "" : `translateX(${-dir * OFF * p}px)`;
    out.style.opacity = String(Math.max(0, 1 - p / 0.3));
    if (inc) {
      inc.style.transform = reduce ? "" : `translateX(${dir * OFF * (1 - p)}px)`;
      inc.style.opacity = String(Math.max(0, Math.min(1, (p - 0.3) / 0.7)));
    }
    if (ind) {
      ind.style.transition = "none";
      ind.style.transform = `translateX(${(cur + dir * p) * 100}%)`;
    }
  };
  const down = (e: RPointerEvent) => {
    drag.current = { x0: e.clientX, y0: e.clientY, t0: e.timeStamp, on: false, id: e.pointerId };
  };
  const move = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.on) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - d.y0) > Math.abs(dx)) return void (drag.current = null);
      d.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      // grab mid-flight: freeze whatever is animating where it is, then the finger takes over
      panels.current.forEach((el) => el && freezeAnimations(el));
    }
    paint(dx);
  };
  const up = (e: RPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const dx = e.clientX - d.x0;
    const v = Math.abs(dx) / Math.max(1, e.timeStamp - d.t0);
    const dir: 1 | -1 = dx < 0 ? 1 : -1;
    const cur = tabRef.current;
    const tgt = cur + dir;
    const ind = indRef.current;
    if (ind) {
      ind.style.transition = "";
      ind.style.transform = "";
    }
    if (tgt >= 0 && tgt <= 2 && (Math.abs(dx) > W() * 0.25 || v > 0.3)) go(tgt, dir);
    else go(cur, -dir as 1 | -1);
  };

  useEffect(() => () => panels.current.forEach((el) => el?.getAnimations().forEach((a) => a.cancel())), []);

  return (
    <div className="mta-root" {...lab.rootProps} data-instant={instant}>
      <div className="mta-app">
        <Chrome>
          <div className="mta-tabs" role="tablist" aria-label="Project sections" onKeyDown={onKey}>
            {TABS.map((t, i) => (
              <button
                key={t}
                ref={(el) => void (tabsRef.current[i] = el)}
                role="tab"
                aria-selected={i === tab}
                tabIndex={i === tab ? 0 : -1}
                className="mta-tab"
                onClick={(e) => (e.detail === 0 ? undefined : select(i))}
              >
                {t}
              </button>
            ))}
            <span ref={indRef} className="mta-ind mta-ind--good" style={{ "--idx": tab } as CSSProperties} aria-hidden>
              <span />
            </span>
          </div>
          <div className="mta-scroll">
            {/* all panels share one grid cell: the container is always the tallest panel, so nothing below jumps */}
            <div ref={stageRef} className="mta-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              {PANELS.map((P, i) => (
                <div
                  key={i}
                  ref={(el) => void (panels.current[i] = el)}
                  className="mta-panel mta-gpanel"
                  role="tabpanel"
                  aria-hidden={i !== tab}
                  inert={i !== tab}
                  data-active={i === tab}
                >
                  <P />
                </div>
              ))}
            </div>
            <Members />
          </div>
        </Chrome>
      </div>
      <MotionLab
        lab={lab}
        compact
        chip={
          lab.reduced ? (
            <>
              reduced: <i>150ms fade</i>, no translate · arrows instant
            </>
          ) : (
            <>
              shared axis X: <i>±30px, 300ms (.2,0,0,1)</i>; out fades 90ms, in 210ms · arrow keys instant
            </>
          )
        }
      >
        <span className="mta-next">
          <LabButton onClick={() => select(tabRef.current === 2 ? 0 : tabRef.current + 1)}>Next tab</LabButton>
        </span>
      </MotionLab>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tap Issues, then Activity, then back to Overview, and watch Members below. Swipe the content sideways too.",
  frame: "android",
};
