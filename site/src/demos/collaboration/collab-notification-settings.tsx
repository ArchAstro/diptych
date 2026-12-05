import { useEffect, useRef, useState } from "react";
import "./collab-notification-settings.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PROJECTS, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── Simulated workspace activity ─────────────────────────── */

type Kind = "mention" | "assign" | "reply" | "status" | "label" | "comment" | "estimate" | "priority";
interface Evt {
  id: number;
  who: string;
  kind: Kind;
  text: string;
  issue: string;
  project: string;
}

const STREAM: Omit<Evt, "id">[] = [
  { who: "sam", kind: "label", text: "changed a label on", issue: "REL-136", project: "billing" },
  { who: "tomas", kind: "status", text: "moved to In review", issue: "REL-142", project: "billing" },
  { who: "ada", kind: "comment", text: "commented on", issue: "REL-137", project: "atlas" },
  { who: "priya", kind: "mention", text: "mentioned you in", issue: "REL-139", project: "mobile" },
  { who: "leo", kind: "label", text: "changed a label on", issue: "REL-128", project: "atlas" },
  { who: "sam", kind: "estimate", text: "changed the estimate on", issue: "REL-121", project: "infra" },
  { who: "priya", kind: "priority", text: "changed priority on", issue: "REL-130", project: "mobile" },
  { who: "tomas", kind: "assign", text: "assigned you", issue: "REL-125", project: "billing" },
  { who: "ada", kind: "status", text: "moved to Done", issue: "REL-137", project: "atlas" },
  { who: "sam", kind: "label", text: "changed a label on", issue: "REL-121", project: "infra" },
  { who: "tomas", kind: "comment", text: "commented on", issue: "REL-136", project: "billing" },
  { who: "sam", kind: "reply", text: "replied to you on", issue: "REL-133", project: "infra" },
];

