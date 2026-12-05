import { useState } from "react";
import "./craft-remove-one-accessory.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaButton, CfaChip, CfaMeter, CfaStrip, CfaToggle } from "./craft-shared-a";

const FEATURES = [
  "Unlimited projects",
  "Unlimited issues",
  "Guest access",
  "SSO with Google and Okta",
  "Audit log",
  "Priority support",
  "Custom fields",
  "API access",
  "Advanced analytics",
];
// the four that differ from Starter
const KEEP = [0, 2, 3, 4];

const STEPS = [
  { t: "Drop the glow border", why: "Elevation comes from a 1px ring shadow. A glow adds nothing the ring doesn’t." },
  { t: "Drop ✨ and the 🔥 badge", why: "“Save 20%” is information, so it stays as plain text under the price." },
  { t: "Solid-ink price", why: "48px, ink, tabular numerals. The price should win the squint test by itself." },
  { t: "Cut 9 bullets to 4", why: "Keep only what differs from Starter. The rest is on the compare page." },
  { t: "Second CTA → text link", why: "One primary action. The ribbon calms to a quiet accent label: the one signature." },
];
const COUNT = [9, 8, 6, 5, 4, 3];

function PricingCard({ step }: { step: number }) {
  const glow = step < 1;
  const emoji = step < 2;
  const grad = step < 3;
  const bullets = step < 4 ? FEATURES : KEEP.map((i) => FEATURES[i]);
  const twoButtons = step < 5;
  return (
    <div className={`roa-card${glow ? " is-glow" : ""}${step >= 5 ? " is-final" : ""}`}>
      {twoButtons ? <span className="roa-ribbon">MOST POPULAR</span> : <span className="roa-label">Most popular</span>}
      <h3 className="roa-title">
        Team{emoji && <span className="roa-emoji"> ✨</span>}
      </h3>
      <div className="roa-priceline">
        <span className={`roa-price${grad ? " is-grad" : ""}`}>$24</span>
        <span className="roa-per">per seat / month</span>
        {emoji && <span className="roa-badge">🔥 Save 20%</span>}
      </div>
      {!emoji && <p className="roa-save">Save 20% with yearly billing</p>}
      <ul className={`roa-list${step < 2 ? " is-color" : ""}`}>
        {bullets.map((f, i) => (
          <li key={f}>
            <span className="roa-check" style={step < 2 ? { color: `oklch(0.6 0.17 ${(i * 47 + 150) % 360})` } : undefined}>
              <Icon name="check" size={13} stroke={2.2} />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <a className="roa-compare" href="#compare" onClick={(e) => e.preventDefault()}>
        Compare all features{step < 5 ? " →" : ""}
      </a>
      <div className="roa-ctas">
        <button type="button" className="roa-btn roa-btn--primary">
          Start free trial
        </button>
        {twoButtons ? (
          <button type="button" className="roa-btn roa-btn--outline">
            Talk to sales
          </button>
        ) : (
          <a className="roa-sales" href="#sales" onClick={(e) => e.preventDefault()}>
            or talk to sales
          </a>
        )}
      </div>
    </div>
  );
}

export function Bad() {
  const [squint, setSquint] = useState(false);
  return (
    <div className="roa-root">
      <CfaStrip>
        <CfaToggle on={squint} onChange={setSquint}>
          Squint test
        </CfaToggle>
        <CfaMeter tone="bad">Accessory count: 9</CfaMeter>
      </CfaStrip>
      <div className="roa-body">
        <div className={`roa-stage${squint ? " is-squint" : ""}`}>
          <PricingCard step={0} />
        </div>
      </div>
      <div className="roa-foot">
        <CfaChip tone="bad" technique="every accessory kept" source="refused by Impeccable distill" />
      </div>
      {squint && <Note tone="bad">Squinted: ribbon, glow, badge and gradient price all shout. Nothing wins.</Note>}
    </div>
  );
}

export function Good() {
  const [squint, setSquint] = useState(false);
  const [step, setStep] = useState(STEPS.length);
  return (
    <div className="roa-root">
      <CfaStrip>
        <CfaToggle on={squint} onChange={setSquint}>
          Squint test
        </CfaToggle>
        <CfaButton onClick={() => setStep(0)} disabled={step === 0}>
          <Icon name="undo" size={12} /> Restart
        </CfaButton>
        <CfaButton primary onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))} disabled={step === STEPS.length}>
          Remove one accessory
        </CfaButton>
        <CfaMeter tone={step === STEPS.length ? "good" : "neutral"}>Accessory count: {COUNT[step]}</CfaMeter>
      </CfaStrip>
      <div className="roa-body roa-body--split">
        <div className={`roa-stage${squint ? " is-squint" : ""}`}>
          <PricingCard step={step} />
        </div>
        <ol className="roa-steps" aria-label="Critique steps">
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "next" : "todo";
            return (
              <li key={s.t} className={`roa-step is-${state}`} aria-current={i === step - 1 ? "step" : undefined}>
                <span className="roa-step__n">{i < step ? <Icon name="check" size={11} stroke={2.4} /> : i + 1}</span>
                <span className="roa-step__body">
                  <strong>{s.t}</strong>
                  <span>{s.why}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="roa-foot">
        <CfaChip tone="good" technique="remove one accessory, re-squint" source="Anthropic frontend-design · beautify-page" />
      </div>
      {squint && step === STEPS.length && <Note tone="good">Squinted: first $24, then Start free trial.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Squint at both. Then in Good press Restart and “Remove one accessory” five times.",
  height: 540,
};
