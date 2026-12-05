import "./foundations-click-feedback.css";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { Spinner } from "./fnd-shared";

const EMAIL = "sam@acme.co";
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function Header({ children }: { children: ReactNode }) {
  return (
    <div className="fb-head">
      <div>
        <div className="fb-crumb">Halcyon Labs · Settings</div>
        <h3>Members</h3>
      </div>
      {children}
    </div>
  );
}

function MemberRow({ p }: { p: Person }) {
  return (
    <div className="fb-row">
      <Avatar p={p} size={28} />
      <div className="fb-row__text">
        <span className="fb-row__name">{p.name}</span>
        <span className="fb-row__email">{p.email}</span>
      </div>
      <span className="fb-role">{p.role}</span>
    </div>
  );
}

/* ─────────────────────────────── Bad ─────────────────────────────── */

interface BadInvite { id: number; email: string }

export function Bad() {
  const [email, setEmail] = useState(EMAIL);
  const [invites, setInvites] = useState<BadInvite[]>([]);
  const [blank, setBlank] = useState(false);
  const clicks = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const send = () => {
    const target = email.trim();
    if (!target) return;
    clicks.current += 1;
    // Each click silently fires another request; the UI waits for the server and then reloads everything.
    timers.current.push(
      window.setTimeout(() => {
        setBlank(true);
        timers.current.push(
          window.setTimeout(() => {
            setInvites((xs) => [...xs, { id: Date.now() + Math.random(), email: target }]);
            setBlank(false);
          }, 140),
        );
      }, 2000),
    );
  };

  // Full refetch: invites are merged and re-sorted with members, so the new one lands anywhere.
  const rows = [
    ...PEOPLE.map((p) => ({ key: p.id, sort: p.name.toLowerCase(), node: <MemberRow key={p.id} p={p} /> })),
    ...invites.map((i) => ({
      key: String(i.id),
      sort: i.email,
      node: (
        <div className="fb-row" key={i.id}>
          <span className="fb-ghost"><Icon name="user" size={14} /></span>
          <div className="fb-row__text">
            <span className="fb-row__name">{i.email}</span>
            <span className="fb-row__email">Invited</span>
          </div>
          <span className="fb-role">Member</span>
        </div>
      ),
    })),
  ].sort((a, b) => a.sort.localeCompare(b.sort));

  const dupes = invites.filter((i) => i.email === invites[0]?.email).length;

  return (
    <div className="fb-root">
      <Header>
        <div className="fb-form">
          <input className="dk-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" />
          <button className="dk-btn dk-btn--primary fb-send" onClick={send}>
            Send invite
          </button>
        </div>
      </Header>
      <div className={`fb-list ${blank ? "fb-blank" : ""}`}>{rows.map((r) => r.node)}</div>
      {dupes > 1 && (
        <Note tone="bad">
          {dupes} invites sent to {invites[0].email}. Two silent seconds per click made every extra click look necessary.
        </Note>
      )}
      {dupes === 1 && <Note tone="bad">The list reloaded and the invite landed mid-list, sorted by name. Did you spot it?</Note>}
    </div>
  );
}

/* ─────────────────────────────── Good ────────────────────────────── */

type InvState = "sending" | "pending" | "failed";
interface Inv { id: number; email: string; state: InvState; fresh: boolean }

export function Good() {
  const [email, setEmail] = useState(EMAIL);
  const [error, setError] = useState<string | null>(null);
  const [invites, setInvites] = useState<Inv[]>([]);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);
  const failRef = useRef(fail);
  failRef.current = fail;
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast(8000);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const request = (id: number, addr: string) => {
    setBusy(true);
    timers.current.push(
      window.setTimeout(() => {
        const ok = !failRef.current;
        setBusy(false);
        setInvites((xs) => xs.map((x) => (x.id === id ? { ...x, state: ok ? "pending" : "failed" } : x)));
        if (ok) {
          toast.show(
            <>
              <Icon name="check" size={16} stroke={2} />
              <span>Invite sent to {addr}</span>
              <button
                className="fb-toast-undo"
                onClick={() => {
                  setInvites((xs) => xs.filter((x) => x.id !== id));
                  toast.hide();
                }}
              >
                Undo
              </button>
            </>,
          );
        }
      }, 1300),
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const addr = email.trim().toLowerCase();
    if (!isEmail(addr)) return setError("Enter a valid email address.");
    if (PEOPLE.some((p) => p.email === addr) || invites.some((x) => x.email === addr && x.state !== "failed"))
      return setError(`${addr} is already a member or invited.`);
    setError(null);
    const id = Date.now();
    setInvites((xs) => [{ id, email: addr, state: "sending", fresh: true }, ...xs]);
    setEmail("");
    inputRef.current?.focus();
    request(id, addr);
  };

  const retry = (inv: Inv) => {
    setInvites((xs) => xs.map((x) => (x.id === inv.id ? { ...x, state: "sending" } : x)));
    request(inv.id, inv.email);
  };

  const sending = invites.find((x) => x.state === "sending");

  return (
    <div className="fb-root">
      <Header>
        <form className="fb-form" onSubmit={submit} noValidate>
          <div className="dk-field">
            <input
              ref={inputRef}
              className="dk-input"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null); }}
              placeholder="name@company.com"
              aria-label="Email address"
              aria-invalid={!!error}
              aria-describedby={error ? "fb-err" : undefined}
            />
            {error && (
              <span className="dk-error" id="fb-err" role="alert">
                <Icon name="alert" size={14} /> {error}
              </span>
            )}
          </div>
          <button className="dk-btn dk-btn--primary fb-send" type="submit" disabled={busy} aria-busy={busy}>
            {busy ? (<><Spinner size={13} /> Sending…</>) : "Send invite"}
          </button>
        </form>
      </Header>
      <div className="fb-list" aria-live="polite">
        {invites.map((inv) => (
          <div key={inv.id} className={`fb-row ${inv.fresh ? "fb-row--new" : ""} ${inv.state === "failed" ? "fb-row--err" : ""}`}>
            <span className="fb-ghost">
              {inv.state === "sending" ? <Spinner size={12} /> : inv.state === "failed" ? <Icon name="alert" size={14} /> : <Icon name="send" size={13} />}
            </span>
            <div className="fb-row__text">
              <span className="fb-row__name">{inv.email}</span>
              <span className="fb-row__email">
                {inv.state === "sending" ? "Sending invite…" : inv.state === "failed" ? "Couldn't send — check the address or try again" : "Pending invite · sent just now"}
              </span>
            </div>
            {inv.state === "failed" ? (
              <button className="dk-btn fb-retry" onClick={() => retry(inv)}>
                <Icon name="refresh" size={13} /> Retry
              </button>
            ) : (
              <span className={`dk-badge ${inv.state === "pending" ? "dk-badge--accent" : ""}`}>{inv.state === "sending" ? "Sending" : "Pending"}</span>
            )}
          </div>
        ))}
        {PEOPLE.map((p) => (
          <MemberRow key={p.id} p={p} />
        ))}
      </div>
      <label className="fb-dev">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Simulate server error
      </label>
      {sending && <Note tone="good">Acknowledged instantly: button locked, row added where you're looking.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  height: 460,
  hint: "Click “Send invite”. Impatient? Click it again. Then tick “Simulate server error” on the right and retry.",
};
