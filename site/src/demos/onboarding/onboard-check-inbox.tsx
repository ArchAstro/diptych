import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import "./onboard-check-inbox.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

const CODE = "482916";
const RESEND_SECONDS = 30;

function Brand() {
  return (
    <div className="obci-brand">
      <span className="obci-logo" aria-hidden="true">
        R
      </span>
      Relay
    </div>
  );
}

function Envelope() {
  return (
    <svg className="obci-env" viewBox="0 0 120 84" aria-hidden="true">
      <rect x="6" y="10" width="108" height="70" rx="8" fill="#eef0ff" stroke="#c9cefa" strokeWidth="2" />
      <path d="M8 16l52 36 52-36" fill="none" stroke="#9aa3f2" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="100" cy="14" r="10" fill="#4655e6" />
      <path d="M95.5 14.2l3 3 6-6.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Bad() {
  const [phone, setPhone] = useState(false);
  return (
    <div className="obci obci--bad">
      <Brand />
      <div className="obci-stage">
        <div className="obci-card obci-card--bad">
          <Envelope />
          <h2 className="obci-h">Check your inbox!</h2>
          <p className="dk-muted">
            We sent a magic link to <b className="obci-ink">{ME.email}</b>.
          </p>
        </div>
        {phone && (
          <div className="obci-phone" role="img" aria-label="Phone: signed in to Relay">
            <div className="obci-phone__notch" />
            <div className="obci-phone__screen">
              <span className="obci-phone__check">
                <Icon name="check" size={16} stroke={2.2} />
              </span>
              <b>Signed in</b>
              <span>Halcyon Labs</span>
            </div>
          </div>
        )}
      </div>
      <div className="obci-sim">
        <button className="dk-btn" onClick={() => setPhone(true)} disabled={phone}>
          <Icon name="link" size={14} /> Simulate: open the link on your phone
        </button>
      </div>
      {phone && <Note tone="bad">The phone is signed in. This tab, where sign-up started, still says check your inbox.</Note>}
    </div>
  );
}

type MailApp = "gmail" | "outlook";

function MailMock({ app, email, onClose }: { app: MailApp; email: string; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const backRef = useRef<HTMLButtonElement>(null);
  const inboxRef = useRef<HTMLButtonElement>(null);
  const rowRef = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  useEffect(() => backRef.current?.focus(), []);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (open ? inboxRef : rowRef).current?.focus();
  }, [open]);
  const name = app === "gmail" ? "Gmail" : "Outlook";
  return (
    <div className={`obci-mail obci-mail--${app}`} role="dialog" aria-label={`${name} inbox (mock)`}>
      <div className="obci-mail__bar">
        <button ref={backRef} className="obci-mail__back" onClick={onClose}>
          <Icon name="arrow-left" size={14} /> Back to Relay
        </button>
        <span className="obci-mail__app">{name}</span>
        <span className="obci-mail__who dk-truncate">{email}</span>
      </div>
      {open ? (
        <div className="obci-mail__msg">
          <button ref={inboxRef} className="obci-mail__link" onClick={() => setOpen(false)}>
            <Icon name="chevron-left" size={14} /> Inbox
          </button>
          <h3>Your Relay sign-in code</h3>
          <p className="dk-faint dk-small">Relay &lt;no-reply@relay.app&gt; to {email}</p>
          <p>Enter this code in the Relay tab to confirm your email:</p>
          <p className="obci-mail__code">{CODE.slice(0, 3)} {CODE.slice(3)}</p>
          <p className="dk-faint dk-small">It expires in 10 minutes. If you did not sign up, ignore this email.</p>
        </div>
      ) : (
        <ul className="obci-mail__list" aria-label="Inbox">
          <li>
            <button ref={rowRef} className="obci-mail__row is-unread" onClick={() => setOpen(true)}>
              <b>Relay</b>
              <span className="dk-truncate">
                <b>Your Relay sign-in code</b> <span className="dk-faint">{CODE} is your code. It expires in 10 minutes.</span>
              </span>
              <span className="dk-faint">now</span>
            </button>
          </li>
          <li>
            <div className="obci-mail__row">
              <span>Ada Okafor</span>
              <span className="dk-truncate">
                Halcyon Labs invite <span className="dk-faint">Join us on Relay, the launch board is ready.</span>
              </span>
              <span className="dk-faint">9:02</span>
            </div>
          </li>
          <li>
            <div className="obci-mail__row">
              <span>Priya Shah</span>
              <span className="dk-truncate">
                Standup notes <span className="dk-faint">REL-139 is blocked on design review.</span>
              </span>
              <span className="dk-faint">Mon</span>
            </div>
          </li>
        </ul>
      )}
    </div>
  );
}

