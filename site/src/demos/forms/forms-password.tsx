import "./forms-password.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

/** What Safari/Chrome would offer for an autocomplete="new-password" field. */
const GENERATED = "kepbo3-Vyxzum-wefdoq-Hiv7ty"; // 27 chars, Safari-style

/** Simulated browser "strong password" suggestion bubble. */
function Suggest({ onUse, onDismiss }: { onUse: () => void; onDismiss: () => void }) {
  return (
    <div className="fpw-suggest" role="dialog" aria-label="Browser password suggestion">
      <div className="fpw-suggest__icon"><Icon name="lock" size={15} /></div>
      <div className="dk-grow">
        <div className="fpw-suggest__title">Use strong password</div>
        <div className="dk-mono fpw-suggest__pw">{GENERATED}</div>
        <div className="fpw-suggest__fine">Saved to Passwords for relay.test</div>
      </div>
      <div className="fpw-suggest__btns">
        <button type="button" className="fpw-suggest__use" onMouseDown={(e) => e.preventDefault()} onClick={onUse}>Use</button>
        <button type="button" className="fpw-suggest__x" aria-label="Dismiss" onMouseDown={(e) => e.preventDefault()} onClick={onDismiss}><Icon name="x" size={13} /></button>
      </div>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="fpw-root">
      <div className="fpw-card">
        <div className="fpw-brand"><span className="fpw-logo">R</span> Relay</div>
        <h2>Create your account</h2>
        <p className="dk-muted dk-small">Join Halcyon Labs on Relay.</p>
        {children}
      </div>
    </div>
  );
}

/* ── Bad ──────────────────────────────────────────────────── */

const BAD_RULE = "Password must be 8–16 characters, contain 1 uppercase, 1 number, 1 special character (!@#) and no spaces.";

function badValid(p: string) {
  return p.length >= 8 && p.length <= 16 && /[A-Z]/.test(p) && /\d/.test(p) && /[!@#]/.test(p) && !/\s/.test(p);
}

export function Bad() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [pasteMsg, setPasteMsg] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <Shell>
        <p className="fpw-ok"><Icon name="check" size={16} /> Account created.</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <form
        className="fpw-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setAttempts((a) => a + 1);
          if (!badValid(pw)) {
            setBanner(BAD_RULE);
            setPw("");
            setPw2("");
            return;
          }
          if (pw !== pw2) {
            setBanner("Passwords do not match.");
            setPw2("");
            return;
          }
          setDone(true);
        }}
      >
        {banner && <div className="fpw-banner" role="alert">{banner}</div>}
        <label className="dk-field">
          <span className="dk-label">Email</span>
          <input className="dk-input" type="email" defaultValue="rin@halcyon.test" autoComplete="email" />
        </label>
        <div className="dk-field fpw-anchor">
          <label className="dk-label" htmlFor="fpw-b-pw">Password</label>
          <input
            id="fpw-b-pw"
            className="dk-input"
            type="password"
            autoComplete="off"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onFocus={() => !dismissed && !pw && setSuggest(true)}
            onBlur={() => setSuggest(false)}
          />
          {suggest && (
            <Suggest
              onUse={() => {
                setPw(GENERATED);
                setPw2(GENERATED);
                setSuggest(false);
              }}
              onDismiss={() => {
                setSuggest(false);
                setDismissed(true);
              }}
            />
          )}
        </div>
        <div className="dk-field">
          <label className="dk-label" htmlFor="fpw-b-pw2">Confirm password</label>
          <input
            id="fpw-b-pw2"
            className="dk-input"
            type="password"
            autoComplete="off"
            value={pw2}
            onChange={(e) => {
              setPw2(e.target.value);
              setPasteMsg(false);
            }}
            onPaste={(e) => {
              e.preventDefault();
              setPasteMsg(true);
            }}
          />
          {pasteMsg && <span className="dk-error">Pasting is not allowed.</span>}
        </div>
        <button className="dk-btn dk-btn--primary dk-btn--lg">Create account</button>
      </form>
      {attempts >= 1 && banner === BAD_RULE && (
        <Note tone="bad">The rules only appeared after you failed. A 27-character generated password is “too long”, and both fields were wiped.</Note>
      )}
    </Shell>
  );
}

