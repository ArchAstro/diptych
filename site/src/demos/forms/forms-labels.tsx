import "./forms-labels.css";
import { useState, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

// Pre-filled the way a returning visitor (or autofill) would leave it: three boxes
// filled, Team size skipped, and one email that is not valid.
const START = { name: "Halcyon Labs", email: "mina@halcyon.test", size: "", billing: "ada@halcyon" };
type Vals = typeof START;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

/* ───────────────────────────── Bad ───────────────────────────── */

export function Bad() {
  const [v, setV] = useState<Vals>(START);
  const [bad, setBad] = useState<keyof Vals | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof Vals) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Only the first failure gets flagged, with no words about which field it is.
    const order: (keyof Vals)[] = ["name", "email", "size", "billing"];
    const fail = order.find((k) => (k === "email" || k === "billing" ? !isEmail(v[k]) : !v[k].trim()));
    setBad(fail ?? null);
    if (!fail) setDone(true);
  };

  const field = (k: keyof Vals, ph: string, extra?: string) => (
    <div className="flab-bad-field">
      <input
        className={`flab-bad-input ${extra ?? ""}`}
        placeholder={ph}
        value={v[k]}
        onChange={set(k)}
        aria-invalid={bad === k || undefined}
      />
      {bad === k && <div className="flab-bad-err">Invalid</div>}
    </div>
  );

  return (
    <div className="flab-root">
      <form className="flab-card flab-card--bad" onSubmit={submit} noValidate>
        <h2 className="flab-title">Create workspace</h2>
        <p className="flab-sub">Set up Relay for your team.</p>
        {field("name", "Workspace name")}
        {field("email", "Your work email")}
        {field("size", "e.g. 25", "flab-bad-input--fake")}
        {field("billing", "Billing contact")}
        <button className="dk-btn dk-btn--primary flab-submit" type="submit">
          Create workspace
        </button>
        {done && <div className="flab-done">Workspace created.</div>}
      </form>
      {bad && (
        <Note tone="bad">
          {bad === "size"
            ? "“Invalid” on a box that looks filled. “e.g. 25” was only a placeholder — and which field is this anyway?"
            : "“Invalid” — but which box is this? Its label vanished the moment it was filled."}
        </Note>
      )}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

type Errs = Partial<Record<keyof Vals, string>>;

function validate(v: Vals): Errs {
  const e: Errs = {};
  if (!v.name.trim()) e.name = "Enter a workspace name";
  if (!isEmail(v.email)) e.email = "Enter your work email in the correct format, like name@company.com";
  if (!/^\d+$/.test(v.size.trim())) e.size = "Enter your team size as a number, like 25";
  if (!isEmail(v.billing)) e.billing = "Enter the billing contact email in the correct format, like name@company.com";
  return e;
}

export function Good() {
  const [v, setV] = useState<Vals>(START);
  const [errs, setErrs] = useState<Errs>({});
  const [done, setDone] = useState(false);

  const set = (k: keyof Vals) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    // Once a field is in error, clear it as soon as it's fixed.
    if (errs[k] && !validate(next)[k]) setErrs({ ...errs, [k]: undefined });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(v);
    setErrs(found);
    const first = (Object.keys(found) as (keyof Vals)[])[0];
    if (first) document.getElementById(`flab-${first}`)?.focus({ preventScroll: true });
    else setDone(true);
  };

  const field = (
    k: keyof Vals,
    label: string,
    opts: { hint?: string; type?: string; auto?: string; mode?: "numeric" | "email"; narrow?: boolean } = {},
  ) => {
    const hintId = opts.hint ? `flab-${k}-hint` : undefined;
    const errId = errs[k] ? `flab-${k}-err` : undefined;
    return (
      <div className={`flab-field ${errs[k] ? "is-error" : ""}`}>
        <label className="flab-label" htmlFor={`flab-${k}`}>
          {label}
        </label>
        {opts.hint && (
          <div className="flab-hint" id={hintId}>
            {opts.hint}
          </div>
        )}
        {errs[k] && (
          <div className="flab-err" id={errId}>
            <Icon name="alert" size={14} stroke={1.9} />
            {errs[k]}
          </div>
        )}
        <input
          id={`flab-${k}`}
          className={`dk-input flab-input ${opts.narrow ? "flab-input--narrow" : ""}`}
          type={opts.type ?? "text"}
          inputMode={opts.mode}
          autoComplete={opts.auto}
          spellCheck={false}
          value={v[k]}
          onChange={set(k)}
          aria-invalid={errs[k] ? true : undefined}
          aria-describedby={[hintId, errId].filter(Boolean).join(" ") || undefined}
        />
      </div>
    );
  };

  return (
    <div className="flab-root">
      <form className="flab-card" onSubmit={submit} noValidate>
        <h2 className="flab-title">Create workspace</h2>
        <p className="flab-sub">Set up Relay for your team.</p>
        {done ? (
          <div className="flab-success" role="status">
            <Icon name="check" size={16} stroke={2} />
            <span>
              <b>{v.name}</b> is ready. Invites go out from {v.email}.
            </span>
          </div>
        ) : (
          <>
            {field("name", "Workspace name", { hint: "Shown to everyone you invite", auto: "organization" })}
            {field("email", "Work email", { type: "email", auto: "email" })}
            {field("size", "Team size", { hint: "Approximate number of people, for example 25", mode: "numeric", narrow: true, auto: "off" })}
            {field("billing", "Billing contact email", { type: "email", auto: "off" })}
            <button className="dk-btn dk-btn--primary flab-submit" type="submit">
              Create workspace
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Without clicking anything, say which box is billing and whether Team size is filled. Then press Create workspace.",
  height: 500,
};
