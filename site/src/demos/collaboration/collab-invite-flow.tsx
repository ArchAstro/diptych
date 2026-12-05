import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import "./collab-invite-flow.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";

const TASK = ["nora@halcyon.test", "felix@halcyon.test", "ivy@halcyon.test", "jun.li@gmail.com", "kat.design@gmail.com"];
const ORG_DOMAIN = "halcyon.test";
const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

function TaskCard({ done, onFill, fillLabel }: { done: string[]; onFill: () => void; fillLabel: string }) {
  return (
    <div className="cif-task">
      <div className="dk-row">
        <b className="dk-grow">Your task: invite these 5</b>
        <button className="cif-fill" onClick={onFill}>
          {fillLabel}
        </button>
      </div>
      <ul>
        {TASK.map((e) => (
          <li key={e} className={done.includes(e) ? "is-done" : ""}>
            {e}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MemberRows() {
  return (
    <>
      {PEOPLE.slice(0, 5).map((p) => (
        <div key={p.id} className="cif-member">
          <Avatar p={p} size={24} />
          <span className="dk-grow dk-truncate">
            {p.name} <span className="dk-faint dk-tiny">{p.email}</span>
          </span>
          <span className="dk-small dk-muted">{p.role}</span>
        </div>
      ))}
    </>
  );
}

/* ── BAD: one at a time, hidden Admin role, no pending list ── */

export function Bad() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const toast = useToast(1800);

  const invite = () => {
    if (!EMAIL_RE.test(email.trim())) {
      setErr("Invalid email");
      return;
    }
    setSent((s) => [...s, email.trim().toLowerCase()]);
    setOpen(false);
    setEmail("");
    setErr("");
    toast.show("Invitation sent");
  };

  return (
    <div className="cif-root">
      <div className="cif-head">
        <b className="dk-grow">Members</b>
        <button className="cif-bad-btn" onClick={() => setOpen(true)}>
          + Invite
        </button>
      </div>
      <div className="cif-list">
        <MemberRows />
      </div>
      <TaskCard
        done={[]}
        fillLabel="Paste list"
        onFill={() => {
          setOpen(true);
          setEmail(TASK.join(", "));
        }}
      />
      {open && (
        <div className="cif-bad-backdrop">
          <div className="cif-bad-modal">
            <div className="cif-bad-title">Invite user</div>
            <input
              className="cif-bad-input"
              autoFocus
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr("");
              }}
              onKeyDown={(e) => e.key === "Enter" && invite()}
            />
            {err && <div className="cif-bad-err">{err}</div>}
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="cif-bad-link" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button className="cif-bad-btn" onClick={invite}>
                Invite
              </button>
            </div>
          </div>
        </div>
      )}
      {sent.length > 0 && !open && (
        <Note tone="bad">
          {sent.length} sent, {5 - Math.min(5, new Set(sent).size)} to go, one modal each. All went out as <b>Admin</b> (hidden default),
          including the gmail.com strangers. None appear in Members.
          {new Set(sent).size < sent.length && " You also invited someone twice."}
        </Note>
      )}
      {toast.node}
    </div>
  );
}

/* ── GOOD: paste-many chips, safe default, pending list ────── */

type Role = "Member" | "Admin" | "Guest";
interface Pending {
  email: string;
  role: Role | "Guest";
  sentAt: number;
}

const isExternal = (e: string) => EMAIL_RE.test(e) && !e.endsWith("@" + ORG_DOMAIN);

export function Good() {
  const [tab, setTab] = useState<"members" | "pending">("members");
  const [open, setOpen] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [role, setRole] = useState<Role>("Member");
  const [pending, setPending] = useState<Pending[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const split = (s: string) =>
    s
      .split(/[\s,;]+/)
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);
  const add = (list: string[]) => setChips((c) => [...c, ...list.filter((x) => !c.includes(x))]);
  const commit = () => {
    if (text.trim()) add(split(text));
    setText("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === "," || e.key === " ") && text.trim()) {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !text && chips.length) {
      e.preventDefault();
      const last = chips[chips.length - 1];
      setChips((c) => c.slice(0, -1));
      setText(last);
    }
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const t = e.clipboardData.getData("text");
    if (/[\s,;]/.test(t.trim())) {
      e.preventDefault();
      add(split(t));
    }
  };
  const editChip = (i: number) => {
    setText(chips[i]);
    setChips((c) => c.filter((_, j) => j !== i));
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const invalid = chips.filter((c) => !EMAIL_RE.test(c));
  const external = chips.filter(isExternal);
  const already = new Set(pending.map((p) => p.email));
  const dupes = chips.filter((c) => already.has(c));
  const ready = chips.length > 0 && invalid.length === 0;

  const send = () => {
    const n = chips.length;
    setPending((p) => [
      ...chips.filter((c) => !already.has(c)).map((c) => ({ email: c, role: isExternal(c) ? ("Guest" as const) : role, sentAt: Date.now() })),
      ...p,
    ]);
    setChips([]);
    setText("");
    setOpen(false);
    setTab("pending");
    toast.show(`Invites sent to ${n} ${n === 1 ? "person" : "people"}`);
  };

  return (
    <div className="cif-root">
      <div className="cif-head">
        <b className="dk-grow">Members</b>
        <button className="dk-btn dk-btn--primary" onClick={() => setOpen(true)}>
          <Icon name="plus" size={14} /> Invite people
        </button>
      </div>
      <div className="cif-tabs" role="tablist">
        <button role="tab" aria-selected={tab === "members"} onClick={() => setTab("members")}>
          Members <span className="dk-faint">5</span>
        </button>
        <button role="tab" aria-selected={tab === "pending"} onClick={() => setTab("pending")}>
          Pending invites {pending.length > 0 && <span className="dk-badge dk-badge--accent">{pending.length}</span>}
        </button>
      </div>
      <div className="cif-list" role="tabpanel">
        {tab === "members" ? (
          <MemberRows />
        ) : pending.length === 0 ? (
          <div className="cif-empty">
            <Icon name="send" size={20} />
            <div>No pending invites</div>
            <div className="dk-tiny dk-faint">People you invite show up here until they join.</div>
          </div>
        ) : (
          pending.map((p) => (
            <div key={p.email} className="cif-pending">
              <span className="cif-pending__icon">
                <Icon name="clock" size={14} />
              </span>
              <div className="dk-grow" style={{ minWidth: 0 }}>
                <div className="dk-truncate">
                  {p.email} <span className={`dk-badge ${p.role === "Guest" ? "dk-badge--warn" : ""}`}>{p.role}</span>
                </div>
                <div className="dk-tiny dk-faint">
                  Sent just now · expires in 7 days
                </div>
              </div>
              <button
                className="dk-btn dk-btn--ghost cif-act"
                onClick={() => {
                  setPending((x) => x.map((y) => (y.email === p.email ? { ...y, sentAt: Date.now() } : y)));
                  toast.show(`Invite resent to ${p.email}`);
                }}
              >
                Resend
              </button>
              <button
                className="dk-btn dk-btn--ghost cif-act cif-act--danger"
                onClick={() => {
                  setPending((x) => x.filter((y) => y.email !== p.email));
                  toast.show(
                    <span className="dk-row">
                      Revoked {p.email}
                      <button onClick={() => { setPending((x) => [p, ...x]); toast.hide(); }}>Undo</button>
                    </span>,
                  );
                }}
              >
                Revoke
              </button>
            </div>
          ))
        )}
      </div>
      <TaskCard
        done={pending.map((p) => p.email)}
        fillLabel="Paste list"
        onFill={() => {
          setOpen(true);
          // a realistic paste: newline-separated, with one typo
          add(["nora@halcyon.test", "felix@@halcyon.test", "ivy@halcyon.test", "jun.li@gmail.com", "kat.design@gmail.com"]);
        }}
      />

      {open && (
        <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="dk-dialog cif-dialog" role="dialog" aria-modal="true" aria-labelledby="cif-h" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
            <div className="dk-row">
              <h3 id="cif-h" className="dk-grow">
                Invite to Halcyon Labs
              </h3>
              <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close" onClick={() => setOpen(false)}>
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className="dk-field">
              <label className="dk-label" htmlFor="cif-emails">
                Emails
              </label>
              <div className="cif-chipfield" onClick={() => inputRef.current?.focus()}>
                {chips.map((c, i) => {
                  const bad = !EMAIL_RE.test(c);
                  const ext = isExternal(c);
                  return (
                    <span key={c} className={`cif-chip ${bad ? "is-invalid" : ""}`}>
                      {ext && <span className="cif-dot" aria-label="Outside halcyon.test" />}
                      {bad ? (
                        <button className="cif-chip__edit" onClick={() => editChip(i)} title="Click to fix">
                          {c}
                        </button>
                      ) : (
                        c
                      )}
                      <button className="cif-chip__x" aria-label={`Remove ${c}`} onClick={() => setChips((x) => x.filter((_, j) => j !== i))}>
                        <Icon name="x" size={10} stroke={2.2} />
                      </button>
                    </span>
                  );
                })}
                <input
                  id="cif-emails"
                  ref={inputRef}
                  autoFocus
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onKey}
                  onPaste={onPaste}
                  onBlur={commit}
                  placeholder={chips.length ? "" : "name@halcyon.test, …"}
                />
              </div>
              <div className="dk-hint">Paste a list separated by commas or new lines.</div>
            </div>
            {invalid.length > 0 && (
              <div className="dk-error" role="alert">
                <Icon name="alert" size={14} /> Check this email: <b className="dk-mono">{invalid[0]}</b> — click it to fix.
              </div>
            )}
            {external.length > 0 && (
              <div className="cif-warn">
                <span className="cif-dot" />
                <span>
                  {external.length} {external.length === 1 ? "person is" : "people are"} outside <b>{ORG_DOMAIN}</b> and will join as <b>Guests</b>.
                </span>
              </div>
            )}
            {dupes.length > 0 && <div className="dk-hint">{dupes.length} already invited: we’ll skip them.</div>}
            <div className="dk-field">
              <label className="dk-label" htmlFor="cif-role">
                Role
              </label>
              <select id="cif-role" className="dk-input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="Member">Member — create and edit projects</option>
                <option value="Admin">Admin — manage members & billing</option>
                <option value="Guest">Guest — only shared projects</option>
              </select>
            </div>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--primary" disabled={!ready} onClick={send}>
                {invalid.length ? `Fix ${invalid.length} email to continue` : `Send ${chips.length || ""} invite${chips.length === 1 ? "" : "s"}`}
              </button>
            </div>
          </div>
        </div>
      )}
      {tab === "pending" && pending.length >= 5 && <Note tone="good">All 5 tracked: status, expiry, resend and revoke in one place.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Invite all five people on the task card (try “Paste list”), then check that each one got an invite.",
  height: 500,
};
