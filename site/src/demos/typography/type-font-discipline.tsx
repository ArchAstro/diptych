import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./type-font-discipline.css";
import { Avatar } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, Meter, StripToggle } from "./typ-shared";

const CARDS = [
  {
    title: "Status page beta",
    body: "Public page with component health, incident history and an email digest for subscribers.",
    owner: "ada",
    meta: "Ada Okafor · Due Dec 12",
    code: "relay deploy --project atlas",
  },
  {
    title: "Incident pipeline",
    body: "Turn a firing alert into a draft update that on-call can edit and publish in one step.",
    owner: "tomas",
    meta: "Tomás Reyes · Due Dec 18",
    code: "relay alerts route --sev 1",
  },
];

const short = (family: string) => family.split(",")[0].replace(/["']/g, "").replace(" Variable", "").trim();

/** Reads the computed type of every [data-t] node so the counts are real, not hard-coded. */
function useTypeCensus(root: RefObject<HTMLElement | null>, inspect: boolean) {
  const [census, setCensus] = useState({ families: 0, weights: 0, sizes: 0 });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fam = new Set<string>();
    const wgt = new Set<string>();
    const siz = new Set<string>();
    el.querySelectorAll<HTMLElement>("[data-t]").forEach((n) => {
      const cs = getComputedStyle(n);
      const f = short(cs.fontFamily);
      const size = Math.round(parseFloat(cs.fontSize));
      fam.add(f);
      wgt.add(cs.fontWeight);
      siz.add(String(size));
      n.dataset.spec = `${f} ${size}/${cs.fontWeight}${cs.fontStyle === "italic" ? " italic" : ""}`;
    });
    setCensus({ families: fam.size, weights: wgt.size, sizes: siz.size });
  }, [root, inspect]);
  return census;
}

function Dashboard({ v }: { v: "bad" | "good" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inspect, setInspect] = useState(false);
  const c = useTypeCensus(ref, inspect);
  const bad = v === "bad";
  return (
    <div className="tfd-root">
      <DemoStrip>
        <StripToggle on={inspect} onChange={setInspect}>
          Inspect type
        </StripToggle>
        <span className="dk-grow" />
        <Meter tone={bad ? "bad" : "good"}>
          {c.families} families · {c.weights} weights · {c.sizes} sizes
        </Meter>
      </DemoStrip>
      <div ref={ref} className={`tfd-page tfd-${v} ${inspect ? "is-inspect" : ""}`}>
        <header className="tfd-head">
          <div className="tfd-crumb" data-t>
            Halcyon Labs / Projects
          </div>
          <h1 data-t>Atlas launch</h1>
          <p className="tfd-lede" data-t>
            Public status page and incident comms, shipping with Relay 4.2.
          </p>
        </header>
        <div className="tfd-kpis">
          {[
            ["Open issues", "14"],
            ["Due this week", "3"],
            ["Done", "68%"],
          ].map(([k, n]) => (
            <div className="tfd-kpi" key={k}>
              <span className="tfd-kpi__k" data-t>
                {k}
              </span>
              <span className="tfd-kpi__n" data-t>
                {n}
              </span>
            </div>
          ))}
        </div>
        <h2 data-t>Milestones</h2>
        <div className="tfd-cards">
          {CARDS.map((card) => (
            <article className="tfd-card" key={card.title}>
              <h3 data-t>{card.title}</h3>
              <p className="tfd-body" data-t>
                {card.body}
              </p>
              <code className="tfd-code" data-t>
                {card.code}
              </code>
              <div className="tfd-meta">
                <Avatar id={card.owner} size={18} />
                <span data-t>{card.meta}</span>
                <span className="dk-grow" />
                <Icon name="more-h" size={16} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Bad() {
  return <Dashboard v="bad" />;
}
export function Good() {
  return <Dashboard v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on Inspect type in each pane and compare how many families, weights and sizes it takes to say the same thing.",
  height: 500,
};
