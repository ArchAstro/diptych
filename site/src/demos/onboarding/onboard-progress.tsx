import { useEffect, useRef, useState } from "react";
import "./onboard-progress.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  };
}

/* ─────────────────────────── Bad ─────────────────────────── */

const BAD_STEPS = [
  "Company details",
  "Your details",
  "Import data",
  "Integrations",
  "Invite your team",
  "Roles and permissions",
  "Notifications",
  "Choose a plan",
  "Billing details",
  "Workflow states",
  "Labels",
  "Review",
];

type CompanyFields = { company: string; website: string; size: string; industry: string; phone: string; country: string };
const EMPTY_COMPANY: CompanyFields = { company: "", website: "", size: "", industry: "", phone: "", country: "" };

export function Bad() {
  const [left, setLeft] = useState(false);
  const [step, setStep] = useState(0);
  const [f, setF] = useState<CompanyFields>(EMPTY_COMPANY);
  const [me, setMe] = useState({ name: "", email: "", title: "" });
  const [note, setNote] = useState<string | null>(null);
  const later = useLater();

  const flash = (s: string) => {
    setNote(s);
    later(() => setNote(null), 4200);
  };
  const set = (k: keyof CompanyFields) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const filled = Object.values(f).filter((v) => v.trim()).length;
  const stepOk = step === 0 ? filled === 6 : step === 1 ? !!(me.name.trim() && me.email.trim() && me.title.trim()) : true;
  const pct = Math.round(((step + 1) / BAD_STEPS.length) * 100);

  const goBack = () => {
    setLeft(true);
  };
  const restart = () => {
    // The wizard kept nothing: every field starts empty again.
    setF(EMPTY_COMPANY);
    setMe({ name: "", email: "", title: "" });
    setStep(0);
    setLeft(false);
    if (filled > 0 || step > 0) flash(`Back to Step 1 of 12. The ${filled > 0 ? filled : 6} field${filled === 1 ? "" : "s"} you filled are empty again.`);
  };
  const next = () => {
    if (!stepOk) return;
    const n = Math.min(step + 1, BAD_STEPS.length - 1);
    setStep(n);
    if (n === 1) flash("Relay already has your name and email from sign-up. It asks again.");
  };

  return (
    <div className="obprg obprg--bad">
      <div className="obprg-sim">
        <span className="obprg-sim__tag">Demo</span>
        <button className="obprg-sim__btn" onClick={goBack} disabled={left}>
          <Icon name="arrow-left" size={13} /> Simulate: browser Back
        </button>
      </div>

      {left ? (
        <div className="obprg-away">
          <div className="obprg-away__logo">R</div>
          <h3>Your workspace is not set up</h3>
          <p className="dk-muted">Finish setup to start using Relay.</p>
          <button className="dk-btn dk-btn--primary" onClick={restart}>
            Continue setup
          </button>
        </div>
      ) : (
        <div className="obprg-wiz">
          <div className="obprg-wiz__top">
            <div className="obprg-wiz__count">
              Step {step + 1} of 12: {BAD_STEPS[step]}
            </div>
            <div className="obprg-thin" aria-hidden>
              <div className="obprg-thin__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="obprg-wiz__body">
            {step === 0 && (
              <>
                <p className="dk-muted dk-small obprg-wiz__lead">All fields are required.</p>
                <div className="obprg-grid">
                  <label className="dk-field">
                    <span className="dk-label">Company name *</span>
                    <input className="dk-input" value={f.company} onChange={set("company")} />
                  </label>
                  <label className="dk-field">
                    <span className="dk-label">Company website *</span>
                    <input className="dk-input" value={f.website} onChange={set("website")} />
                  </label>
                  <label className="dk-field">
                    <span className="dk-label">Company size *</span>
                    <select className="dk-input" value={f.size} onChange={set("size")}>
                      <option value="">Select…</option>
                      <option>1–10</option>
                      <option>11–50</option>
                      <option>51–200</option>
                      <option>201+</option>
                    </select>
                  </label>
                  <label className="dk-field">
                    <span className="dk-label">Industry *</span>
                    <select className="dk-input" value={f.industry} onChange={set("industry")}>
                      <option value="">Select…</option>
                      <option>Software</option>
                      <option>Research</option>
                      <option>Hardware</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="dk-field">
                    <span className="dk-label">Phone number *</span>
                    <input className="dk-input" value={f.phone} onChange={set("phone")} />
                  </label>
                  <label className="dk-field">
                    <span className="dk-label">Country *</span>
                    <select className="dk-input" value={f.country} onChange={set("country")}>
                      <option value="">Select…</option>
                      <option>Canada</option>
                      <option>Germany</option>
                      <option>United Kingdom</option>
                      <option>United States</option>
                    </select>
                  </label>
                </div>
              </>
            )}
            {step === 1 && (
              <div className="obprg-grid">
                <label className="dk-field">
                  <span className="dk-label">Full name *</span>
                  <input className="dk-input" value={me.name} placeholder={ME.name} onChange={(e) => setMe({ ...me, name: e.target.value })} />
                </label>
                <label className="dk-field">
                  <span className="dk-label">Work email *</span>
                  <input className="dk-input" value={me.email} placeholder={ME.email} onChange={(e) => setMe({ ...me, email: e.target.value })} />
                </label>
                <label className="dk-field">
                  <span className="dk-label">Job title *</span>
                  <input className="dk-input" value={me.title} onChange={(e) => setMe({ ...me, title: e.target.value })} />
                </label>
              </div>
            )}
            {step >= 2 && (
              <div className="obprg-later">
                <p className="dk-muted">Configure {BAD_STEPS[step].toLowerCase()} for your workspace before continuing.</p>
                <div className="obprg-later__rows">
                  {["Option A", "Option B", "Option C"].map((o) => (
                    <div key={o} className="obprg-later__row" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="obprg-wiz__foot">
            {step > 0 && (
              <button className="dk-btn" onClick={() => setStep(step - 1)}>
                Previous
              </button>
            )}
            <span className="dk-grow" />
            <button className="dk-btn dk-btn--primary" disabled={!stepOk} onClick={next}>
              Next
            </button>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const GOOD_STEPS = ["Account created", "Email verified", "Name your workspace", "Bring your work in"];
const SOURCES = [
  { id: "jira", label: "Import from Jira", sub: "Issues, sprints and assignees", icon: "download" },
  { id: "linear", label: "Import from Linear", sub: "Issues, cycles and labels", icon: "download" },
  { id: "csv", label: "Upload a CSV", sub: "Any spreadsheet with a title column", icon: "file" },
  { id: "empty", label: "Start with an empty project", sub: "Add issues yourself", icon: "plus" },
];
const LATER = [
  { icon: "users", title: "Invite teammates", sub: "When you are ready to share" },
  { icon: "link", title: "Connect GitHub", sub: "Link pull requests to issues" },
  { icon: "star", title: "Choose a plan", sub: "Free until you add a fifth member" },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function Good() {
  // Saved on every step. Stands in for the server: survives leaving.
  const [current, setCurrent] = useState(2); // index into GOOD_STEPS; 4 = all done
  const [name, setName] = useState("Halcyon Labs");
  const [source, setSource] = useState<string>("jira");
  const [err, setErr] = useState(false);
  const [view, setView] = useState<"wizard" | "away">("wizard");
  const [welcome, setWelcome] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const firstSource = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const later = useLater();

  const done = Math.min(current, 4);
  const flash = (s: string) => {
    setNote(s);
    later(() => setNote(null), 4200);
  };

  const continueName = () => {
    if (!name.trim()) {
      setErr(true);
      nameRef.current?.focus();
      return;
    }
    setErr(false);
    setCurrent(3);
    requestAnimationFrame(() => firstSource.current?.focus({ preventScroll: true }));
  };
  const finish = () => {
    setCurrent(4);
    setWelcome(false);
    flash("Invites, integrations and billing wait inside Relay as optional cards.");
    requestAnimationFrame(() => headRef.current?.focus({ preventScroll: true }));
  };
  const finishLater = () => {
    setView("away");
    setWelcome(false);
    requestAnimationFrame(() => resumeRef.current?.focus({ preventScroll: true }));
  };
  const resume = () => {
    setView("wizard");
    setWelcome(true);
    flash(`Saved state restored: ${done} of 4 done, nothing to re-enter.`);
    requestAnimationFrame(() => (current === 2 ? nameRef : firstSource).current?.focus({ preventScroll: true }));
  };

  return (
    <div className="obprg obprg--good">
      {view === "away" ? (
        <div className="obprg-home">
          <div className="obprg-home__bar">
            <span className="obprg-ws">{(name.trim() || "H").charAt(0).toUpperCase()}</span>
            <b className="dk-truncate">{name.trim() || "Your workspace"}</b>
            <span className="dk-grow" />
            <span className="dk-faint dk-small">Inbox</span>
          </div>
          <div className="obprg-home__body">
            <section className="obprg-resume dk-card" aria-labelledby="obprg-resume-h">
              <div
                className="obprg-resume__ring"
                aria-hidden
                style={{ background: `conic-gradient(var(--dk-success) 0 ${done * 25}%, var(--dk-line) ${done * 25}% 100%)` }}
              >
                <span className="obprg-tnum">{done}/4</span>
              </div>
              <div className="dk-grow">
                <h3 id="obprg-resume-h">Setup saved</h3>
                <p className="dk-muted dk-small">
                  {done} of 4 done. Next: {GOOD_STEPS[current]}.
                </p>
              </div>
              <button ref={resumeRef} className="dk-btn dk-btn--primary" onClick={resume}>
                Resume setup
              </button>
            </section>
            <p className="dk-faint dk-small obprg-home__hint">Nothing is lost when you leave. Come back from here or from Settings.</p>
          </div>
        </div>
      ) : (
        <div className="obprg-g">
          <aside className="obprg-steps" aria-label="Setup progress">
            <div className="obprg-steps__head">
              <span className="dk-small dk-muted">Set up Relay</span>
              <b className="obprg-tnum" aria-live="polite">
                {done} of 4 done
              </b>
              <div className="obprg-seg" aria-hidden>
                {GOOD_STEPS.map((s, i) => (
                  <span key={s} className={`obprg-seg__i ${i < done ? "is-on" : ""}`} />
                ))}
              </div>
            </div>
            <ol className="obprg-list">
              {GOOD_STEPS.map((s, i) => {
                const st = i < current ? "done" : i === current ? "current" : "next";
                return (
                  <li key={s} className={`obprg-item obprg-item--${st}`} aria-current={st === "current" ? "step" : undefined}>
                    <span className="obprg-item__mark" aria-hidden>
                      {st === "done" ? <Icon name="check" size={12} stroke={2.4} /> : null}
                    </span>
                    <span className="obprg-item__label">
                      {s}
                      <span className="obprg-vh">{st === "done" ? ", done" : st === "current" ? ", current step" : ", not started"}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </aside>

          <main className="obprg-main">
            {welcome && current < 4 && (
              <div className="obprg-welcome" role="status">
                <Icon name="refresh" size={14} /> Welcome back: pick up at {GOOD_STEPS[current]}
              </div>
            )}

            {current === 2 && (
              <form
                className="obprg-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  continueName();
                }}
              >
                <h3 className="obprg-h">Name your workspace</h3>
                <p className="dk-muted obprg-sub">This is what your team sees. You can change it later.</p>
                <div className="dk-field">
                  <label className="dk-label" htmlFor="obprg-name">
                    Workspace name
                  </label>
                  <input
                    id="obprg-name"
                    ref={nameRef}
                    className="dk-input"
                    value={name}
                    aria-invalid={err}
                    aria-describedby="obprg-name-hint"
                    onChange={(e) => {
                      setName(e.target.value);
                      if (err && e.target.value.trim()) setErr(false);
                    }}
                  />
                  <div id="obprg-name-hint" className="obprg-hintslot">
                    {err ? (
                      <span className="dk-error">
                        <Icon name="alert" size={13} /> Enter a workspace name
                      </span>
                    ) : (
                      <span className="dk-hint dk-truncate">
                        From your email domain, halcyon.test · relay.app/{slug(name) || "…"}
                      </span>
                    )}
                  </div>
                </div>
                <div className="obprg-actions">
                  <button type="submit" className="dk-btn dk-btn--primary">
                    Continue <Icon name="arrow-right" size={14} />
                  </button>
                  <button type="button" className="dk-btn dk-btn--ghost" onClick={finishLater}>
                    Finish later
                  </button>
                </div>
              </form>
            )}

            {current === 3 && (
              <form
                className="obprg-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  finish();
                }}
              >
                <h3 className="obprg-h">Bring your work in</h3>
                <p className="dk-muted obprg-sub">Start from what you already have. Every option can be changed later.</p>
                <fieldset className="obprg-src">
                  <legend className="obprg-vh">Where your work is now</legend>
                  {SOURCES.map((s, i) => (
                    <label key={s.id} className={`obprg-opt ${source === s.id ? "is-sel" : ""}`}>
                      <input
                        ref={i === 0 ? firstSource : undefined}
                        type="radio"
                        name="obprg-src"
                        value={s.id}
                        checked={source === s.id}
                        onChange={() => setSource(s.id)}
                      />
                      <Icon name={s.icon} size={16} />
                      <span className="dk-grow">
                        <span className="obprg-opt__t">{s.label}</span>
                        <span className="obprg-opt__s">{s.sub}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <div className="obprg-actions">
                  <button type="submit" className="dk-btn dk-btn--primary">
                    Finish setup
                  </button>
                  <button type="button" className="dk-btn dk-btn--ghost" onClick={finishLater}>
                    Finish later
                  </button>
                </div>
              </form>
            )}

            {current >= 4 && (
              <div className="obprg-form">
                <h3 className="obprg-h" ref={headRef} tabIndex={-1}>
                  {name.trim() || "Your workspace"} is ready
                </h3>
                <p className="dk-muted obprg-sub">
                  {source === "empty" ? "Your first project is open." : `Your ${SOURCES.find((s) => s.id === source)?.label.replace(/^(Import from|Upload) /, "")} import runs in the background.`}{" "}
                  These can wait until you need them:
                </p>
                <ul className="obprg-cards">
                  {LATER.map((c) => (
                    <li key={c.title} className="obprg-card">
                      <span className="obprg-card__icon">
                        <Icon name={c.icon} size={15} />
                      </span>
                      <span className="dk-grow">
                        <b>{c.title}</b>
                        <span className="obprg-opt__s">{c.sub}</span>
                      </span>
                      <span className="dk-badge">Optional</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </main>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Fill a few fields, leave (Back in Bad, Finish later in Good), then come back.",
  height: 480,
};
