import "./forms-validation-timing.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
const ROLES = ["Member", "Admin", "Guest"];

function Header() {
  return (
    <div className="fvt-head">
      <h2>Invite teammate</h2>
      <p>They'll get an email with a link to join Halcyon Labs.</p>
    </div>
  );
}

/* ───────────────────────────── Bad ───────────────────────────── */
// Validates on focus and on every keystroke from the first character.

export function Bad() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [eErr, setEErr] = useState<string | null>(null);
  const [rErr, setRErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();

  const checkEmail = (v: string) => (!v ? "Email is required" : !isEmail(v) ? "Please enter a valid email address" : null);

  const onEmail = (v: string) => {
    setEmail(v);
    const err = checkEmail(v);
    setEErr(err);
    if (err && v.length >= 1 && v.length <= 3) setNote("Red after one letter — you hadn't finished typing.");
    if (!err) setNote(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = checkEmail(email);
    const b = role ? null : "Role is required";
    setEErr(a);
    setRErr(b);
    if (!a && !b) {
      toast.show(`Invite sent to ${email}`);
      setEmail("");
      setRole("");
    }
  };

  return (
    <div className="fvt-root">
      <form className="fvt-card" onSubmit={submit} noValidate>
        <Header />
        <div className="fvt-field">
          <label className="dk-label" htmlFor="fvtb-email">
            Email
          </label>
          <input
            id="fvtb-email"
            className="dk-input"
            type="email"
            autoComplete="off"
            value={email}
            onFocus={() => setEErr(checkEmail(email))}
            onChange={(e) => onEmail(e.target.value)}
            aria-invalid={eErr ? true : undefined}
          />
          {eErr && <div className="fvt-bad-err">{eErr}</div>}
        </div>
        <div className="fvt-field">
          <label className="dk-label" htmlFor="fvtb-role">
            Role
          </label>
          <select
            id="fvtb-role"
            className="dk-input fvt-select"
            value={role}
            onFocus={() => !role && setRErr("Role is required")}
            onChange={(e) => {
              setRole(e.target.value);
              setRErr(e.target.value ? null : "Role is required");
            }}
            aria-invalid={rErr ? true : undefined}
          >
            <option value="">Select…</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          {rErr && <div className="fvt-bad-err">{rErr}</div>}
        </div>
        <button type="submit" className="dk-btn dk-btn--primary fvt-submit">
          Send invite
        </button>
      </form>
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */
// Reward early, punish late: show on blur (non-empty), clear on the fixing keystroke,
// empty-required only on submit with an error summary.

type Key = "email" | "role";
const LABEL: Record<Key, string> = { email: "Email", role: "Role" };

export function Good() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [errs, setErrs] = useState<Partial<Record<Key, string>>>({});
  const [summary, setSummary] = useState<Key[]>([]);
  const [fixed, setFixed] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const fixedT = useRef<number | undefined>(undefined);
  const toast = useToast();
  useEffect(() => () => window.clearTimeout(fixedT.current), []);

  const formatMsg = "Enter an email address in the correct format, like name@example.com";
  const emptyMsg: Record<Key, string> = { email: "Enter the email address of the person you're inviting", role: "Select a role for this teammate" };

  const onEmail = (v: string) => {
    setEmail(v);
    if (errs.email && isEmail(v)) {
      setErrs((x) => ({ ...x, email: undefined }));
      setSummary((s) => s.filter((k) => k !== "email"));
      setFixed(true);
      window.clearTimeout(fixedT.current);
      fixedT.current = window.setTimeout(() => setFixed(false), 2600);
    }
  };

  const onEmailBlur = () => {
    // Empty is not an error yet — the user may be coming back to it.
    if (email.trim() && !isEmail(email)) setErrs((x) => ({ ...x, email: formatMsg }));
  };

  const onRole = (v: string) => {
    setRole(v);
    if (v) {
      setErrs((x) => ({ ...x, role: undefined }));
      setSummary((s) => s.filter((k) => k !== "role"));
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Key, string>> = {};
    if (!email.trim()) next.email = emptyMsg.email;
    else if (!isEmail(email)) next.email = formatMsg;
    if (!role) next.role = emptyMsg.role;
    const keys = (Object.keys(next) as Key[]).filter((k) => next[k]);
    setErrs(next);
    setSummary(keys);
    if (keys.length) {
      requestAnimationFrame(() => summaryRef.current?.focus({ preventScroll: true }));
    } else {
      toast.show(
        <span className="dk-row">
          <Icon name="check" size={15} stroke={2} /> Invite sent to {email}
        </span>,
      );
      setEmail("");
      setRole("");
    }
  };

  const focusField = (k: Key) => document.getElementById(`fvtg-${k}`)?.focus({ preventScroll: true });

  return (
    <div className="fvt-root">
      <form className="fvt-card" onSubmit={submit} noValidate>
        {summary.length > 0 && (
          <div className="fvt-summary" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="fvtg-sum-title">
            <h3 id="fvtg-sum-title">There is a problem</h3>
            <ul>
              {summary.map((k) => (
                <li key={k}>
                  <a
                    href={`#fvtg-${k}`}
                    onClick={(e) => {
                      e.preventDefault();
                      focusField(k);
                    }}
                  >
                    {errs[k]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Header />
        <div className={`fvt-field ${errs.email ? "is-error" : ""}`}>
          <label className="dk-label" htmlFor="fvtg-email">
            {LABEL.email}
          </label>
          {errs.email && (
            <div className="fvt-err" id="fvtg-email-err">
              <Icon name="alert" size={14} stroke={1.9} />
              <span>
                <span className="fvt-sr">Error: </span>
                {errs.email}
              </span>
            </div>
          )}
          <input
            id="fvtg-email"
            className="dk-input"
            type="email"
            autoComplete="off"
            spellCheck={false}
            value={email}
            onChange={(e) => onEmail(e.target.value)}
            onBlur={onEmailBlur}
            aria-invalid={errs.email ? true : undefined}
            aria-describedby={errs.email ? "fvtg-email-err" : undefined}
          />
        </div>
        <div className={`fvt-field ${errs.role ? "is-error" : ""}`}>
          <label className="dk-label" htmlFor="fvtg-role">
            {LABEL.role}
          </label>
          {errs.role && (
            <div className="fvt-err" id="fvtg-role-err">
              <Icon name="alert" size={14} stroke={1.9} />
              <span>{errs.role}</span>
            </div>
          )}
          <select
            id="fvtg-role"
            className="dk-input fvt-select"
            value={role}
            onChange={(e) => onRole(e.target.value)}
            aria-invalid={errs.role ? true : undefined}
            aria-describedby={errs.role ? "fvtg-role-err" : undefined}
          >
            <option value="">Choose a role</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="dk-btn dk-btn--primary fvt-submit">
          Send invite
        </button>
      </form>
      {fixed && <Note tone="good">Fixed — the error cleared on that keystroke. No need to leave the field.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click into Email and slowly type dana@acme, press Tab, then finish with .com.",
  height: 440,
};
