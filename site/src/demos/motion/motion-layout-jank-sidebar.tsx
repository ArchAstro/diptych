import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./motion-layout-jank-sidebar.css";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { EASE, MoStrip, MoToggle, busyWait, useMotionCtl } from "./motion-shared-b";

const ROWS = Array.from({ length: 200 }, (_, i) => {
  const s = ISSUES[i % ISSUES.length];
  return { ...s, key: `REL-${400 - i}`, title: i % 3 === 1 ? `${s.title} for the ${PROJECTS[i % 4].name} workspace` : s.title };
});
const NAV = [
  { icon: "inbox", label: "Inbox" },
  { icon: "user", label: "My issues" },
  { icon: "layers", label: "All projects" },
  ...PROJECTS.map((p) => ({ icon: "folder", label: p.name })),
  { icon: "settings", label: "Settings" },
];
const FULL = 200;
const RAIL = 56;
const DX = FULL - RAIL;

/* ── frame meter + CPU-throttle simulation ───────────────────────────
   While an animation runs we sample every main-thread frame. Each frame forces style/layout
   (offsetWidth on the table's container). If the container's width changed, this frame re-laid-out
   200 rows: with throttle on we charge REFLOW_MS for it (what that costs on a mid-range phone;
   on this machine it measures under 1ms). Every other frame costs APP_MS of ordinary app work. */
const REFLOW_MS = 40;
const APP_MS = 4;
function useFrameMeter(app: RefObject<HTMLElement | null>, throttle: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const state = useRef({ until: 0, raf: 0, last: 0, w: 0, reflows: 0, frames: [] as number[], throttle });
  state.current.throttle = throttle;
  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);
  const probe = () => app.current?.querySelector<HTMLElement>(".moj-main") ?? null;
  const draw = () => {
    const s = state.current;
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (c && ctx) {
      const w = c.width;
      const h = c.height;
      ctx.clearRect(0, 0, w, h);
      const bw = 3;
      const fr = s.frames.slice(-Math.floor(w / (bw + 1)));
      fr.forEach((ms, i) => {
        const bh = Math.min(h, (ms / 66) * h);
        ctx.fillStyle = ms > 34 ? "#d93a2b" : ms > 20 ? "#b7791f" : "#1f9d61";
        ctx.fillRect(i * (bw + 1), h - bh, bw, bh);
      });
      ctx.fillStyle = "rgb(0 0 0 / .25)";
      ctx.fillRect(0, h - (16.7 / 66) * h, w, 1);
    }
    const fr = s.frames;
    if (text.current && fr.length) {
      const avg = fr.reduce((a, b) => a + b, 0) / fr.length;
      text.current.textContent = `${Math.round(1000 / avg)} fps · worst ${Math.round(Math.max(...fr))}ms · ${s.reflows} table reflow${s.reflows === 1 ? "" : "s"}`;
    }
  };
  /** Start (or extend) metering. Call BEFORE changing layout so the width baseline is the old one. */
  const run = (ms: number) => {
    const s = state.current;
    s.until = Math.max(s.until, performance.now() + ms + 150);
    if (s.raf) return;
    s.frames = [];
    s.reflows = 0;
    s.last = 0;
    s.w = probe()?.offsetWidth ?? 0;
    const tick = () => {
      const now = performance.now();
      if (s.last) s.frames.push(now - s.last);
      s.last = now;
      const w = probe()?.offsetWidth ?? 0; // forces this frame's style + layout
      const reflowed = w !== s.w;
      s.w = w;
      if (reflowed) s.reflows++;
      if (s.throttle) busyWait(reflowed ? REFLOW_MS : APP_MS);
      draw();
      if (now < s.until) s.raf = requestAnimationFrame(tick);
      else s.raf = 0;
    };
    s.raf = requestAnimationFrame(tick);
  };
  return { canvas, text, run };
}

function Meter({ m }: { m: ReturnType<typeof useFrameMeter> }) {
  return (
    <span className="moj-meter" title="Main-thread frame times during the last toggle (line = 16.7ms). Throttle charges 40ms for a frame that re-lays-out the 200-row table, 4ms otherwise.">
      <canvas ref={m.canvas} width={96} height={18} />
      <span ref={m.text}>toggle to measure</span>
    </span>
  );
}

function Side({ labelsRef }: { labelsRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="moj-nav" ref={labelsRef}>
      <div className="moj-ws">
        <span className="moj-ws__logo">H</span>
        <span className="moj-label">Halcyon Labs</span>
      </div>
      {NAV.map((n, i) => (
        <a key={n.label} className={`moj-item${i === 1 ? " is-active" : ""}`} href="#" onClick={(e) => e.preventDefault()}>
          <Icon name={n.icon} size={17} />
          <span className="moj-label">{n.label}</span>
        </a>
      ))}
    </div>
  );
}

function Main({ onToggle, expanded, mainRef }: { onToggle: () => void; expanded: boolean; mainRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="moj-main" ref={mainRef}>
      <header className="moj-head">
        <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" data-act="toggle" aria-expanded={expanded} aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"} onClick={onToggle}>
          <Icon name="menu" size={17} />
        </button>
        <b>My issues</b>
        <span className="dk-faint dk-small">200</span>
      </header>
      <div className="moj-scroll">
        <table className="moj-table">
          <thead>
            <tr>
              <th>Key</th>
              <th>Title</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.key}>
                <td className="moj-key">{r.key}</td>
                <td>{r.title}</td>
                <td>
                  <span className="moj-status">
                    <StatusDot status={r.status} />
                    {r.status}
                  </span>
                </td>
                <td>
                  <Avatar id={r.assignee} size={18} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ───────────── Bad: transition: width 300ms ease, table reflows every frame ───────────── */
