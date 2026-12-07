import "./onboard-login-wall.css";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

type Stage = "Planned" | "In progress" | "Under review";
interface Idea {
  id: string;
  title: string;
  votes: number;
  stage: Stage;
  mine?: boolean;
}
const IDEAS: Idea[] = [
  { id: "i1", title: "Dark mode for the iOS app", votes: 128, stage: "Planned" },
  { id: "i2", title: "Export issues to CSV", votes: 96, stage: "In progress" },
  { id: "i3", title: "Slack replies sync back to comments", votes: 74, stage: "Planned" },
  { id: "i4", title: "Recurring issues", votes: 61, stage: "Under review" },
  { id: "i5", title: "Offline mode on mobile", votes: 45, stage: "Under review" },
];
const STAGE_CLASS: Record<Stage, string> = { Planned: "is-planned", "In progress": "is-progress", "Under review": "is-review" };

function BoardHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="oblw-head">
      <div className="oblw-head__brand">
        <span className="oblw-logo" aria-hidden>R</span>
        <div className="dk-grow">
          <h1 className="oblw-head__title">Relay roadmap</h1>
          <p className="oblw-head__sub">Public board · {IDEAS.length} ideas</p>
        </div>
        {right}
      </div>
    </header>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name || !f.email || !f.pw || !f.pw2) return setErr("Please fill in all required fields.");
    if (f.pw !== f.pw2) return setErr("Passwords do not match.");
    setErr(null);
    setSent(true);
  };
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="oblw">
      <div className="oblw-blur" aria-hidden>
        <BoardHeader />
        <ul className="oblw-list">
          {IDEAS.map((i) => (
            <li key={i.id} className="oblw-idea">
              <span className="oblw-vote">
                <Icon name="chevron-up" size={14} />
                {i.votes}
              </span>
              <span className="oblw-idea__title">{i.title}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="oblw-wall">
        {sent ? (
          <div className="oblw-sent">
            <span className="oblw-sent__icon"><Icon name="message" size={22} /></span>
            <p className="oblw-wall__title">Check your email to verify your account</p>
          </div>
        ) : (
          <form className="oblw-wall__form" onSubmit={submit} noValidate>
            <p className="oblw-wall__title">Create your account to continue</p>
            <p className="oblw-wall__sub">Sign up to view the Relay roadmap.</p>
            {err && <p className="oblw-wall__err">{err}</p>}
            <input className="oblw-binput" placeholder="Full name *" value={f.name} onChange={set("name")} />
            <input className="oblw-binput" placeholder="Work email *" type="email" value={f.email} onChange={set("email")} />
            <input className="oblw-binput" placeholder="Password *" type="password" value={f.pw} onChange={set("pw")} />
            <input className="oblw-binput" placeholder="Confirm password *" type="password" value={f.pw2} onChange={set("pw2")} />
            <button className="oblw-bsubmit" type="submit">Sign up</button>
            <p className="oblw-wall__legal">By signing up you agree to the Terms and Privacy Policy.</p>
          </form>
        )}
      </div>
      {sent && (
        <div className="oblw-noteslot">
          <Note tone="bad">Four fields and a trip to the inbox, and the board is still hidden.</Note>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Save = "guest" | "pending" | "account";
type View = "ask" | "google" | "email" | "sent";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.7H9v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z" />
      <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 5.9-2.2L12 13.6c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H1v2.3A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M4 10.8a5.4 5.4 0 0 1 0-3.5V5H1a9 9 0 0 0 0 8.1l3-2.3Z" />
      <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3L15 2.4A9 9 0 0 0 1 5l3 2.3c.7-2.1 2.7-3.7 5-3.7Z" />
    </svg>
  );
}

export function Good() {
  const [ideas, setIdeas] = useState<Idea[]>(IDEAS);
  const [voted, setVoted] = useState<Set<string>>(new Set());
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [save, setSave] = useState<Save>("guest");
  const [asks, setAsks] = useState(0);
  const [sheet, setSheet] = useState<View | null>(null);
  const [lastTitle, setLastTitle] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();
  const area = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const suggestBtn = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  useEffect(() => {
    if (composing) area.current?.focus({ preventScroll: true });
  }, [composing]);
  useEffect(() => {
    if (!sheet) return;
    const first = sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]");
    first?.focus({ preventScroll: true });
  }, [sheet]);

  const openSheet = (v: View) => {
    opener.current = document.activeElement as HTMLElement | null;
    setNote(null);
    setSheet(v);
  };
  const closeSheet = () => {
    setSheet(null);
    const back = opener.current && opener.current.isConnected ? opener.current : suggestBtn.current;
    back?.focus({ preventScroll: true });
  };
  const later = () => {
    closeSheet();
    if (asks === 1) {
      setNote("Declined, and the idea is still here. 'Save' stays one tap away.");
      timers.current.push(window.setTimeout(() => setNote(null), 4200));
    }
  };

  const vote = (id: string) => {
    const on = !voted.has(id);
    setVoted((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
    setIdeas((xs) => xs.map((i) => (i.id === id ? { ...i, votes: i.votes + (on ? 1 : -1) } : i)));
  };

  const post = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    const id = `m${Date.now()}`;
    setIdeas((xs) => [{ id, title: t, votes: 1, stage: "Under review", mine: true }, ...xs]);
    setVoted((s) => new Set(s).add(id));
    setDraft("");
    setComposing(false);
    setLastTitle(t);
    if (save !== "account" && asks < 2) {
      setAsks((a) => a + 1);
      opener.current = null;
      setSheet("ask");
    }
  };

  const signedIn = () => {
    setNote(null);
    setSave("account");
    setSheet(null);
    toast.show(`Saved. Replies go to ${ME.email}`);
  };

  const sendLink = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    setSave("pending");
    setSheet("sent");
  };

  const mineCount = ideas.filter((i) => i.mine).length;

  return (
    <div
      className="oblw oblw--good"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (sheet === "ask") later();
        else if (sheet === "google" || sheet === "email") setSheet("ask");
        else if (sheet === "sent") closeSheet();
        else if (composing) setComposing(false);
      }}
    >
      <div className="oblw-scroll">
        <BoardHeader
          right={
            save === "account" ? (
              <span className="oblw-me" aria-label={`Signed in as ${ME.name}`}>MP</span>
            ) : (
              <button className="oblw-signin" onClick={() => openSheet("ask")}>Sign in</button>
            )
          }
        />

        {composing ? (
          <form className="oblw-compose" onSubmit={post}>
            <label className="oblw-compose__label" htmlFor="oblw-idea">Your idea</label>
            <textarea
              id="oblw-idea"
              ref={area}
              className="oblw-compose__area"
              rows={2}
              placeholder="What should Relay do next?"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) post(e);
              }}
            />
            <span className="oblw-compose__hint" aria-live="polite">
              {draft ? "Draft kept on this device" : " "}
            </span>
            <div className="oblw-compose__row">
              <button type="button" className="oblw-ghost" onClick={() => setComposing(false)}>Cancel</button>
              <button type="submit" className="oblw-primary" disabled={!draft.trim()}>Post</button>
            </div>
          </form>
        ) : (
          <button ref={suggestBtn} className="oblw-suggest" onClick={() => setComposing(true)}>
            <Icon name="plus" size={16} />
            <span className="dk-grow">{draft ? draft : "Suggest an idea"}</span>
            {draft && <span className="oblw-suggest__draft">Draft</span>}
          </button>
        )}

        <ul className="oblw-list" aria-label="Ideas">
          {ideas.map((i) => {
            const on = voted.has(i.id);
            return (
              <li key={i.id} className={`oblw-idea ${i.mine ? "is-mine" : ""}`}>
                <button
                  className={`oblw-vote oblw-vote--btn ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  aria-label={`Upvote ${i.title}, ${i.votes} votes`}
                  onClick={() => vote(i.id)}
                >
                  <Icon name="chevron-up" size={14} stroke={2} />
                  {i.votes}
                </button>
                <div className="oblw-idea__body">
                  <span className="oblw-idea__title">{i.title}</span>
                  {i.mine ? (
                    <span className="oblw-idea__meta">
                      {save === "account" && <span className="oblw-saved"><Icon name="check" size={12} stroke={2.2} /> Saved to your account</span>}
                      {save === "pending" && <span className="oblw-unsaved">Waiting for you to open the email link</span>}
                      {save === "guest" && (
                        <>
                          <span className="oblw-unsaved">Not saved to an account</span>
                          <button className="oblw-savelink" onClick={() => openSheet("ask")}>Save</button>
                        </>
                      )}
                    </span>
                  ) : (
                    <span className={`oblw-stage ${STAGE_CLASS[i.stage]}`}>{i.stage}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {sheet && (
        <div className="dk-sheet-wrap">
          <div className="dk-sheet-backdrop" onClick={sheet === "ask" ? later : closeSheet} />
          <div ref={sheetRef} className="dk-sheet oblw-sheet" role="dialog" aria-modal="true" aria-labelledby="oblw-sheet-t">
            <div className="dk-sheet__grabber" />
            {sheet === "ask" && (
              <>
                <h2 id="oblw-sheet-t" className="oblw-sheet__title">
                  {mineCount > 1 ? "Save your ideas to get replies" : mineCount === 1 ? "Save your idea to get replies" : "Sign in to Relay"}
                </h2>
                <p className="oblw-sheet__body">
                  {mineCount > 0
                    ? `We will email you when the team replies to “${lastTitle || ideas.find((i) => i.mine)?.title}”.`
                    : "Get replies to your ideas and keep them on every device."}
                </p>
                <button className="oblw-provider" data-autofocus onClick={() => setSheet("google")}>
                  <GoogleMark /> Continue with Google
                </button>
                <button className="oblw-provider" onClick={() => setSheet("email")}>
                  <Icon name="message" size={18} /> Continue with email
                </button>
                <button className="oblw-later" onClick={later}>Later</button>
                <p className="oblw-sheet__foot">Your ideas stay on this device either way. An account adds sync across devices.</p>
              </>
            )}
            {sheet === "google" && (
              <>
                <h2 id="oblw-sheet-t" className="oblw-sheet__title">Choose an account</h2>
                <p className="oblw-sheet__body">to continue to Relay</p>
                <button className="oblw-account" data-autofocus onClick={signedIn}>
                  <span className="oblw-me">MP</span>
                  <span className="dk-grow">
                    <span className="oblw-account__name">{ME.name}</span>
                    <span className="oblw-account__mail">{ME.email}</span>
                  </span>
                  <Icon name="chevron-right" size={16} />
                </button>
                <button className="oblw-later" onClick={() => setSheet("ask")}>Back</button>
              </>
            )}
            {sheet === "email" && (
              <form onSubmit={sendLink} className="oblw-emailform">
                <h2 id="oblw-sheet-t" className="oblw-sheet__title">Continue with email</h2>
                <p className="oblw-sheet__body">We will send a sign-in link. No password needed.</p>
                <label className="oblw-compose__label" htmlFor="oblw-email">Email</label>
                <input
                  id="oblw-email"
                  data-autofocus
                  className="oblw-input"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button className="oblw-primary oblw-primary--block" type="submit" disabled={!/^\S+@\S+\.\S+$/.test(email)}>
                  Send link
                </button>
                <button type="button" className="oblw-later" onClick={() => setSheet("ask")}>Back</button>
              </form>
            )}
            {sheet === "sent" && (
              <>
                <h2 id="oblw-sheet-t" className="oblw-sheet__title">Check {email}</h2>
                <p className="oblw-sheet__body">Open the link to finish saving. Your ideas stay here in the meantime.</p>
                <button className="oblw-primary oblw-primary--block" data-autofocus onClick={closeSheet}>Done</button>
              </>
            )}
          </div>
        </div>
      )}

      {toast.node}
      {note && (
        <div className="oblw-noteslot">
          <Note tone="good">{note}</Note>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to upvote and post an idea on each board, then choose Later when asked to save.",
};
