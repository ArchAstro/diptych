import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./collab-share-dialog.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, ME, person, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── shared doc chrome ─────────────────────────────────────── */

function DocPage({ shareSlot, children }: { shareSlot: ReactNode; children?: ReactNode }) {
  return (
    <div className="csd-root">
      <header className="csd-top">
        <span className="csd-docicon">
          <Icon name="file" size={16} />
        </span>
        <div className="dk-grow">
          <div className="dk-tiny dk-faint">Halcyon Labs / Docs</div>
          <div className="csd-title">Q3 Roadmap</div>
        </div>
        <Avatar p={ME} size={26} />
        {shareSlot}
      </header>
      <div className="csd-doc" aria-hidden>
        <h2>Q3 Roadmap</h2>
        <p>Atlas launch ships in two waves. Wave one covers the public site and press kit; wave two moves billing to v2 with proration.</p>
        <h3>Commitments</h3>
        <ul>
          <li>Billing v2 live for all Business workspaces by Sep 12</li>
          <li>Mobile onboarding checklist rewrite (REL-139)</li>
          <li>SSO enforcement toggle for Enterprise</li>
        </ul>
        <h3>Risks</h3>
        <p>Currency handling on invoices is still unresolved. Pricing for the Team plan is not final; do not share outside Halcyon.</p>
      </div>
      {children}
    </div>
  );
}

/* ── BAD: one switch, copy link silently flips it on ──────── */