export function Bad() {
  const ctl = useMotionCtl();
  const [throttle, setThrottle] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const appRef = useRef<HTMLDivElement>(null);
  const m = useFrameMeter(appRef, throttle);
  const toggle = () => {
    setExpanded((e) => !e);
    m.run(300 * ctl.slow);
  };
  return (
    <div className="mob-root">
      <div className="mob-stage">
        <div className="moj-app moj-app--bad" ref={appRef} style={{ "--slow": ctl.slow } as CSSProperties} data-collapsed={!expanded || undefined}>
          <aside className="moj-side">
            <Side />
          </aside>
          <Main onToggle={toggle} expanded={expanded} />
        </div>
      </div>
      <MoStrip ctl={ctl} tone="bad" chip="aside { transition: width 300ms ease }  → layout of 200 rows per frame" reducedNote="ignored">
        <MoToggle on={throttle} onChange={setThrottle}>
          Throttle (mid-range phone)
        </MoToggle>
        <Meter m={m} />
      </MoStrip>
    </div>
  );
}

/* ───────────── Good: one reflow, then transform-only slide + FLIP of the content ───────────── */
const tx = (el: Element) => {
  const t = getComputedStyle(el).transform;
  return t === "none" ? 0 : new DOMMatrixReadOnly(t).m41;
};

export function Good() {
  const ctl = useMotionCtl();
  const [throttle, setThrottle] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const appRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const phase1 = useRef<number | undefined>(undefined);
  const live = useRef({ ctl });
  live.current = { ctl };
  useEffect(() => () => window.clearTimeout(phase1.current), []);
  const m = useFrameMeter(appRef, throttle);

  const labels = () => [...(navRef.current?.querySelectorAll<HTMLElement>(".moj-label") ?? [])];
  const willChange = (on: boolean) =>
    [panelRef.current, navRef.current, mainRef.current].forEach((el) => el && (el.style.willChange = on ? "transform" : ""));

  const go = (toRail: boolean) => {
    const app = appRef.current;
    const panel = panelRef.current;
    const nav = navRef.current;
    const main = mainRef.current;
    if (!app || !panel || !nav || !main) return;
    const { slow, reduced } = live.current.ctl;
    window.clearTimeout(phase1.current);
    m.run((toRail ? 100 : 0) * slow + 220 * slow);

    // Interruptible: read where things are *now* (mid-animation), then cancel and retarget.
    const panelX = tx(panel);
    const firstLeft = main.getBoundingClientRect().left;
    const labelOp = Number(getComputedStyle(labels()[0] ?? nav).opacity);
    [panel, nav, main, ...labels()].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

    const slide = () => {
      if (toRail) app.setAttribute("data-rail", "");
      else app.removeAttribute("data-rail");
      const lastLeft = main.getBoundingClientRect().left; // the single reflow, forced right here
      const endX = toRail ? -DX : 0;
      const dur = 200 * slow;
      if (reduced) {
        // layout changes in one frame; only labels fade
        if (!toRail) labels().forEach((l) => l.animate({ opacity: [0, 1] }, { duration: 100 * slow, easing: "linear" }));
        willChange(false);
        return;
      }
      const opts: KeyframeAnimationOptions = { duration: dur, easing: EASE.move };
      panel.animate({ transform: [`translateX(${panelX}px)`, `translateX(${endX}px)`] }, opts);
      nav.animate({ transform: [`translateX(${-panelX}px)`, `translateX(${-endX}px)`] }, opts); // counter-translate: icons stay put
      main.animate({ transform: [`translateX(${firstLeft - lastLeft}px)`, "none"] }, opts); // FLIP
      if (!toRail)
        labels().forEach((l) =>
          l.animate({ opacity: [labelOp, 1] }, { duration: 120 * slow, delay: 100 * slow, easing: "linear", fill: "backwards" }),
        );
      const last = main.getAnimations()[0];
      last?.finished.then(() => willChange(false)).catch(() => {});
    };

    willChange(true);
    if (toRail && !reduced && labelOp > 0.01) {
      // 1) labels fade out first (100ms), 2) then slide
      labels().forEach((l) => l.animate({ opacity: [labelOp, 0] }, { duration: 100 * slow, easing: "linear", fill: "forwards" }));
      phase1.current = window.setTimeout(slide, 100 * slow);
    } else if (toRail && reduced) {
      labels().forEach((l) => l.animate({ opacity: [labelOp, 0] }, { duration: 100 * slow, easing: "linear", fill: "forwards" }));
      phase1.current = window.setTimeout(slide, 100 * slow);
    } else slide();
  };

  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    go(!next);
  };

  return (
    <div className="mob-root">
      <div className="mob-stage">
        <div className="moj-app moj-app--good" ref={appRef} style={{ "--slow": ctl.slow } as CSSProperties}>
          <div className="moj-spacer" aria-hidden />
          <aside className="moj-panel" ref={panelRef}>
            <Side labelsRef={navRef} />
          </aside>
          <Main onToggle={toggle} expanded={expanded} mainRef={mainRef} />
        </div>
      </div>
      <MoStrip ctl={ctl} tone="good" chip="1 reflow, then translateX + counter-translate + FLIP main (WAAPI, compositor)">
        <MoToggle on={throttle} onChange={setThrottle}>
          Throttle (mid-range phone)
        </MoToggle>
        <Meter m={m} />
      </MoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Toggle the sidebar (☰) a few times with Throttle on and watch the table text and the frame meter.",
  frame: "browser",
  height: 460,
};