function useActivity(intervalMs: number, onEvent: (e: Evt) => void) {
  const cb = useRef(onEvent);
  cb.current = onEvent;
  useEffect(() => {
    let i = 0;
    const t = window.setInterval(() => {
      const base = STREAM[i % STREAM.length];
      cb.current({ ...base, id: i });
      i += 1;
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
}

function Banner({ e, onDone }: { e: Evt; onDone: (id: number) => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = window.setTimeout(() => done.current(e.id), 3600);
    return () => window.clearTimeout(t);
  }, [e.id]);
  return (
    <div className="ns-banner" role="status">
      <Avatar id={e.who} size={22} />
      <div className="dk-grow">
        <div className="dk-truncate">
          <b>{person(e.who).name.split(" ")[0]}</b> {e.text} {e.issue}
        </div>
        <div className="dk-tiny dk-faint">Relay · now</div>
      </div>
    </div>
  );
}

/* ── BAD: 25 × 3 checkbox matrix, coupled channels ────────── */

const ROWS = [
  "Issue created",
  "Issue assigned to you",
  "Issue assigned to someone else",
  "Status changed",
  "Priority changed",
  "Label added",
  "Label removed",
  "Issue label changed",
  "Estimate changed",
  "Due date changed",
  "Title edited",
  "Description edited",
  "Comment added",
  "Reply to your comment",
  "You were mentioned",
  "Reaction added",
  "Attachment added",
  "Issue moved to project",
  "Cycle changed",
  "Sub-issue added",
  "Issue archived",
  "Issue deleted",
  "Project update posted",
  "Member joined workspace",
  "Integration event",
];
const KIND_ROW: Record<Kind, string> = {
  mention: "You were mentioned",
  assign: "Issue assigned to you",
  reply: "Reply to your comment",
  status: "Status changed",
  label: "Issue label changed",
  comment: "Comment added",
  estimate: "Estimate changed",
  priority: "Priority changed",
};
type Ch = "inapp" | "email" | "push";
type Matrix = Record<string, Record<Ch, boolean>>;
const allOn = (): Matrix => Object.fromEntries(ROWS.map((r) => [r, { inapp: true, email: true, push: true }]));

export function Bad() {
  const [saved, setSaved] = useState<Matrix>(allOn);
  const [draft, setDraft] = useState<Matrix>(allOn);
  const [inbox, setInbox] = useState(0);
  const [emails, setEmails] = useState(0);
  const [banners, setBanners] = useState<Evt[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const savedRef = useRef(saved);
  savedRef.current = saved;
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);

  useActivity(1300, (e) => {
    const row = savedRef.current[KIND_ROW[e.kind]];
    if (row.inapp) setInbox((n) => n + 1);
    if (row.email) setEmails((n) => n + 1);
    if (row.push) setBanners((b) => [e, ...b].slice(0, 3));
  });

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 4200);
    return () => window.clearTimeout(t);
  }, [note]);

  const toggle = (row: string, ch: Ch) => {
    setDraft((m) => {
      const next = { ...m[row], [ch]: !m[row][ch] };
      // Coupled: Push off also hides it from the in-app inbox.
      if (ch === "push" && !next.push && next.inapp) {
        next.inapp = false;
        setNote(`Turning off Push for “${row}” also removed it from your in-app inbox.`);
      }
      return { ...m, [row]: next };
    });
  };

  const dismiss = (id: number) => setBanners((b) => b.filter((x) => x.id !== id));

  return (
    <div className="ns-root">
      <header className="ns-head">
        <span className="dk-faint">Settings ›</span>
        <b>Notifications</b>
        <span className="dk-grow" />
        <span className="ns-counter" title="Emails sent today">
          <Icon name="message" size={15} /> {emails}
        </span>
        <span className="ns-bell" aria-label={`${inbox} unread`}>
          <Icon name="bell" size={17} />
          {inbox > 0 && <span className="ns-bell__badge">{inbox > 99 ? "99+" : inbox}</span>}
        </span>
      </header>
      <div className="ns-bad-body">
        <p className="dk-small dk-muted ns-bad-intro">
          Choose which events notify you on each channel. These settings apply to this browser only. Mobile
          notifications are managed in the Relay iOS app under Profile › Preferences › Alerts.
        </p>
        <table className="dk-table ns-matrix">
          <thead>
            <tr>
              <th>Event</th>
              <th className="ns-c">In-app</th>
              <th className="ns-c">Email</th>
              <th className="ns-c">Push</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r}>
                <td className="dk-truncate">{r}</td>
                {(["inapp", "email", "push"] as Ch[]).map((ch) => (
                  <td key={ch} className="ns-c">
                    <input
                      type="checkbox"
                      className="ns-check"
                      checked={draft[r][ch]}
                      onChange={() => toggle(r, ch)}
                      aria-label={`${r} ${ch}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="ns-bad-foot">
        <span className="dk-small dk-faint">{dirty ? "You have unsaved changes" : ""}</span>
        <span className="dk-grow" />
        <button className="dk-btn" onClick={() => setDraft(saved)} disabled={!dirty}>
          Cancel
        </button>
        <button className="dk-btn dk-btn--primary" onClick={() => setSaved(draft)} disabled={!dirty}>
          Save changes
        </button>
      </footer>
      <div className="ns-banners">
        {banners.map((e) => (
          <Banner key={e.id} e={e} onDone={dismiss} />
        ))}
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD: what vs how, sensible defaults, auto-save ──────── */

type Level = "all" | "relevant" | "nothing";
const RELEVANT: Kind[] = ["mention", "assign", "reply"];

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange?: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      className="ns-switch"
      onClick={() => onChange?.(!on)}
    >
      <span className="ns-switch__knob" />
    </button>
  );
}

export function Good() {
  const [level, setLevel] = useState<Level>("relevant");
  const [desktop, setDesktop] = useState(true);
  const [mobile, setMobile] = useState(true);
  const [email, setEmail] = useState(true);
  const [emailMode, setEmailMode] = useState<"digest" | "instant">("digest");
  const [quiet, setQuiet] = useState(false);
  const [overrides, setOverrides] = useState<{ project: string; level: Level }[]>([{ project: "atlas", level: "all" }]);
  const [addOpen, setAddOpen] = useState(false);
  const [save, setSave] = useState<"idle" | "saving" | "saved">("idle");
  const [inbox, setInbox] = useState(0);
  const [digest, setDigest] = useState(0);
  const [banners, setBanners] = useState<Evt[]>([]);
  const [held, setHeld] = useState(0);
  const saveT = useRef<number[]>([]);

  const cfg = useRef({ level, desktop, email, emailMode, quiet, overrides });
  cfg.current = { level, desktop, email, emailMode, quiet, overrides };

  useActivity(1300, (e) => {
    const c = cfg.current;
    const ov = c.overrides.find((o) => o.project === e.project);
    const lvl = ov ? ov.level : c.level;
    const wanted = lvl === "all" || (lvl === "relevant" && RELEVANT.includes(e.kind));
    if (!wanted) return;
    setInbox((n) => n + 1);
    if (c.email && c.emailMode === "digest") setDigest((n) => n + 1);
    if (c.desktop) {
      if (c.quiet) setHeld((n) => n + 1);
      else setBanners((b) => [e, ...b].slice(0, 2));
    }
  });

  useEffect(() => () => saveT.current.forEach((t) => window.clearTimeout(t)), []);

  const changed = () => {
    saveT.current.forEach((t) => window.clearTimeout(t));
    setSave("saving");
    saveT.current = [
      window.setTimeout(() => setSave("saved"), 450),
      window.setTimeout(() => setSave("idle"), 2400),
    ];
  };
  const wrap =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      changed();
    };

  const dismiss = (id: number) => setBanners((b) => b.filter((x) => x.id !== id));
  const available = PROJECTS.filter((p) => !overrides.some((o) => o.project === p.id));

  const LEVELS: { id: Level; label: string; desc: string }[] = [
    { id: "all", label: "All activity", desc: "Every change on issues you can see" },
    { id: "relevant", label: "Mentions, assignments & replies", desc: "Recommended. Things that need you" },
    { id: "nothing", label: "Nothing", desc: "Only per-project overrides below" },
  ];

  return (
    <div className="ns-root">
      <header className="ns-head">
        <span className="dk-faint">Settings ›</span>
        <b>Notifications</b>
        <span className={`ns-saved ns-saved--${save}`} role="status" aria-live="polite">
          {save === "saving" && "Saving…"}
          {save === "saved" && (
            <>
              <Icon name="check" size={13} stroke={2.2} /> Saved
            </>
          )}
        </span>
        <span className="dk-grow" />
        <span className="ns-bell" aria-label={`${inbox} unread`}>
          <Icon name="bell" size={17} />
          {inbox > 0 && <span className="ns-bell__badge">{inbox}</span>}
        </span>
      </header>
      <div className="ns-good-body">
        <section className="ns-sec">
          <h3 className="ns-h">Notify me about</h3>
          <div role="radiogroup" aria-label="Notify me about" className="ns-radios">
            {LEVELS.map((l) => (
              <label key={l.id} className={`ns-radio ${level === l.id ? "is-on" : ""}`}>
                <input
                  type="radio"
                  name="ns-level"
                  checked={level === l.id}
                  onChange={() => wrap(setLevel)(l.id)}
                />
                <span>
                  <span className="ns-radio__label">{l.label}</span>
                  <span className="dk-tiny dk-faint">{l.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="ns-sec">
          <h3 className="ns-h">Deliver via</h3>
          <div className="dk-card ns-list">
            <div className="ns-li">
              <Icon name="inbox" size={16} />
              <span className="dk-grow">In-app inbox</span>
              <span className="dk-tiny dk-faint">Always on</span>
              <Switch on label="In-app inbox" disabled />
            </div>
            <div className="ns-li">
              <Icon name="bell" size={16} />
              <span className="dk-grow">Desktop push</span>
              <Switch on={desktop} onChange={wrap(setDesktop)} label="Desktop push" />
            </div>
            <div className="ns-li">
              <Icon name="send" size={16} />
              <span className="dk-grow">Mobile push</span>
              <Switch on={mobile} onChange={wrap(setMobile)} label="Mobile push" />
            </div>
            <div className="ns-li">
              <Icon name="message" size={16} />
              <span className="dk-grow">Email</span>
              <Switch on={email} onChange={wrap(setEmail)} label="Email" />
            </div>
            {email && (
              <div className="ns-li ns-li--sub" role="radiogroup" aria-label="Email frequency">
                <label className="ns-inline">
                  <input type="radio" name="ns-email" checked={emailMode === "digest"} onChange={() => wrap(setEmailMode)("digest")} />
                  Daily digest at 8 AM
                  {emailMode === "digest" && digest > 0 && <span className="dk-badge">{digest} queued</span>}
                </label>
                <label className="ns-inline">
                  <input type="radio" name="ns-email" checked={emailMode === "instant"} onChange={() => wrap(setEmailMode)("instant")} />
                  Instantly
                </label>
              </div>
            )}
            <div className="ns-li">
              <Icon name="moon" size={16} />
              <span className="dk-grow">
                Quiet hours <span className="dk-faint">7 PM – 8 AM</span>
                {quiet && held > 0 && <span className="dk-tiny dk-faint"> · {held} held for morning</span>}
              </span>
              <Switch on={quiet} onChange={wrap(setQuiet)} label="Quiet hours" />
            </div>
          </div>
          <p className="dk-tiny dk-faint ns-sync">
            <Icon name="refresh" size={12} /> Same settings on desktop, web and the mobile app.
          </p>
        </section>

        <section className="ns-sec">
          <h3 className="ns-h">Per-project overrides</h3>
          <div className="dk-card ns-list">
            {overrides.length === 0 && <div className="ns-li dk-faint dk-small">No overrides. Every project follows your default.</div>}
            {overrides.map((o) => {
              const p = PROJECTS.find((x) => x.id === o.project)!;
              return (
                <div className="ns-li" key={o.project}>
                  <span className="ns-dot" style={{ background: `oklch(0.65 0.14 ${p.color})` }} />
                  <span className="dk-grow">
                    {p.name}: <span className="dk-muted">{LEVELS.find((l) => l.id === o.level)!.label}</span>
                  </span>
                  <button
                    className="dk-btn dk-btn--ghost ns-remove"
                    onClick={() => {
                      setOverrides((list) => list.filter((x) => x.project !== o.project));
                      changed();
                    }}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
          {available.length > 0 && (
            <div className="ns-add">
              <button className="dk-btn dk-btn--ghost" onClick={() => setAddOpen((v) => !v)} aria-expanded={addOpen}>
                <Icon name="plus" size={14} /> Add override
              </button>
              {addOpen && (
                <div className="dk-menu ns-addmenu" role="menu">
                  {available.map((p) => (
                    <button
                      key={p.id}
                      role="menuitem"
                      className="dk-menu__item"
                      onClick={() => {
                        setOverrides((list) => [...list, { project: p.id, level: "all" }]);
                        setAddOpen(false);
                        changed();
                      }}
                    >
                      <span className="ns-dot" style={{ background: `oklch(0.65 0.14 ${p.color})` }} />
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      <div className="ns-banners">
        {banners.map((e) => (
          <Banner key={e.id} e={e} onDone={dismiss} />
        ))}
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Watch the alerts pile up, then try to quiet everything except mentions.",
  height: 520,
};
