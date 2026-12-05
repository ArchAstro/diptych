import { useState } from "react";
import "./craft-structure-not-decoration.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaChip, CfaMeter, CfaScaled, CfaStrip, CfaToggle } from "./craft-shared-a";

const W = 940;
const H = 560;

/** Marks an element that carries no information; outlined when "Highlight decoration" is on. */
function Deco({ label }: { label: string }) {
  return (
    <span className="sd-deco" aria-hidden>
      {label}
    </span>
  );
}

export function Bad() {
  const [hl, setHl] = useState(false);
  const cards = [
    { n: "01", icon: "refresh", t: "Smart matching", d: "Automatically match payouts with powerful AI-driven rules.", stat: "99.9%", statL: "accuracy" },
    { n: "02", icon: "shield", t: "Secure sync", d: "Bank-grade encryption keeps every transaction safe.", stat: "256-bit", statL: "encryption" },
    { n: "03", icon: "eye", t: "Exception review", d: "Review anything that needs attention in one place.", stat: "24/7", statL: "monitoring" },
  ];
  return (
    <div className="sd-root">
      <CfaStrip>
        <CfaToggle on={hl} onChange={setHl}>
          Highlight decoration
        </CfaToggle>
        {hl && <CfaMeter tone="bad">11 elements carry no information</CfaMeter>}
      </CfaStrip>
      <CfaScaled width={W} height={H} className={`sd-canvas sd-bad${hl ? " is-hl" : ""}`}>
        <div className="sdb-page">
          <section className="sdb-section sd-d">
            {hl && <Deco label="outer card" />}
            <span className="sdb-eyebrow sd-d">
              {hl && <Deco label="eyebrow" />}
              FEATURES
            </span>
            <h2 className="sdb-h2">Everything you need to ship faster</h2>
            <p className="sdb-sub">Powerful features to help your team reconcile with confidence.</p>
            <div className="sdb-grid">
              {cards.map((c) => (
                <div key={c.n} className="sdb-card">
                  <div className="sdb-card__top">
                    <span className="sdb-tile sd-d">
                      {hl && <Deco label="icon tile" />}
                      <Icon name={c.icon} size={22} stroke={1.8} />
                    </span>
                    <span className="sdb-num sd-d">
                      {hl && <Deco label="fake order" />}
                      {c.n}
                    </span>
                  </div>
                  <h3>{c.t}</h3>
                  <p>{c.d}</p>
                  <div className="sdb-inner sd-d">
                    {hl && <Deco label="card in card" />}
                    <strong>{c.stat}</strong>
                    <span>{c.statL}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </CfaScaled>
      <div className="sd-foot">
        <CfaChip tone="bad" technique="eyebrow · 01/02/03 · nested cards" source="Impeccable refuse list" />
      </div>
    </div>
  );
}

const QUEUE = [
  { id: "po_1QK8", amt: "$4,812.40", date: "Dec 3", reason: "Partial refund", detail: "Refund of $188.00 on ch_93F not in QuickBooks" },
  { id: "po_1QJ2", amt: "$1,206.15", date: "Dec 2", reason: "FX fee", detail: "EUR payout, $14.62 conversion fee unbooked" },
  { id: "po_1QH7", amt: "$930.00", date: "Nov 29", reason: "Split deposit", detail: "Matches 2 QuickBooks deposits ($600 + $330)" },
];

export function Good() {
  const [hl, setHl] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const open = QUEUE.filter((q) => !done.includes(q.id));
  return (
    <div className="sd-root">
      <CfaStrip>
        <CfaToggle on={hl} onChange={setHl}>
          Highlight decoration
        </CfaToggle>
        {hl && <CfaMeter tone="good">0 decorative elements</CfaMeter>}
      </CfaStrip>
      <CfaScaled width={W} height={H} className="sd-canvas sd-good">
        <section className="sdg-band">
          <div className="sdg-inner">
            <h2 className="sdg-h2">Most payouts match themselves. You review the rest.</h2>
            <div className="sdg-cols">
              <div className="sdg-queue" aria-label="Exceptions queue">
                <div className="sdg-queue__head">
                  <span>Needs review</span>
                  <span className="sdg-count">{open.length} of 214 payouts this week</span>
                </div>
                <ul>
                  {open.map((q) => (
                    <li key={q.id} className="sdg-row">
                      <div className="sdg-row__main">
                        <span className="sdg-row__line">
                          <code>{q.id}</code>
                          <span className="sdg-amt">{q.amt}</span>
                          <span className="sdg-date">{q.date}</span>
                        </span>
                        <span className="sdg-row__why">
                          <b>{q.reason}.</b> {q.detail}
                        </span>
                      </div>
                      <button type="button" className="sdg-match" onClick={() => setDone((d) => [...d, q.id])}>
                        Match
                      </button>
                    </li>
                  ))}
                  {open.length === 0 && (
                    <li className="sdg-empty">
                      <Icon name="check" size={16} stroke={2} /> All 214 payouts matched. Books closed for this week.
                    </li>
                  )}
                </ul>
              </div>
              <div className="sdg-setup">
                <h3>Setup</h3>
                <ol>
                  <li>
                    <span>Connect Stripe</span>
                    <span className="sdg-time">2 min</span>
                  </li>
                  <li>
                    <span>Connect QuickBooks</span>
                    <span className="sdg-time">2 min</span>
                  </li>
                  <li>
                    <span>Review exceptions</span>
                    <span className="sdg-time">weekly</span>
                  </li>
                </ol>
                <a className="sdg-link" href="#connect" onClick={(e) => e.preventDefault()}>
                  Connect Stripe
                </a>
              </div>
            </div>
          </div>
        </section>
      </CfaScaled>
      <div className="sd-foot">
        <CfaChip tone="good" technique="structure carries information" source="Anthropic frontend-design · OpenAI frontend prompt" />
      </div>
      {hl && <Note tone="good">Nothing to outline. Numbers mark a real sequence; the only cards are the repeated queue rows.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on “Highlight decoration” in both, then clear the queue with Match.",
  height: 500,
};