/* ── Good ─────────────────────────────────────────────────── */

const COMMON = ["password", "password1", "password123", "123456789012", "qwertyuiop", "qwerty123456", "iloveyou1234", "letmein12345", "relay1234567", "halcyonlabs1", "welcome12345"];

export function Good() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const inRef = useRef<HTMLInputElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const longEnough = pw.length >= 12;
  const notCommon = pw.length > 0 && !COMMON.includes(pw.toLowerCase());
  const ok = longEnough && notCommon;

  if (done) {
    return (
      <Shell>
        <div className="fpw-success" role="status">
          <span className="fpw-success__icon"><Icon name="check" size={18} stroke={2.2} /></span>
          <div>
            <div className="fpw-success__title">Account created</div>
            <div className="dk-small dk-muted">Your browser saved the password for relay.test.</div>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <form
        className="fpw-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const problem = !pw
            ? "Enter a password"
            : !longEnough
              ? "Password must be 12 characters or more"
              : !notCommon
                ? "This password is too common. Try a short phrase instead."
                : null;
          if (problem) {
            setErr(problem);
            inRef.current?.focus();
            return;
          }
          setErr(null);
          setBusy(true);
          t.current = window.setTimeout(() => setDone(true), 900);
        }}
      >
        <label className="dk-field">
          <span className="dk-label">Email</span>
          <input className="dk-input" type="email" defaultValue="rin@halcyon.test" autoComplete="email" />
        </label>
        <div className="dk-field fpw-anchor">
          <label className="dk-label" htmlFor="fpw-g-pw">Password</label>
          <span className="dk-hint" id="fpw-g-hint">Use 12 or more characters. Longer passphrases are fine.</span>
          {err && <span className="dk-error" id="fpw-g-err"><Icon name="alert" size={14} />{err}</span>}
          <div className="fpw-field">
            <input
              id="fpw-g-pw"
              ref={inRef}
              className="dk-input fpw-input"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              spellCheck={false}
              autoCapitalize="off"
              aria-invalid={!!err}
              aria-describedby={`fpw-g-hint fpw-g-rules${err ? " fpw-g-err" : ""}`}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                if (err) setErr(null);
              }}
              onFocus={() => !dismissed && !pw && setSuggest(true)}
              onBlur={() => setSuggest(false)}
            />
            <button type="button" className="fpw-show" aria-pressed={show} aria-controls="fpw-g-pw" onClick={() => setShow((s) => !s)}>
              {show ? "Hide" : "Show"}
            </button>
          </div>
          {suggest && (
            <Suggest
              onUse={() => {
                setPw(GENERATED);
                setSuggest(false);
                setErr(null);
              }}
              onDismiss={() => {
                setSuggest(false);
                setDismissed(true);
              }}
            />
          )}
          <ul className="fpw-rules" id="fpw-g-rules" aria-live="polite">
            <li className={longEnough ? "is-met" : ""}>
              <span className="fpw-tick" aria-hidden><Icon name="check" size={11} stroke={2.6} /></span>
              12 or more characters{pw && !longEnough ? <span className="dk-faint"> · {12 - pw.length} to go</span> : null}
              <span className="fpw-sr">{longEnough ? " (met)" : " (not met)"}</span>
            </li>
            <li className={notCommon ? "is-met" : ""}>
              <span className="fpw-tick" aria-hidden><Icon name="check" size={11} stroke={2.6} /></span>
              Not a commonly used password
              <span className="fpw-sr">{notCommon ? " (met)" : " (not met)"}</span>
            </li>
          </ul>
        </div>
        <button className="dk-btn dk-btn--primary dk-btn--lg" aria-disabled={busy || undefined}>
          {busy ? <><span className="fpw-spin" aria-hidden /> Creating account…</> : "Create account"}
        </button>
      </form>
      {ok && pw === GENERATED && <Note tone="good">Generated password accepted as-is. One field, no rules to decode.</Note>}
    </Shell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Focus Password and accept the browser’s strong password, then create the account. In Bad, try pasting into Confirm.",
  height: 520,
};
