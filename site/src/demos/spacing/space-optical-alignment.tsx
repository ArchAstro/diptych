import { useRef, useState } from "react";
import "./space-optical-alignment.css";
import { Icon } from "../kit/Icon";
import { useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSeg, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";

/** Play triangle. Bad centers its bounding box; Good shifts it +2 toward the point (fixed in the asset). */
function Play({ size, shift }: { size: number; shift: number }) {
  const pts = [
    [6.5 + shift, 4.5],
    [16 + shift, 10],
    [6.5 + shift, 15.5],
  ];
  // bbox of the un-shifted triangle is x 6.5..16 → centered at 11.25; move it to 10 so the *box* is centered
  const dx = -1.25;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <polygon data-tri points={pts.map(([x, y]) => `${x + dx},${y}`).join(" ")} fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth={1} />
    </svg>
  );
}

/** Label with a zero-height baseline marker so the overlay can find the real baseline. */
function Label({ children }: { children: string }) {
  return (
    <span className="soa-label" data-label>
      {children}
      <i className="soa-bl" data-bl aria-hidden />
    </span>
  );
}

interface Mark {
  bx: number;
  by: number;
  ox: number;
  oy: number;
  box: { x: number; y: number; w: number; h: number };
  dx: number;
  dy: number;
  name: string;
}

function measure(c: Ctx, zoom: number): Mark[] {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  return c.qa("[data-opt]").map((el) => {
    const B = c.box(el);
    const bx = B.x + B.w / 2;
    const by = B.y + B.h / 2;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    let centroid: [number, number] | null = null;
    // icon ink
    el.querySelectorAll<SVGGraphicsElement>("svg [data-tri], svg path").forEach((shape) => {
      const svg = shape.ownerSVGElement!;
      const S = c.box(svg);
      const k = S.w / 20;
      const bb = shape.getBBox();
      x0 = Math.min(x0, S.x + bb.x * k);
      x1 = Math.max(x1, S.x + (bb.x + bb.width) * k);
      y0 = Math.min(y0, S.y + bb.y * k);
      y1 = Math.max(y1, S.y + (bb.y + bb.height) * k);
      if (shape.hasAttribute("data-tri") && !el.querySelector("[data-label]")) {
        const p = (shape as SVGPolygonElement).points;
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < p.numberOfItems; i++) {
          sx += p.getItem(i).x;
          sy += p.getItem(i).y;
        }
        centroid = [S.x + (sx / 3) * k, S.y + (sy / 3) * k];
      }
    });
    // text ink: advance box horizontally, cap band (baseline − cap height) vertically
    const label = el.querySelector<HTMLElement>("[data-label]");
    if (label && g) {
      const text = label.firstChild;
      const range = document.createRange();
      if (text) range.selectNodeContents(text);
      const L = c.box(range);
      const bl = c.box(label.querySelector("[data-bl]")!).b;
      const cs = getComputedStyle(label);
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const cap = g.measureText("H").actualBoundingBoxAscent * zoom;
      x0 = Math.min(x0, L.x);
      x1 = Math.max(x1, L.r);
      y0 = Math.min(y0, bl - cap);
      y1 = Math.max(y1, bl);
    }
    const [ox, oy] = centroid ?? [(x0 + x1) / 2, (y0 + y1) / 2];
    return {
      bx,
      by,
      ox,
      oy,
      box: { x: B.x, y: B.y, w: B.w, h: B.h },
      dx: (ox - bx) / zoom,
      dy: (oy - by) / zoom,
      name: el.dataset.opt!,
    };
  });
}

const fmt = (n: number) => `${n > 0.05 ? "+" : n < -0.05 ? "−" : "±"}${Math.abs(n).toFixed(1)}`;

