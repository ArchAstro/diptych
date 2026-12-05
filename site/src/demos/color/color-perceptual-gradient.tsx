import { useLayoutEffect, useRef, useState } from "react";
import "./color-perceptual-gradient.css";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { contrast, fmtRatio, mix, rgbToHex, rgbToOklch, type Space } from "./color-shared";
import { DemoStrip, Meter, Ratio, Seg, StripToggle } from "./color-shared-ui";

const S = Math.SQRT1_2;
/** Position along a 135deg CSS gradient line (0..1) for a point in a w×h box. */
const tAt = (x: number, y: number, w: number, h: number) => Math.min(1, Math.max(0, ((x - w / 2) * S + (y - h / 2) * S) / ((w + h) * S) + 0.5));

const SPACES: { id: Space; label: string }[] = [
  { id: "srgb", label: "srgb" },
  { id: "oklab", label: "oklab" },
  { id: "oklch", label: "oklch" },
];

interface Spec {
  a: string;
  b: string;
  css: (space: Space) => string;
}
const BAD: Spec = { a: "#0000ff", b: "#ffff00", css: (s) => `linear-gradient(in ${s} 135deg, #0000ff, #ffff00)` };
const GOOD: Spec = {
  a: "#7552db",
  b: "#cc4da9",
  css: (s) => `linear-gradient(in ${s} 135deg, oklch(0.55 0.2 290), oklch(0.62 0.19 340))`,
};

function Banner({ spec, space, good, noise }: { spec: Spec; space: Space; good: boolean; noise: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const [probe, setProbe] = useState<{ x: number; y: number; c: string } | null>(null);
  const [edges, setEdges] = useState<{ start: string; end: string } | null>(null);
  const toast = useToast();
  const at = (t: number) => rgbToHex(mix(spec.a, spec.b, t, space));

  useLayoutEffect(() => {
    const box = ref.current;
    const hd = headRef.current;
    if (!box || !hd) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const r = hd.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(hd);
      const tr = range.getBoundingClientRect(); // actual text extent, not the block
      const x0 = tr.left - b.left;
      const x1 = tr.right - b.left;
      const ym = r.top - b.top + r.height / 2;
      setEdges({ start: at(tAt(x0, ym, b.width, b.height)), end: at(tAt(x1, ym, b.width, b.height)) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, spec]);

  return (
    <div
      ref={ref}
      className={`pg-banner ${good ? "pg-banner--good" : "pg-banner--bad"} ${noise ? "pg-noise" : ""}`}
      style={{ backgroundImage: spec.css(space) }}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - b.left;
        const y = e.clientY - b.top;
        setProbe({ x, y, c: at(tAt(x, y, b.width, b.height)) });
      }}
      onPointerLeave={() => setProbe(null)}
    >
      <div className="pg-banner__copy">
        <span className="pg-eyebrow">Halcyon Labs workspace</span>
        <h2 ref={headRef}>Welcome to Relay, Mina</h2>
        <p>Set up your first project and invite the team in under two minutes.</p>
        <button className={good ? "pg-cta-good" : "pg-cta-bad"} onClick={() => toast.show("Let’s create your first project")}>
          Get started <Icon name="arrow-right" size={14} />
        </button>
      </div>
      {edges && (
        <span className="pg-edges" aria-hidden>
          Heading <Ratio fg="#fff" bg={edges.start} min={3} compact /> → <Ratio fg="#fff" bg={edges.end} min={3} compact />
        </span>
      )}
      {probe && (
        <span className="pg-probe" style={{ left: probe.x, top: probe.y }}>
          <i style={{ background: probe.c }} />
          white {fmtRatio(contrast("#fff", probe.c))}:1
        </span>
      )}
      {toast.node}
    </div>
  );
}

function Variant({ good }: { good: boolean }) {
  const [space, setSpace] = useState<Space>(good ? "oklab" : "srgb");
  const [noise, setNoise] = useState(good);
  const spec = good ? GOOD : BAD;
  const mid = rgbToHex(mix(spec.a, spec.b, 0.5, space));
  const midC = rgbToOklch(mix(spec.a, spec.b, 0.5, space)).c;
  return (
    <div className="pg-root">
      <div className="pg-main">
        <Banner spec={spec} space={space} good={good} noise={noise} />
        <div className="pg-row">
          <div className={`pg-dark ${good ? "pg-dark--good" : "pg-dark--bad"} ${noise ? "pg-noise" : ""}`}>
            <span className="pg-eyebrow">What’s new · v4.2</span>
            <b>Timeline view is here</b>
            <span className="pg-dark__sub">Plan launches across teams on one canvas.</span>
          </div>
          <div className="pg-mid">
            <span className="pg-mid__sw" style={{ background: mid }} />
            <span className="dk-tiny dk-faint">Midpoint</span>
            <span className="dk-mono dk-tiny">{mid}</span>
            <span className={`dk-tiny ${midC < 0.04 ? "pg-gray" : "dk-faint"}`}>C {midC.toFixed(3)}</span>
          </div>
        </div>
      </div>
      {!good && space === "srgb" && <Note tone="bad">
          Midpoint is flat gray {mid}. White text over the yellow corner: {fmtRatio(contrast("#fff", BAD.b))}:1.
        </Note>}
      <DemoStrip>
        <span className="clr-strip__label">Interpolate in</span>
        <Seg label="Color space" value={space} onChange={setSpace} options={SPACES} />
        <StripToggle on={noise} onChange={setNoise}>
          3% noise
        </StripToggle>
        <Meter tone={midC < 0.04 ? "bad" : "neutral"}>mid chroma {midC.toFixed(2)}</Meter>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Variant good={false} />;
}
export function Good() {
  return <Variant good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Hover across each banner to probe white-text contrast, then switch srgb → oklab.",
  height: 430,
};
