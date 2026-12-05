import "./forms-disabled-submit.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

const SCOPES = [
  { id: "issues:read", label: "issues:read", desc: "Read issues and comments" },
  { id: "issues:write", label: "issues:write", desc: "Create and update issues" },
  { id: "members:read", label: "members:read", desc: "List workspace members" },
];

function Header() {
  return (
    <div className="fds-head">
      <div className="dk-faint dk-small">Settings / API keys</div>
      <h2>Create API key</h2>
    </div>
  );
}

/* ── Bad ──────────────────────────────────────────────────── */

export function Bad() {
  const [name, setName] = useState("CI deploy bot");
  const [expiry, setExpiry] = useState("90");
  const [scopes, setScopes] = useState<string[]>([]);
  const [clicks, setClicks] = useState(0);
  const toast = useToast();
  const valid = name.trim() !== "" && expiry !== "" && scopes.length > 0;

  return (
    <div className="fds-root">
      <Header />
      <form
        className="fds-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) toast.show("API key created");
        }}
      >
        <label className="dk-field">
          <span className="dk-label">Key name</span>
          <input className="dk-input" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="dk-field">
          <span className="dk-label">Expiry</span>
          <select className="dk-input" value={expiry} onChange={(e) => setExpiry(e.target.value)}>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
            <option value="365">1 year</option>
          </select>
        </label>
        <div className="dk-field">
          <span className="dk-label">Scopes</span>
          <div className="fds-scopes">
            {SCOPES.map((s) => (
              <label key={s.id} className="fds-check">
                <input
                  type="checkbox"
                  checked={scopes.includes(s.id)}
                  onChange={(e) => setScopes((cur) => (e.target.checked ? [...cur, s.id] : cur.filter((x) => x !== s.id)))}
                />
                <span className="dk-mono">{s.label}</span>
                <span className="dk-faint dk-small">{s.desc}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="fds-actions">
          <span className="fds-bad-wrap">
            <button className="fds-bad-btn" disabled={!valid}>
              Create key
            </button>
            {/* Disabled buttons swallow clicks; this just lets the demo count the futile attempts. */}
            {!valid && <span className="fds-bad-catch" aria-hidden onClick={() => setClicks((c) => c + 1)} />}
          </span>
          <button type="button" className="dk-btn dk-btn--ghost">Cancel</button>
        </div>
      </form>
      {clicks >= 2 && !valid && (
        <Note tone="bad">
          Clicked {clicks}× and nothing happened. The button never says a scope is required, and Tab skips straight past it.
        </Note>
      )}
      {toast.node}
    </div>
  );
}

/* ── Good ─────────────────────────────────────────────────── */

type Errors = { name?: string; scopes?: string };

export function Good() {
  const [name, setName] = useState("CI deploy bot");
  const [expiry, setExpiry] = useState("90");
  const [scopes, setScopes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const scopeRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [focusSummary, setFocusSummary] = useState(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (focusSummary) summaryRef.current?.focus();
  }, [focusSummary]);

  const validate = (n = name, s = scopes): Errors => {
    const e: Errors = {};
    if (!n.trim()) e.name = "Enter a key name";
    if (s.length === 0) e.scopes = "Select at least one scope";
    return e;
  };

  // After the first submit, errors clear as soon as they're fixed.
  useEffect(() => {
    if (submitted) setErrors(validate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, scopes]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const errs = validate();
    setSubmitted(true);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFocusSummary((n) => n + 1);
      return;
    }
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      setKey("rly_live_8fK2" + "q9XvT4mNw7Lp3Hc6Zb");
    }, 1100);
  };

  const errList = (Object.entries(errors) as [keyof Errors, string][]).filter(([, v]) => v);

  if (key) {
    return (
      <div className="fds-root">
        <Header />
        <div className="fds-form">
          <div className="fds-created" role="status">
            <div className="dk-row">
              <span className="fds-created__icon"><Icon name="check" size={16} stroke={2.2} /></span>
              <h3>“{name}” created</h3>
            </div>
            <p className="dk-muted dk-small">Copy this key now. For security, you won’t be able to see it again.</p>
            <div className="fds-key">
              <code className="dk-mono dk-grow dk-truncate">{key}</code>
              <button
                className="dk-btn"
                onClick={() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                }}
              >
                <Icon name={copied ? "check" : "copy"} size={15} /> {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="dk-small dk-faint">Scopes: {scopes.join(", ")} · Expires in {expiry === "365" ? "1 year" : `${expiry} days`}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fds-root">
      <Header />
      <form className="fds-form" onSubmit={submit} noValidate aria-busy={busy}>
        {errList.length > 0 && (
          <div className="fds-summary" role="alert" tabIndex={-1} ref={summaryRef} aria-labelledby="fds-sum-title">
            <h3 id="fds-sum-title">There is a problem</h3>
            <ul>
              {errList.map(([k, msg]) => (
                <li key={k}>
                  <a
                    href={`#fds-${k}`}
                    onClick={(e) => {
                      e.preventDefault();
                      (k === "name" ? nameRef : scopeRef).current?.focus();
                    }}
                  >
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="dk-field">
          <label className="dk-label" htmlFor="fds-name">Key name</label>
          {errors.name && <span className="dk-error" id="fds-name-err"><Icon name="alert" size={14} />{errors.name}</span>}
          <input
            id="fds-name"
            ref={nameRef}
            className="dk-input"
            value={name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "fds-name-err" : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="dk-field">
          <label className="dk-label" htmlFor="fds-exp">Expiry</label>
          <select id="fds-exp" className="dk-input" value={expiry} onChange={(e) => setExpiry(e.target.value)}>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
            <option value="365">1 year</option>
          </select>
        </div>
        <fieldset className={`fds-fieldset${errors.scopes ? " is-error" : ""}`} aria-describedby={errors.scopes ? "fds-scopes-err" : "fds-scopes-hint"}>
          <legend className="dk-label">Scopes</legend>
          <span className="dk-hint" id="fds-scopes-hint">Select at least one. Grant only what this key needs.</span>
          {errors.scopes && <span className="dk-error" id="fds-scopes-err"><Icon name="alert" size={14} />{errors.scopes}</span>}
          <div className="fds-scopes" id="fds-scopes">
            {SCOPES.map((s, i) => (
              <label key={s.id} className="fds-check">
                <input
                  ref={i === 0 ? scopeRef : undefined}
                  type="checkbox"
                  checked={scopes.includes(s.id)}
                  onChange={(e) => setScopes((cur) => (e.target.checked ? [...cur, s.id] : cur.filter((x) => x !== s.id)))}
                />
                <span className="dk-mono">{s.label}</span>
                <span className="dk-faint dk-small">{s.desc}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="fds-actions">
          <button className="dk-btn dk-btn--primary fds-submit" aria-disabled={busy || undefined}>
            {busy ? <><span className="fds-spin" aria-hidden /> Creating…</> : "Create key"}
          </button>
          <button type="button" className="dk-btn dk-btn--ghost">Cancel</button>
        </div>
      </form>
      {busy && <span className="fds-sr" role="status">Creating key</span>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "The name is filled in. Click Create key without ticking a scope, then try Tab.",
  height: 500,
};
