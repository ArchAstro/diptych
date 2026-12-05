import { useLayoutEffect, useRef, useState } from "react";
import "./type-leading-by-size.css";
import { Avatar } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, Seg, StripLabel, StripToggle } from "./typ-shared";

const BODY = [
  "We are moving every Relay service from the legacy VM fleet to the shared Kubernetes platform before the end of Q1. The migration is sequenced by risk: stateless services first, then workers, and the billing database last, after a full rehearsal in staging.",
  "Each team owns its own cutover and rollback plan. Infra hardening provides the templates, the dashboards and a weekly office hour, and will pair with any team that asks.",
];

type Mode = "loose" | "tight";

function Doc({ cls, lines }: { cls: string; lines: boolean }) {
  const ref = useRef<HTMLElement>(null);
  // Label every text block with its real computed size / line-height.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>("[data-lh]").forEach((n) => {
      const cs = getComputedStyle(n);
      const fs = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight);
      n.dataset.lh = `${Math.round(fs)}/${Math.round(lh)} · ${(lh / fs).toFixed(2)}`;
    });
  }, [cls, lines]);
  return (
    <article ref={ref} className={`tlb-doc ${cls} ${lines ? "is-lines" : ""}`}>
      <div className="tlb-crumb" data-lh>
        Infra hardening · Planning doc
      </div>
      <h1 data-lh>Quarterly planning for the platform migration</h1>
      <p className="tlb-sub" data-lh>
        What moves, in which order, and who signs off on each cutover.
      </p>
      <div className="tlb-meta" data-lh>
        <Avatar id="mina" size={16} /> Mina Park · Edited 3h ago
      </div>
      {BODY.map((b, i) => (
        <p className="tlb-body" key={i} data-lh>
          {b}
        </p>
      ))}
    </article>
  );
}

export function Bad() {
  const [mode, setMode] = useState<Mode>("loose");
  const [lines, setLines] = useState(false);
  return (
    <div className="tlb-root">
      <DemoStrip>
        <StripLabel>Global rule</StripLabel>
        <Seg
          label="Global line-height"
          value={mode}
          onChange={setMode}
          options={[
            { id: "loose", label: "body { line-height: 1.6 }" },
            { id: "tight", label: "1.1" },
          ]}
        />
        <span className="dk-grow" />
        <StripToggle on={lines} onChange={setLines}>
          Line boxes
        </StripToggle>
      </DemoStrip>
      <div className="tlb-scroll">
        <Doc cls={`tlb-bad tlb-bad--${mode}`} lines={lines} />
      </div>
    </div>
  );
}

export function Good() {
  const [lines, setLines] = useState(false);
  return (
    <div className="tlb-root">
      <DemoStrip>
        <StripLabel>Per-token line-height</StripLabel>
        <span className="dk-grow" />
        <StripToggle on={lines} onChange={setLines}>
          Line boxes
        </StripToggle>
      </DemoStrip>
      <div className="tlb-scroll">
        <Doc cls="tlb-good" lines={lines} />
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on Line boxes: in Bad, flip between 1.6 and 1.1 and watch the title fall apart or the body fuse; in Good each size gets its own leading.",
  height: 520,
};