type Status = { kind: "idle" } | { kind: "checking" } | { kind: "wrong"; left: number } | { kind: "locked" };

export function Good() {
  const [email, setEmail] = useState(ME.email);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(ME.email);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [tries, setTries] = useState(5);
  const [secs, setSecs] = useState(RESEND_SECONDS);
  const [sent, setSent] = useState<string | null>(null);
  const [mail, setMail] = useState<MailApp | null>(null);
  const [done, setDone] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const draftRef = useRef<HTMLInputElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const mailBtn = useRef<HTMLButtonElement | null>(null);
  const checkT = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (secs <= 0 || done) return;
    const t = window.setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secs, done]);
  useEffect(() => () => window.clearTimeout(checkT.current), []);
  useEffect(() => {
    if (editing) draftRef.current?.select();
  }, [editing]);
  useEffect(() => {
    if (status.kind === "wrong") codeRef.current?.select();
  }, [status]);

  const verify = (v: string) => {
    setStatus({ kind: "checking" });
    window.clearTimeout(checkT.current);
    checkT.current = window.setTimeout(() => {
      if (v === CODE) {
        setDone(true);
        return;
      }
      const left = tries - 1;
      setTries(left);
      setStatus(left > 0 ? { kind: "wrong", left } : { kind: "locked" });
    }, 650);
  };

  const onCode = (raw: string) => {
    if (status.kind === "checking" || status.kind === "locked") return;
    const digits = raw.replace(/\D/g, "");
    // A full field that gets more digits starts over with the new ones (typed or pasted at the end).
    const v = (code.length === 6 && digits.length > 6 ? digits.slice(6) : digits).slice(0, 6);
    setCode(v);
    if (status.kind === "wrong") setStatus({ kind: "idle" });
    if (v.length === 6) verify(v);
  };

  const resend = () => {
    setSecs(RESEND_SECONDS);
    setCode("");
    setTries(5);
    setStatus({ kind: "idle" });
    setSent(`New code sent to ${email}`);
    codeRef.current?.focus();
  };

  const saveEmail = (e: FormEvent) => {
    e.preventDefault();
    const v = draft.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return;
    setEmail(v);
    setEditing(false);
    setCode("");
    setTries(5);
    setStatus({ kind: "idle" });
    setSecs(RESEND_SECONDS);
    setSent(`Code sent to ${v}`);
    window.setTimeout(() => codeRef.current?.focus(), 0);
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraft(email);
    window.setTimeout(() => changeRef.current?.focus(), 0);
  };

  const closeMail = () => {
    mailBtn.current?.focus();
    setMail(null);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    if (mail) closeMail();
    else if (editing) cancelEdit();
    else return;
    e.stopPropagation();
  };

  const draftValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.trim());
  const locked = status.kind === "locked";
  const msg =
    status.kind === "checking"
      ? "Checking code"
      : status.kind === "wrong"
        ? `That code did not match. ${status.left} ${status.left === 1 ? "try" : "tries"} left`
        : status.kind === "locked"
          ? "Too many tries. Resend to get a new code."
          : sent ?? "";
  const tone = status.kind === "wrong" || locked ? "err" : status.kind === "checking" ? "muted" : "ok";
  const caret = Math.min(code.length, 5);

  if (done)
    return (
      <div className="obci">
        <Brand />
        <div className="obci-stage">
          <div className="obci-card obci-done" role="status">
            <span className="obci-done__icon">
              <Icon name="check" size={22} stroke={2.2} />
            </span>
            <h2 className="obci-h">Email confirmed</h2>
            <p className="dk-muted">
              Signed in as <b className="obci-ink">{email}</b>. You are joining this workspace:
            </p>
            <div className="obci-done__ws">
              <span className="obci-logo obci-logo--ws" aria-hidden="true">
                H
              </span>
              <span className="dk-grow">Halcyon Labs</span>
              <span className="dk-faint dk-small">Invited by Ada Okafor</span>
            </div>
          </div>
        </div>
        <Note tone="good">Confirmed in this tab, on this device. No hunting for a link.</Note>
      </div>
    );

  return (
    <div className="obci" onKeyDown={onKey}>
      <Brand />
      <div className="obci-stage">
        <div className="obci-card">
          <h2 className="obci-h obci-h--sm" id="obci-code-label">
            Enter the 6-digit code we sent to
          </h2>
          {editing ? (
            <form className="obci-edit" onSubmit={saveEmail}>
              <input
                ref={draftRef}
                className="dk-input"
                type="email"
                aria-label="Email address"
                autoComplete="email"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-invalid={!draftValid}
              />
              <button className="dk-btn dk-btn--primary" type="submit" disabled={!draftValid}>
                Send code
              </button>
              <button className="dk-btn dk-btn--ghost" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            </form>
          ) : (
            <div className="obci-addr">
              <b className="obci-ink dk-truncate">{email}</b>
              <button ref={changeRef} className="obci-link" onClick={() => setEditing(true)}>
                Change
              </button>
            </div>
          )}

          <div className={`obci-otp ${focused ? "is-focus" : ""} ${tone === "err" ? "is-err" : ""} ${locked ? "is-locked" : ""}`}>
            <input
              ref={codeRef}
              className="obci-otp__input"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              aria-labelledby="obci-code-label"
              aria-describedby="obci-code-msg"
              aria-invalid={tone === "err"}
              disabled={locked}
              value={code}
              onChange={(e) => onCode(e.target.value)}
              onFocus={(e) => {
                setFocused(true);
                if (code.length === 6) e.currentTarget.select();
              }}
              onBlur={() => setFocused(false)}
            />
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={`obci-box ${focused && i === caret && status.kind !== "checking" ? "is-caret" : ""}`} aria-hidden="true">
                {code[i] ?? ""}
              </span>
            ))}
          </div>
          <p id="obci-code-msg" className={`obci-msg obci-msg--${tone}`} role="status" aria-live="polite">
            {status.kind === "checking" && <span className="obci-spin" aria-hidden="true" />}
            {tone === "err" && <Icon name="alert" size={14} />}
            {msg}
          </p>

          <div className="obci-apps">
            <button
              className="dk-btn"
              onClick={(e) => {
                mailBtn.current = e.currentTarget;
                setMail("gmail");
              }}
            >
              <span className="obci-dot obci-dot--g" aria-hidden="true" /> Open Gmail
              <Icon name="external" size={13} className="dk-faint" />
            </button>
            <button
              className="dk-btn"
              onClick={(e) => {
                mailBtn.current = e.currentTarget;
                setMail("outlook");
              }}
            >
              <span className="obci-dot obci-dot--o" aria-hidden="true" /> Open Outlook
              <Icon name="external" size={13} className="dk-faint" />
            </button>
          </div>

          <div className="obci-foot">
            <span className="obci-resend">
              <button className="obci-link" onClick={resend} disabled={secs > 0}>
                Resend code
              </button>
              <span className="obci-count" aria-hidden={secs <= 0}>
                {secs > 0 ? `in 0:${String(secs).padStart(2, "0")}` : ""}
              </span>
            </span>
            <span className="dk-faint">Check spam if it is not there in a minute.</span>
          </div>
        </div>
      </div>
      {mail && <MailMock app={mail} email={email} onClose={closeMail} />}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "browser",
  hint: "Try to fix the address or resend in the first. In the second, open Gmail, then type the code or a wrong one.",
  height: 480,
};
