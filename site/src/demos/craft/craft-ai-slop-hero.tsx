import { useEffect, useState, type CSSProperties } from "react";
import "./craft-ai-slop-hero.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaChip, CfaScaled, CfaStrip, CfaToggle } from "./craft-shared-a";

const W = 960;
const H = 620;

/* ───────────── Bad: the training-data average ───────────── */

const TELLS = [
  "Indigo→violet gradient (#667eea→#764ba2)",
  "Blurred colour orbs",
  "“✨ Powered by AI” pill",
  "Gradient text on one word",
  "Slop lexicon: elevate, seamless, empower, streamline, unlock",
  "Everything centred",
  "Two equal CTAs",
  "Three identical icon cards",
  "Glow shadows",
  "Inter / system sans by reflex",
];

/** Numbered callout pinned to the element it names (parent is position: relative). */
function Tell({ n, at, on }: { n: number; at: CSSProperties; on: boolean }) {
  if (!on) return null;
  return (
    <span className="slop-tell" style={at} aria-hidden>
      {n}
    </span>
  );
}

export function Bad() {
  const [hideNav, setHideNav] = useState(false);
  const [tells, setTells] = useState(false);
  return (
    <div className="slop-root">
      <CfaStrip>
        <CfaToggle on={hideNav} onChange={setHideNav}>
          Hide nav (brand test)
        </CfaToggle>
        <CfaToggle on={tells} onChange={setTells}>
          Name the tells
        </CfaToggle>
      </CfaStrip>
      <CfaScaled width={W} height={H} className="slop-canvas">
        <div className="slop-page">
          <Tell n={1} on={tells} at={{ left: 20, bottom: 200 }} />
          <Tell n={2} on={tells} at={{ right: 30, top: hideNav ? 30 : 80 }} />
          <div className="slop-orb slop-orb--a" />
          <div className="slop-orb slop-orb--b" />
          {!hideNav && (
            <nav className="slop-nav">
              <span className="slop-logo">
                <span className="slop-logo__tile">
                  <Icon name="sparkle" size={14} stroke={2} />
                </span>
                Relay
              </span>
              <span className="slop-nav__links">
                <a>Features</a>
                <a>Pricing</a>
                <a>About</a>
                <a>Blog</a>
              </span>
              <span className="slop-nav__cta">Get started</span>
            </nav>
          )}
          <div className="slop-hero">
            <span className="slop-pill">
              ✨ Powered by AI
              <Tell n={3} on={tells} at={{ right: -22, top: -12 }} />
            </span>
            <h1 className="slop-h1">
              Elevate your workflow with{" "}
              <span className="slop-gradwrap">
                <span className="slop-grad">seamless</span>
                <Tell n={4} on={tells} at={{ left: -6, top: -14 }} />
              </span>{" "}
              automation
              <Tell n={6} on={tells} at={{ left: -36, top: 8 }} />
              <Tell n={10} on={tells} at={{ right: -30, top: 8 }} />
            </h1>
            <p className="slop-sub">
              The all-in-one platform that empowers teams to streamline their operations, unlock productivity and achieve more together.
              <Tell n={5} on={tells} at={{ right: -34, top: 2 }} />
            </p>
            <div className="slop-ctas">
              <Tell n={9} on={tells} at={{ left: -14, top: -14 }} />
              <Tell n={7} on={tells} at={{ right: -14, top: -14 }} />
              <button type="button" className="slop-btn slop-btn--solid">
                Get started <Icon name="arrow-right" size={14} stroke={2} />
              </button>
              <button type="button" className="slop-btn slop-btn--ghost">
                Learn more
              </button>
            </div>
          </div>
          <div className="slop-cards">
            <Tell n={8} on={tells} at={{ left: -14, top: -14 }} />
            {[
              { i: "sparkle", t: "Fast", d: "Lightning-fast performance that keeps your team moving." },
              { i: "shield", t: "Secure", d: "Enterprise-grade security you can trust, built in." },
              { i: "layers", t: "Scalable", d: "Grows seamlessly with your business, from day one." },
            ].map((c) => (
              <div key={c.t} className="slop-card">
                <span className="slop-card__tile">
                  <Icon name={c.i} size={18} stroke={2} />
                </span>
                <strong>{c.t}</strong>
                <span>{c.d}</span>
              </div>
            ))}
          </div>
        </div>
      </CfaScaled>
      {tells && (
        <ol className="slop-legend">
          {TELLS.map((t, i) => (
            <li key={t}>
              <span className="slop-legend__n">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      )}
      <div className="slop-foot">
        <CfaChip tone="bad" technique="the statistical default" source="refused by Anthropic frontend-design · Impeccable" />
      </div>
      {hideNav && !tells && <Note tone="bad">Nav hidden: nothing on screen names the product. Any company could ship this hero.</Note>}
    </div>
  );
}

/* ───────────── Good: art-directed from the subject ───────────── */

const STEPS = [
  { status: "In progress", who: "tomas", verb: "picked up", time: "9:04" },
  { status: "In review", who: "tomas", verb: "moved to In review", time: "9:12" },
  { status: "Done", who: "mina", verb: "marked Done", time: "9:31" },
] as const;

const PLAN = [
  { name: "--stock", hex: "#F5F4EF", use: "page: index-card stock" },
  { name: "--ink", hex: "#15171B", use: "text, wordmark" },
  { name: "--graphite", hex: "#5E636C", use: "secondary text" },
  { name: "--rule", hex: "#B9CBE3", use: "card ruling only" },
  { name: "--signal", hex: "#D23A2C", use: "the one accent: CTA, card margin, stamp" },
];

export function Good() {
  const [hideNav, setHideNav] = useState(false);
  const [plan, setPlan] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2600);
    return () => window.clearInterval(id);
  }, []);

  const cur = STEPS[step];
  const name = cur.who === "tomas" ? "Tomás" : "Mina";

  return (
    <div className="slop-root">
      <CfaStrip>
        <CfaToggle on={hideNav} onChange={setHideNav}>
          Hide nav (brand test)
        </CfaToggle>
        <CfaToggle on={plan} onChange={setPlan}>
          Show token plan
        </CfaToggle>
      </CfaStrip>
      <CfaScaled width={W} height={H} className="rly-canvas">
        <div className={`rly-page${plan ? " is-plan" : ""}`}>
          {!hideNav && (
            <nav className="rly-nav">
              <span className="rly-mark">
                Relay<span className="rly-mark__dot" />
              </span>
              <span className="rly-nav__links">
                <a href="#product" onClick={(e) => e.preventDefault()}>Product</a>
                <a href="#pricing" onClick={(e) => e.preventDefault()}>Pricing</a>
                <a href="#changelog" onClick={(e) => e.preventDefault()}>Changelog</a>
              </span>
              <a className="rly-nav__signin" href="#signin" onClick={(e) => e.preventDefault()}>
                Sign in
              </a>
            </nav>
          )}
          <div className="rly-hero">
            <div className="rly-copy">
              <h1 className="rly-h1">See who’s on what, as it changes.</h1>
              <p className="rly-sub">
                Relay is a project tracker for teams of five to fifty. Every issue gets one owner and one status, and when Tomás moves <span className="rly-nw">REL-142</span> to review, everyone’s board shows it.
              </p>
              <div className="rly-ctas">
                <button type="button" className="rly-btn">
                  Start a workspace
                </button>
                <a className="rly-link" href="#board" onClick={(e) => e.preventDefault()}>
                  See Halcyon Labs’ board
                </a>
              </div>
              <p className="rly-fine">Free for up to 6 people.</p>
            </div>

            <div className="rly-stack" aria-label="Live issue card">
              <div className="rly-card rly-card--back2" aria-hidden>
                <span className="rly-card__key">REL-137</span>
              </div>
              <div className="rly-card rly-card--back1" aria-hidden>
                <span className="rly-card__key">REL-141</span>
              </div>
              <article className="rly-card rly-card--top">
                <header className="rly-card__head">
                  <span className="rly-card__key">REL-142</span>
                  <span className="rly-card__proj">Billing v2</span>
                </header>
                <h2 className="rly-card__title">Invoice PDF renders wrong currency symbol</h2>
                <dl className="rly-card__rows">
                  <div>
                    <dt>Owner</dt>
                    <dd>
                      <Avatar id="tomas" size={18} /> Tomás Reyes
                    </dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd className="rly-status">
                      {STEPS.map((s, i) => (
                        <span key={s.status} className={`rly-status__v${i === step ? " is-on" : ""}`} aria-hidden={i !== step}>
                          {s.status}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt>Due</dt>
                    <dd>Fri 11 Dec</dd>
                  </div>
                </dl>
                <span key={step} className={`rly-stamp${cur.status === "Done" ? " is-done" : ""}`}>
                  {cur.status}
                </span>
              </article>
              <p className="rly-feed" aria-live="polite">
                <Avatar id={cur.who} size={16} />
                <span>
                  <b>{name}</b> {cur.verb} · <span className="rly-feed__t">{cur.time}</span>
                </span>
              </p>
            </div>
          </div>
          <div className="rly-next">
            <span>How a status change reaches six people</span>
          </div>

          {plan && (
            <div className="rly-plan" role="note">
              <div className="rly-plan__col">
                <h3>5 colours</h3>
                {PLAN.map((c) => (
                  <div key={c.name} className="rly-plan__sw">
                    <span style={{ background: c.hex }} />
                    <code>{c.name}</code>
                    <em>{c.use}</em>
                  </div>
                ))}
              </div>
              <div className="rly-plan__col">
                <h3>2 type roles</h3>
                <p className="rly-plan__disp">Instrument Serif · display</p>
                <p className="rly-plan__text">Geist 400/500 · text (Mono for issue keys)</p>
                <h3>1 signature</h3>
                <p className="rly-plan__text">A live index card: the product’s own object, stamped as status changes.</p>
                <h3>Subject</h3>
                <p className="rly-plan__text">Index cards on a planning wall. Red margin rule, blue ruling.</p>
              </div>
            </div>
          )}
        </div>
      </CfaScaled>
      <div className="slop-foot">
        <CfaChip tone="good" technique="ground in the subject · spend boldness once" source="Anthropic frontend-design · OpenAI brand test" />
      </div>
      {hideNav && !plan && <Note tone="good">Nav hidden: the headline, the REL-142 card and the copy still say Relay.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Flip “Hide nav (brand test)” on both, then “Name the tells” and “Show token plan”.",
  height: 520,
};