export function Bad() {
  const [open, setOpen] = useState(true);
  const [linkOn, setLinkOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const copy = () => {
    if (!linkOn) setFlipped(true);
    setLinkOn(true); // the "convenience" that widens access
    setCopied(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <DocPage
      shareSlot={
        <button className="csd-bad-sharebtn" onClick={() => setOpen((o) => !o)}>
          Share
        </button>
      }
    >
      {open && (
        <div className="csd-bad-pop">
          <div className="csd-bad-row">
            <span>Link sharing</span>
            <button
              className={`csd-bad-switch ${linkOn ? "is-on" : ""}`}
              onClick={() => {
                setLinkOn(!linkOn);
                setFlipped(false);
              }}
              aria-label="Link sharing"
            >
              <span />
            </button>
            <span className="csd-bad-onoff">{linkOn ? "ON" : "OFF"}</span>
          </div>
          <button className="csd-bad-copy" onClick={copy}>
            {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      )}
      {flipped && linkOn && (
        <Note tone="bad">
          Copying the link switched sharing ON. Anyone who gets that URL can now <b>edit</b> the roadmap, and nothing told you.
        </Note>
      )}
    </DocPage>
  );
}

/* ── GOOD: people list + separate General access ──────────── */

type Role = "Viewer" | "Commenter" | "Editor";
type Access = "restricted" | "org" | "anyone";
interface Member {
  p: Person;
  role: Role | "Owner";
}
interface Chip {
  label: string;
  email: string;
  p?: Person;
  valid: boolean;
}

const EMAIL_RE = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

const ACCESS: Record<Access, { label: string; icon: string; help: (r: Role) => string }> = {
  restricted: { label: "Restricted", icon: "lock", help: () => "Only people with access can open with the link" },
  org: { label: "Anyone at Halcyon Labs", icon: "users", help: (r) => `Anyone in Halcyon Labs with the link can ${verb(r)}` },
  anyone: { label: "Anyone with the link", icon: "globe", help: (r) => `Anyone on the internet with the link can ${verb(r)}` },
};
function verb(r: Role) {
  return r === "Viewer" ? "view" : r === "Commenter" ? "comment" : "edit";
}

export function Good() {
  const [open, setOpen] = useState(true);
  const [members, setMembers] = useState<Member[]>([
    { p: ME, role: "Owner" },
    { p: person("ada"), role: "Editor" },
    { p: person("tomas"), role: "Viewer" },
  ]);
  const [chips, setChips] = useState<Chip[]>([]);
  const [query, setQuery] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Editor");
  const [notify, setNotify] = useState(true);
  const [message, setMessage] = useState("");
  const [access, setAccess] = useState<Access>("restricted");
  const [linkRole, setLinkRole] = useState<Role>("Viewer");
  const [active, setActive] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const noteT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(noteT.current), []);
  useEffect(() => {
    if (!note) return;
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 4200);
  }, [note]);

  const taken = new Set([...members.map((m) => m.p.email), ...chips.map((c) => c.email)]);
  const q = query.trim().toLowerCase();
  const suggestions = q
    ? PEOPLE.filter((p) => !taken.has(p.email) && (p.name.toLowerCase().includes(q) || p.email.includes(q))).slice(0, 4)
    : [];

  const addChip = (raw: string | Person) => {
    if (typeof raw !== "string") {
      setChips((c) => [...c, { label: raw.name, email: raw.email, p: raw, valid: true }]);
    } else {
      const v = raw.trim().replace(/[,;]$/, "");
      if (!v) return;
      const p = PEOPLE.find((x) => x.email === v.toLowerCase());
      if (p && taken.has(p.email)) return;
      setChips((c) => [...c, { label: p ? p.name : v, email: v.toLowerCase(), p, valid: !!p || EMAIL_RE.test(v) }]);
    }
    setQuery("");
    setActive(0);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : suggestions.length - 1)) % suggestions.length);
    } else if (e.key === "Enter" || e.key === "," || (e.key === "Tab" && query)) {
      if (!query.trim()) return;
      e.preventDefault();
      addChip(suggestions[active] ?? query);
    } else if (e.key === "Backspace" && !query && chips.length) {
      setChips((c) => c.slice(0, -1));
    } else if (e.key === "Escape" && query) {
      e.stopPropagation();
      setQuery("");
    }
  };

  const allValid = chips.every((c) => c.valid);
  const send = () => {
    const add = chips.filter((c) => c.valid).map((c) => ({
      p: c.p ?? { id: c.email, name: c.email, initials: c.email[0].toUpperCase(), hue: 240, role: "Guest" as const, email: c.email },
      role: inviteRole,
    }));
    setMembers((m) => [...m, ...add]);
    setChips([]);
    setMessage("");
    toast.show(`Shared with ${add.length} ${add.length === 1 ? "person" : "people"}${notify ? " · notified by email" : ""}`);
  };

  const copy = () => {
    toast.show(
      <span>
        <Icon name="check" size={14} /> Link copied
      </span>,
    );
    setNote(
      access === "restricted"
        ? "Link copied. Access is still Restricted: only the 3 people listed can open it."
        : `Link copied. ${ACCESS[access].help(linkRole)}.`,
    );
  };

  const changeRole = (idx: number, v: string) => {
    if (v === "remove") {
      const removed = members[idx];
      setMembers((m) => m.filter((_, i) => i !== idx));
      toast.show(
        <span className="dk-row">
          Removed {removed.p.name.split(" ")[0]}
          <button
            onClick={() => {
              setMembers((m) => [...m.slice(0, idx), removed, ...m.slice(idx)]);
              toast.hide();
            }}
          >
            Undo
          </button>
        </span>,
      );
    } else setMembers((m) => m.map((x, i) => (i === idx ? { ...x, role: v as Role } : x)));
  };

  const acc = ACCESS[access];
  const inviting = chips.length > 0;

  return (
    <DocPage
      shareSlot={
        <button className="dk-btn dk-btn--primary" onClick={() => setOpen(true)}>
          <Icon name={acc.icon} size={14} />
          Share
        </button>
      }
    >
      {open && (
        <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div
            className="dk-dialog csd-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="csd-h"
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          >
            <div className="dk-row">
              <h3 id="csd-h" className="dk-grow">
                Share “Q3 Roadmap”
              </h3>
              <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close" onClick={() => setOpen(false)}>
                <Icon name="x" size={16} />
              </button>
            </div>

            <div className="csd-addrow">
              <div className="csd-chipfield" onClick={() => inputRef.current?.focus()}>
                {chips.map((c, i) => (
                  <span key={c.email + i} className={`csd-chip ${c.valid ? "" : "is-invalid"}`} title={c.valid ? c.email : "Check this email"}>
                    {c.p ? <Avatar p={c.p} size={16} /> : <Icon name={c.valid ? "user" : "alert"} size={12} />}
                    {c.label}
                    <button aria-label={`Remove ${c.label}`} onClick={() => setChips((x) => x.filter((_, j) => j !== i))}>
                      <Icon name="x" size={10} stroke={2.2} />
                    </button>
                  </span>
                ))}
                <input
                  ref={inputRef}
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onKey}
                  onBlur={() => query.includes("@") && addChip(query)}
                  placeholder={chips.length ? "" : "Add people and groups"}
                  aria-label="Add people and groups"
                  role="combobox"
                  aria-expanded={suggestions.length > 0}
                  aria-controls="csd-sugg"
                />
              </div>
              {inviting && (
                <select className="dk-input csd-select" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)} aria-label="Role for new people">
                  <option>Viewer</option>
                  <option>Commenter</option>
                  <option>Editor</option>
                </select>
              )}
              {suggestions.length > 0 && (
                <div className="dk-menu csd-sugg" id="csd-sugg" role="listbox">
                  {suggestions.map((p, i) => (
                    <button
                      key={p.id}
                      role="option"
                      aria-selected={i === active}
                      data-active={i === active}
                      className="dk-menu__item csd-sugg__item"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addChip(p);
                      }}
                    >
                      <Avatar p={p} size={22} />
                      <span className="dk-grow">
                        <span className="csd-name">{p.name}</span>
                        <span className="dk-tiny dk-faint">{p.email}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {inviting ? (
              <>
                {!allValid && (
                  <div className="dk-error">
                    <Icon name="alert" size={14} /> Check the highlighted email before sending.
                  </div>
                )}
                <label className="dk-row dk-small csd-check">
                  <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
                  Notify people
                </label>
                {notify && (
                  <textarea className="dk-input" rows={3} placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
                )}
                <div className="csd-foot">
                  <span className="dk-grow" />
                  <button className="dk-btn" onClick={() => setChips([])}>
                    Cancel
                  </button>
                  <button className="dk-btn dk-btn--primary" disabled={!allValid} onClick={send}>
                    {notify ? "Send" : "Share"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="csd-section">People with access</div>
                <ul className="csd-people">
                  {members.map((m, i) => (
                    <li key={m.p.email} className="csd-person">
                      <Avatar p={m.p} size={30} />
                      <div className="dk-grow">
                        <div className="csd-name dk-truncate">
                          {m.p.name}
                          {m.p.id === ME.id && <span className="dk-faint"> (you)</span>}
                        </div>
                        <div className="dk-tiny dk-faint dk-truncate">{m.p.email}</div>
                      </div>
                      {m.role === "Owner" ? (
                        <span className="dk-small dk-faint csd-owner">Owner</span>
                      ) : (
                        <select className="csd-inline-select" value={m.role} onChange={(e) => changeRole(i, e.target.value)} aria-label={`Role for ${m.p.name}`}>
                          <option>Viewer</option>
                          <option>Commenter</option>
                          <option>Editor</option>
                          <option disabled>──────</option>
                          <option value="remove">Remove access</option>
                        </select>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="csd-section">General access</div>
                <div className="csd-general">
                  <span className={`csd-accessicon csd-accessicon--${access}`} key={access}>
                    <Icon name={acc.icon} size={16} />
                  </span>
                  <div className="dk-grow">
                    <select className="csd-inline-select csd-inline-select--strong" value={access} onChange={(e) => setAccess(e.target.value as Access)} aria-label="General access">
                      <option value="restricted">Restricted</option>
                      <option value="org">Anyone at Halcyon Labs</option>
                      <option value="anyone">Anyone with the link</option>
                    </select>
                    <div className="dk-tiny dk-muted csd-help" aria-live="polite">
                      {acc.help(linkRole)}
                    </div>
                  </div>
                  {access !== "restricted" && (
                    <select className="csd-inline-select" value={linkRole} onChange={(e) => setLinkRole(e.target.value as Role)} aria-label="Link role">
                      <option>Viewer</option>
                      <option>Commenter</option>
                      <option>Editor</option>
                    </select>
                  )}
                </div>

                <div className="csd-foot">
                  <button className="dk-btn csd-copy" onClick={copy}>
                    <Icon name="link" size={15} />
                    Copy link
                  </button>
                  <span className="dk-grow" />
                  <button className="dk-btn dk-btn--primary" onClick={() => setOpen(false)}>
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </DocPage>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click “Copy link”, then check who can open the doc now. In Good, try adding a teammate and changing General access.",
  height: 520,
};
