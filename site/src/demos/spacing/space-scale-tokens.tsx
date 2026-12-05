import { useRef, useState } from "react";
import "./space-scale-tokens.css";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SCALE, SpanLayer, SpToggle, TOKEN, distinct, gap, inset, spans, useMeasure, type Ctx, type Span } from "./sp-shared";

type Variant = "bad" | "good";

const STATS = {
  "7d": [
    { label: "Open issues", value: "48", delta: "+6 this week", up: true },
    { label: "Cycle time", value: "3.2d", delta: "−0.4d vs last", up: false },
    { label: "Shipped", value: "17", delta: "+3 this week", up: true },
  ],
  "30d": [
    { label: "Open issues", value: "48", delta: "−11 this month", up: false },
    { label: "Cycle time", value: "3.6d", delta: "−1.1d vs last", up: false },
    { label: "Shipped", value: "64", delta: "+9 this month", up: true },
  ],
};

const ACTIVITY = [
  { who: "tomas", what: "moved", target: "REL-142 Invoice PDF currency", to: "In progress", when: "4m" },
  { who: "priya", what: "commented on", target: "REL-139 Onboarding checklist", when: "18m" },
  { who: "ada", what: "completed", target: "REL-128 Press kit download page", when: "1h" },
  { who: "sam", what: "created", target: "REL-136 Proration preview", when: "3h" },
  { who: "leo", what: "attached a file to", target: "REL-137 Launch page hero", when: "5h" },
];

function measure(c: Ctx, v: Variant): Span[] {
  const tag = v === "good" ? (n: number) => TOKEN[n] : undefined;
  const q = c.q;
  const cards = c.qa("[data-m=card]");
  const out: (Span | null)[] = [
    inset(c, q("[data-m=header]"), q("[data-m=htext]"), "top", { tag, tone: "pad", side: "end" }),
    inset(c, q("[data-m=header]"), q("[data-m=htext]"), "left", { tag, tone: "pad" }),
    inset(c, q("[data-m=body]"), q("[data-m=cards]"), "top", { tag, side: "end" }),
    inset(c, q("[data-m=body]"), q("[data-m=cards]"), "left", { tag }),
    gap(c, cards[0], cards[1], "x", { tag, tone: "gap", side: "end" }),
    gap(c, cards[1], cards[2], "x", { tag, tone: "gap", side: "end" }),
  ];
  cards.forEach((card, i) => {
    // Good: every card is identical, so one card's insets say it all.
    if (v === "good" && i > 0) return;
    out.push(inset(c, card, card.querySelector("[data-m=clabel]"), "left", { tag, side: "end" }));
    out.push(inset(c, card, card.querySelector("[data-m=clabel]"), "top", { tag, side: "end" }));
  });
  out.push(gap(c, cards[0]?.querySelector("[data-m=clabel]") ?? null, cards[0]?.querySelector("[data-m=cvalue]") ?? null, "y", { tag, side: "end" }));
  out.push(gap(c, q("[data-m=cards]"), q("[data-m=h2]"), "y", { tag, side: "start" }));
  out.push(gap(c, q("[data-m=h2]"), q("[data-m=list]"), "y", { tag, side: "start" }));
  const row = q("[data-m=row]");
  out.push(inset(c, row, row?.querySelector("[data-m=rowin]") ?? null, "top", { tag, side: "end" }));
  out.push(inset(c, row, row?.querySelector("[data-m=rowin]") ?? null, "left", { tag }));
  out.push(gap(c, row?.querySelector(".dk-avatar") ?? null, row?.querySelector("[data-m=rowtext]") ?? null, "x", { tag, side: "start" }));
  return spans(out);
}

function Dashboard({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const stage = useRef<HTMLDivElement>(null);
  const items = useMeasure(stage, on, (c) => measure(c, v), [range, v]);
  const used = distinct(items);
  const offCount = used.filter((n) => !SCALE.includes(n)).length;

  return (
    <div className={`sp-root sst-root sst-${v}`}>
      <div className="sp-stage" ref={stage}>
        <div className="sst-scroll">
          <header className="sst-header" data-m="header">
            <div className="sst-htext" data-m="htext">
              <div className="sst-crumb">
                <span className="sst-dot" /> Atlas launch
              </div>
              <h2 className="sst-title">Project overview</h2>
            </div>
            <div className="sst-range" role="radiogroup" aria-label="Date range">
              {(["7d", "30d"] as const).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={range === r} onClick={() => setRange(r)}>
                  {r === "7d" ? "7 days" : "30 days"}
                </button>
              ))}
            </div>
          </header>
          <div className="sst-body" data-m="body">
            <div className="sst-cards" data-m="cards">
              {STATS[range].map((s, i) => (
                <article key={s.label} className={`dk-card sst-card sst-card--${i}`} data-m="card">
                  <div className="sst-clabel" data-m="clabel">
                    {s.label}
                  </div>
                  <div className="sst-cvalue" data-m="cvalue">
                    {s.value}
                  </div>
                  <div className={`sst-delta ${s.up ? "is-up" : "is-down"}`}>{s.delta}</div>
                </article>
              ))}
            </div>
            <h3 className="sst-h2" data-m="h2">
              Recent activity
            </h3>
            <ul className="sst-list" data-m="list">
              {ACTIVITY.map((a, i) => (
                <li key={i} className="sst-row" data-m="row">
                  <button type="button" className="sst-rowin" data-m="rowin">
                    <Avatar id={a.who} size={24} />
                    <span className="sst-rowtext" data-m="rowtext">
                      <span className="sst-who">{a.who === "tomas" ? "Tomás" : a.who[0].toUpperCase() + a.who.slice(1)}</span> {a.what}{" "}
                      <span className="sst-target">{a.target}</span>
                    </span>
                    <span className="sst-when">{a.when}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <SpanLayer items={items} />
        {on && (
          <aside className="sst-legend" aria-label="Spacing values used">
            <div className="sst-legend__h">{v === "good" ? "Scale · used tokens" : "Values found"}</div>
            {v === "good" ? (
              <div className="sst-legend__scale">
                {[4, 8, 12, 16, 24, 32, 48, 64].map((n) => (
                  <span key={n} className={used.includes(n) ? "is-used" : ""}>
                    {n}
                  </span>
                ))}
              </div>
            ) : (
              <div className="sst-legend__scale">
                {used.map((n) => (
                  <span key={n} className={SCALE.includes(n) ? "is-used" : "is-off"}>
                    {n}
                  </span>
                ))}
              </div>
            )}
          </aside>
        )}
        {on && v === "bad" && <Note tone="bad">{offCount} of {used.length} values are off the 4/8 scale. 13 vs 15, 18 vs 19: nobody chose those on purpose.</Note>}
      </div>
      <DemoStrip
        readout={
          on ? (
            <Readout tone={v === "good" ? "good" : "bad"}>
              {used.length} distinct values{v === "bad" ? ` · ${offCount} off-scale` : ""}
            </Readout>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show spacing overlay
        </SpToggle>
      </DemoStrip>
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
  hint: "Compare where the card text starts in each card, then turn on Show spacing overlay and count the values.",
  height: 540,
};
