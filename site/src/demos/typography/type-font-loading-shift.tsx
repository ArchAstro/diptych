import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./type-font-loading-shift.css";
import { Avatar, Note } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, Meter, Seg, StripButton } from "./typ-shared";

/* ── simulated network ─────────────────────────────────────────── */

const BLOCK_MS = 3000; // font-display: block period
const OPTIONAL_MS = 100; // font-display: optional block period

function netName(ms: number) {
  if (ms <= 500) return "Fast 4G";
  if (ms <= 1500) return "Regular 3G";
  if (ms <= 3000) return "Slow 3G";
  return "2G";
}

function useFontLoad() {
  const [loadMs, setLoadMs] = useState(2500);
  const [start, setStart] = useState(() => performance.now());
  const [now, setNow] = useState(() => performance.now());
  const elapsed = now - start;
  const loading = elapsed < loadMs;
  useEffect(() => {
    if (!loading) return;
    let raf = 0;
    const tick = () => {
      setNow(performance.now());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loading, start]);
  const reload = () => {
    const t = performance.now();
    setStart(t);
    setNow(t);
  };
  return { loadMs, setLoadMs, elapsed: Math.min(elapsed, loadMs), loaded: !loading, reload };
}

/* ── metric-matched fallback (computed like Fontaine / next/font do) ── */

const SAMPLE = "Add SSO enforcement toggle to workspace settings. Admins can require single sign-on for every member";
let fallbackReady: Promise<void> | null = null;
function ensureFallback() {
  if (fallbackReady) return fallbackReady;
  fallbackReady = (async () => {
    try {
      await document.fonts.load('14px "Geist Variable"');
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = '14px "Geist Variable"';
      const geist = ctx.measureText(SAMPLE).width;
      ctx.font = "14px Arial, Helvetica, sans-serif";
      const arial = ctx.measureText(SAMPLE).width;
      const sa = geist / arial;
      const face = new FontFace("TFL Geist Fallback", 'local("Arial"), local("ArialMT"), local("Helvetica"), local("Liberation Sans")', {
        // Geist: unitsPerEm 1000, ascender 1005, descender -295, lineGap 0
        ascentOverride: `${(100.5 / sa).toFixed(2)}%`,
        descentOverride: `${(29.5 / sa).toFixed(2)}%`,
        lineGapOverride: "0%",
        sizeAdjust: `${(sa * 100).toFixed(2)}%`,
      } as FontFaceDescriptors & { sizeAdjust: string });
      await face.load();
      document.fonts.add(face);
    } catch {
      /* fall back to plain Arial */
    }
  })();
  return fallbackReady;
}

/* ── layout-shift score for the page (Layout Instability API math) ── */

type Rects = Map<string, DOMRect>;
function snapshot(page: HTMLElement): Rects {
  const base = page.getBoundingClientRect();
  const k = page.offsetWidth ? base.width / page.offsetWidth : 1; // undo any frame scale transform
  const m: Rects = new Map();
  page.querySelectorAll<HTMLElement>("[data-track]").forEach((n) => {
    const r = n.getBoundingClientRect();
    m.set(n.dataset.track!, new DOMRect((r.left - base.left) / k, (r.top - base.top) / k + page.scrollTop, r.width / k, r.height / k));
  });
  return m;
}
function shiftScore(a: Rects, b: Rects, W: number, H: number) {
  const cell = 4;
  const cols = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  const hit = new Uint8Array(cols * rows);
  let maxDist = 0;
  const paint = (r: DOMRect) => {
    for (let y = Math.max(0, Math.floor(r.top / cell)); y < Math.min(rows, Math.ceil(r.bottom / cell)); y++)
      for (let x = Math.max(0, Math.floor(r.left / cell)); x < Math.min(cols, Math.ceil(r.right / cell)); x++) hit[y * cols + x] = 1;
  };
  a.forEach((ra, k) => {
    const rb = b.get(k);
    if (!rb) return;
    const d = Math.max(Math.abs(ra.left - rb.left), Math.abs(ra.top - rb.top));
    if (d < 1) return;
    maxDist = Math.max(maxDist, d);
    paint(ra);
    paint(rb);
  });
  let n = 0;
  for (let i = 0; i < hit.length; i++) n += hit[i];
  return { score: (n / hit.length) * (maxDist / Math.max(W, H)), maxDist };
}

/* ── the product page ─────────────────────────────────────────── */

type FontState = "invisible" | "fallback" | "web";

function ReviewPage({ font, fallbackClass, pageRef, approved, onApprove }: { font: FontState; fallbackClass: string; pageRef: RefObject<HTMLDivElement | null>; approved: boolean; onApprove: () => void }) {
  const cls = font === "web" ? "tfl-web" : `${fallbackClass} ${font === "invisible" ? "tfl-invisible" : ""}`;
  return (
    <div className={`tfl-page ${cls}`} ref={pageRef}>
      <div className="tfl-crumb" data-track="crumb">
        <Icon name="layers" size={13} /> Infra hardening <Icon name="chevron-right" size={12} /> REL-141
      </div>
      <h2 className="tfl-title" data-track="title">
        Add SSO enforcement toggle to workspace settings
      </h2>
      <p className="tfl-desc" data-track="desc">
        Admins can require single sign-on for every member of the workspace. When enforcement is on, password logins are disabled, existing sessions are revoked after a grace period of 24 hours, and guests from other domains are prompted to link an identity provider.
      </p>
      <div className="tfl-review" data-track="review">
        <span className="tfl-review__who" data-track="who">
          <Avatar id="mina" size={18} /> Mina Park requested your review
        </span>
        <span className="tfl-review__btns">
          <button className="dk-btn" data-track="comment">
            Comment
          </button>
          <button className="dk-btn" data-track="changes">
            Request changes
          </button>
          <button className={`dk-btn dk-btn--primary tfl-approve`} data-track="approve" onClick={onApprove}>
            {approved ? <Icon name="check" size={14} /> : null}
            {approved ? "Approved" : "Approve"}
          </button>
        </span>
      </div>
      <ul className="tfl-activity">
        {[
          ["tomas", "Tomás Reyes", "linked a pull request", "2h"],
          ["priya", "Priya Shah", "commented on the grace period", "4h"],
        ].map(([id, n, what, t]) => (
          <li key={id} data-track={`act-${id}`}>
            <Avatar id={id} size={18} />
            <span>
              <b>{n}</b> {what}
            </span>
            <span className="tfl-ago">{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Display = "swap" | "optional";

function Demo({ v }: { v: "bad" | "good" }) {
  const bad = v === "bad";
  const net = useFontLoad();
  const [display, setDisplay] = useState<Display>("swap");
  const [approved, setApproved] = useState(false);
  const [ready, setReady] = useState(bad);
  const pageRef = useRef<HTMLDivElement>(null);
  const prev = useRef<{ font: FontState; rects: Rects } | null>(null);
  const [cls, setCls] = useState(0);
  const [moved, setMoved] = useState(0);
  const [ghost, setGhost] = useState<{ r: DOMRect; dy: number } | null>(null);

  useEffect(() => {
    if (!bad) ensureFallback().then(() => setReady(true));
  }, [bad]);

  let font: FontState;
  if (net.loaded) font = !bad && display === "optional" && net.loadMs > OPTIONAL_MS ? "fallback" : "web";
  else if (bad) font = net.elapsed < BLOCK_MS ? "invisible" : "fallback";
  else font = "fallback";

  // measure the shift caused by the font swap
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || !ready) return;
    const rects = snapshot(page);
    const p = prev.current;
    if (p && p.font !== "web" && font === "web") {
      const { score, maxDist } = shiftScore(p.rects, rects, page.clientWidth, page.clientHeight);
      setCls((c) => c + score);
      setMoved(Math.round(maxDist));
      const a = p.rects.get("approve");
      const b = rects.get("approve");
      if (bad && a && b && Math.abs(b.top - a.top) + Math.abs(b.left - a.left) > 3) setGhost({ r: a, dy: Math.round(b.top - a.top) });
    }
    prev.current = { font, rects };
  }, [font, ready, bad]);

  useEffect(() => {
    if (!ghost) return;
    const t = window.setTimeout(() => setGhost(null), 2600);
    return () => window.clearTimeout(t);
  }, [ghost]);

  const reload = () => {
    prev.current = null;
    setCls(0);
    setMoved(0);
    setGhost(null);
    setApproved(false);
    net.reload();
  };

  const phase =
    font === "invisible" ? "Invisible text (block period)" : font === "fallback" ? (net.loaded ? "Fallback kept · Geist cached for next visit" : bad ? "Fallback: Times New Roman" : "Fallback: Arial, metric-matched") : "Geist";
  const pct = (net.elapsed / net.loadMs) * 100;

  return (
    <div className="tfl-root">
      <DemoStrip>
        <StripButton onClick={reload}>
          <Icon name="refresh" size={12} /> Reload page
        </StripButton>
        <label className="tfl-throttle">
          <input type="range" min={300} max={4500} step={100} value={net.loadMs} onChange={(e) => net.setLoadMs(Number(e.target.value))} aria-label="Font download time" />
          <span className="tfl-throttle__v">
            {netName(net.loadMs)} · {(net.loadMs / 1000).toFixed(1)}s
          </span>
        </label>
        {!bad && (
          <Seg
            label="font-display"
            value={display}
            onChange={setDisplay}
            options={[
              { id: "swap", label: "swap" },
              { id: "optional", label: "optional" },
            ]}
          />
        )}
        <span className="dk-grow" />
        <Meter tone={moved > 2 ? "bad" : "good"}>
          CLS {cls.toFixed(3)} · moved {moved}px
        </Meter>
      </DemoStrip>
      <div className="tfl-net" aria-live="polite">
        <span className="tfl-net__file">geist-latin.woff2</span>
        <span className="tfl-net__bar">
          <span style={{ transform: `scaleX(${pct / 100})` }} className={net.loaded ? "is-done" : ""} />
        </span>
        <span className="tfl-net__phase">{phase}</span>
      </div>
      <div className="tfl-stage">
        {ready ? (
          <ReviewPage font={font} fallbackClass={bad ? "tfl-times" : "tfl-matched"} pageRef={pageRef} approved={approved} onApprove={() => setApproved(true)} />
        ) : (
          <div className="tfl-page" />
        )}
        {ghost && (
          <>
            <span className="tfl-ghost" style={{ left: ghost.r.left, top: ghost.r.top - (pageRef.current?.scrollTop ?? 0), width: ghost.r.width, height: ghost.r.height }} />
            <Note tone="bad">Approve jumped {Math.abs(ghost.dy)}px {ghost.dy > 0 ? "down" : "up"} when Geist replaced Times: a click aimed at the old spot misses.</Note>
          </>
        )}
      </div>
    </div>
  );
}

export function Bad() {
  return <Demo v="bad" />;
}
export function Good() {
  return <Demo v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Press Reload page and try to click Approve as soon as you can read it. Drag the throttle past 3s to see the block period run out.",
  height: 480,
};
