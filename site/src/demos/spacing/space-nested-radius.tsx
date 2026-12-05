import { useRef, useState, type CSSProperties } from "react";
import "./space-nested-radius.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSeg, SpSlider, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";
type BadMode = "same" | "square";

interface Pair {
  name: string;
  corners: { ox: number; oy: number; R: number; ix: number; iy: number; r: number; band: number; flip: boolean }[];
}

function measure(c: Ctx): Pair[] {
  return c.qa("[data-r-outer]").flatMap((outer) => {
    const inner = outer.querySelector<HTMLElement>("[data-r-inner]");
    if (!inner) return [];
    const O = c.box(outer);
    const I = c.box(inner);
    const R = parseFloat(getComputedStyle(outer).borderTopLeftRadius) || 0;
    const r = parseFloat(getComputedStyle(inner).borderTopLeftRadius) || 0;
    const k = Math.SQRT1_2;
    const corner = (flip: boolean) => {
      // circle centers; flip = top-right corner (mirror x)
      const ox = flip ? O.r - R : O.x + R;
      const oy = O.y + R;
      const ix = flip ? I.r - r : I.x + r;
      const iy = I.y + r;
      // points on each arc at 45°, then the band between them
      const sx = flip ? 1 : -1;
      const px = ox + sx * R * k;
      const py = oy - R * k;
      const qx = ix + sx * r * k;
      const qy = iy - r * k;
      return { ox, oy, R, ix, iy, r, band: Math.hypot(px - qx, py - qy), flip };
    };
    // only the corners the inner shape actually nests into
    const corners = [];
    if (I.x - O.x < Math.max(R, 1)) corners.push(corner(false));
    if (O.r - I.r < Math.max(R, 1)) corners.push(corner(true));
    return corners.length ? [{ name: outer.dataset.rOuter!, corners }] : [];
  });
}

function Scene({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [mode, setMode] = useState<BadMode>("same");
  const [pad, setPad] = useState(8);
  const [view, setView] = useState(0);
  const [menu, setMenu] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const pairs = useMeasure(stage, on, measure, [mode, pad, view, menu]);
  const p = v === "good" ? pad : 8;
  const vars = { "--pad": `${p}px` } as CSSProperties;
  const edgeBand = pairs?.[0]?.corners[0];

  return (
    <div className={`sp-root snr-root snr-${v} snr-${v === "bad" ? mode : "concentric"}`} style={vars}>
      <div className="sp-stage" ref={stage}>
        <div className="snr-canvas">
          <article className="snr-card" data-r-outer="card">
            <div className="snr-thumb" data-r-inner>
              <div className="snr-thumb__art" aria-hidden>
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="snr-meta">
              <div>
                <div className="snr-name">Atlas hero v3.fig</div>
                <div className="snr-sub">Edited by Ada · 12m</div>
              </div>
              <button type="button" className="snr-more" aria-label="More actions" aria-expanded={menu} onClick={() => setMenu((x) => !x)}>
                <Icon name="more-h" size={16} />
              </button>
            </div>
            {menu && (
              <div className="snr-menu" role="menu" data-r-outer="menu">
                <button type="button" role="menuitem" className="snr-item is-hot" data-r-inner>
                  <Icon name="external" size={14} /> Open in Figma
                </button>
                <button type="button" role="menuitem" className="snr-item">
                  <Icon name="link" size={14} /> Copy link
                </button>
                <button type="button" role="menuitem" className="snr-item">
                  <Icon name="download" size={14} /> Download
                </button>
              </div>
            )}
          </article>

          <div className="snr-side">
            <div className="snr-seg" role="radiogroup" aria-label="View" data-r-outer="seg">
              <span className="snr-seg__thumb" data-r-inner style={{ transform: `translateX(${view * 100}%)` }} aria-hidden />
              {["Board", "List", "Timeline"].map((l, i) => (
                <button key={l} type="button" role="radio" aria-checked={view === i} className="snr-seg__opt" onClick={() => setView(i)}>
                  {l}
                </button>
              ))}
            </div>
            <p className="snr-cap">Files · Atlas launch</p>
          </div>
        </div>
        {pairs && (
          <svg className="sp-layer snr-svg" aria-hidden width="100%" height="100%">
            {pairs.flatMap((pr) =>
              pr.corners.map((k, i) => {
                const same = Math.hypot(k.ox - k.ix, k.oy - k.iy) < 0.75;
                const col = same ? "#16a34a" : "#dc2626";
                return (
                  <g key={`${pr.name}${i}`}>
                    {k.R > 0 && <circle cx={k.ox} cy={k.oy} r={k.R} fill="none" stroke="#2563eb" strokeWidth={1} />}
                    {k.r > 0 ? <circle cx={k.ix} cy={k.iy} r={k.r} fill="none" stroke={col} strokeWidth={1} strokeDasharray="3 2" /> : null}
                    <circle cx={k.ox} cy={k.oy} r={1.8} fill="#2563eb" />
                    <circle cx={k.ix} cy={k.iy} r={1.8} fill={col} />
                  </g>
                );
              }),
            )}
          </svg>
        )}
        {pairs && (
          <div className="sp-layer" aria-hidden>
            {pairs.map((pr) => {
              const k = pr.corners[0];
              const ok = Math.hypot(k.ox - k.ix, k.oy - k.iy) < 0.75;
              return (
                <span key={pr.name} className={`snr-tag ${ok ? "is-ok" : "is-bad"}`} style={{ left: k.ox - k.R, top: k.oy - k.R - 6 }}>
                  {Math.round(k.R)} / {Math.round(k.r)} · corner gap {k.band.toFixed(1)}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <DemoStrip
        readout={
          v === "good" ? (
            <Readout tone="good">
              inner = max(0, 16 − {p}) = {Math.max(0, 16 - p)}
            </Readout>
          ) : edgeBand ? (
            <Readout tone="bad">
              8px padding → {edgeBand.band.toFixed(1)}px at the corner
            </Readout>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show radius circles
        </SpToggle>
        {v === "bad" ? (
          <SpSeg
            label="Inner corner"
            value={mode}
            onChange={setMode}
            options={[
              { v: "same", label: "Same radius" },
              { v: "square", label: "Square" },
            ]}
          />
        ) : (
          <SpSlider label="Padding" value={pad} min={0} max={20} onChange={setPad} format={(n) => `${n}px`} />
        )}
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Scene v="bad" />;
}
export function Good() {
  return <Scene v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Look at the thumbnail's top corners and the segmented control's thumb, then turn on Show radius circles. On the right, drag Padding.",
  height: 440,
};