function Toolbar({ v }: { v: Variant }) {
  const params = typeof location !== "undefined" ? /[?&]zoom=(\d)/.exec(location.hash) : null;
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [zoom, setZoom] = useState<"1" | "2">(params?.[1] === "2" ? "2" : "1");
  const [running, setRunning] = useState(false);
  const toast = useToast();
  const stage = useRef<HTMLDivElement>(null);
  const z = Number(zoom);
  const marks = useMeasure(stage, on, (c) => measure(c, z), [zoom, running]);
  const worst = marks ? Math.max(...marks.map((m) => Math.max(Math.abs(m.dy), m.name === "play" ? Math.abs(m.dx) : 0))) : 0;

  const run = () => {
    setRunning(true);
    toast.show("Nightly sync started · 214 issues queued");
    window.setTimeout(() => setRunning(false), 1600);
  };

  return (
    <div className={`sp-root soa-root soa-${v}`}>
      <div className="sp-stage" ref={stage}>
        <div className="soa-page">
          <div className="soa-zoom" style={{ transform: `scale(${z})` }}>
            <div className="soa-titlerow">
              <h2 className="soa-title">Nightly sync</h2>
              <span className="soa-badge" data-opt="badge">
                <Label>Beta</Label>
              </span>
            </div>
            <p className="soa-sub">Mirrors GitHub issues into Relay every night at 02:00.</p>
            <div className="soa-actions">
              <button type="button" className="soa-play" data-opt="play" aria-label="Run now" onClick={run}>
                <Play size={18} shift={v === "good" ? 2 : 0} />
              </button>
              <button type="button" className="soa-btn" data-opt="run" onClick={run} disabled={running}>
                <Play size={14} shift={0} />
                <Label>{running ? "Running" : "Run"}</Label>
              </button>
              <button type="button" className="soa-btn soa-btn--primary" data-opt="new">
                <Icon name="plus" size={14} stroke={2} />
                <Label>New issue</Label>
              </button>
            </div>
          </div>
          {z === 1 && (
            <ul className="soa-history" aria-label="Recent runs">
              {[
                ["Today 02:00", "214 synced", "ok"],
                ["Yesterday 02:00", "198 synced", "ok"],
                ["Dec 3 02:00", "Rate limited · retried", "warn"],
              ].map(([t, d, s]) => (
                <li key={t}>
                  <span className={`soa-dot soa-dot--${s}`} />
                  <span className="soa-h-t">{t}</span>
                  <span className="soa-h-d">{d}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {marks && (
          <div className="sp-layer" aria-hidden>
            {marks.map((m) => (
              <div key={m.name}>
                <div className="soa-cross soa-cross--geo" style={{ left: m.box.x, top: m.by, width: m.box.w }} />
                <div className="soa-cross soa-cross--geo soa-cross--v" style={{ top: m.box.y, left: m.bx, height: m.box.h }} />
                <div className="soa-cross soa-cross--opt" style={{ left: m.box.x, top: m.oy, width: m.box.w }} />
                <div className="soa-cross soa-cross--opt soa-cross--v" style={{ top: m.box.y, left: m.ox, height: m.box.h }} />
                <span className={`soa-tag${Math.max(Math.abs(m.dx), Math.abs(m.dy)) >= 1 ? " is-off" : ""}`} style={{ left: m.bx, top: m.box.y + m.box.h + 4 }}>
                  Δx {fmt(m.dx)} Δy {fmt(m.dy)}
                </span>
              </div>
            ))}
          </div>
        )}
        {toast.node}
      </div>
      <DemoStrip
        readout={
          marks ? (
            <Readout tone={worst < 0.6 ? "good" : "bad"}>
              <i className="soa-key soa-key--geo" /> box <i className="soa-key soa-key--opt" /> ink
            </Readout>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show centerlines
        </SpToggle>
        <SpSeg
          label="Zoom"
          value={zoom}
          onChange={setZoom}
          options={[
            { v: "1", label: "1×" },
            { v: "2", label: "2×" },
          ]}
        />
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Toolbar v="bad" />;
}
export function Good() {
  return <Toolbar v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Zoom to 2× and look at the round play button and the Beta badge, then turn on Show centerlines.",
  height: 420,
};
