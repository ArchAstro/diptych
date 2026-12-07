import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./onboard-invited-user.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS, person } from "../kit/data";
import type { DemoModule } from "../registry";

const ADA = person("ada");
const TOMAS = person("tomas");
const BILLING = PROJECTS.find((p) => p.id === "billing")!;
const BILLING_ISSUES = ISSUES.filter((i) => i.project === "billing");

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/* The invite email, drawn as a mail client inside the frame. Same in both panes. */
function InviteEmail({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="obinv-mail">
      <div className="obinv-mail__bar">
        <Icon name="inbox" size={15} />
        <b>Inbox</b>
        <span className="dk-faint">tomas@halcyon.test</span>
      </div>
      <div className="obinv-mail__split">
      <ul className="obinv-mail__list" aria-label="Messages">
        <li className="is-on"><b>Relay</b><span className="dk-truncate">Ada Okafor invited you to Billing v2</span></li>
        <li><b>Priya Shah</b><span className="dk-truncate">Welcome aboard, lunch on Thursday?</span></li>
        <li><b>IT Desk</b><span className="dk-truncate">Your laptop is ready for pickup</span></li>
        <li><b>Halcyon People</b><span className="dk-truncate">First-week schedule</span></li>
      </ul>
      <article className="obinv-mail__msg">
        <div className="dk-row">
          <span className="obinv-logo" aria-hidden>R</span>
          <div className="dk-grow">
            <div>
              <b>Relay</b> <span className="dk-faint dk-small">notifications@relay.test</span>
            </div>
            <div className="dk-faint dk-small">to tomas@halcyon.test · 9:41 AM</div>
          </div>
        </div>
        <h3 className="obinv-mail__subj">Ada Okafor invited you to Billing v2</h3>
        <p className="dk-muted">Ada Okafor shared the project Billing v2 in the Halcyon Labs workspace with you.</p>
        <button className="dk-btn dk-btn--primary dk-btn--lg obinv-mail__cta" onClick={onOpen}>
          Accept invite
        </button>
        <p className="dk-faint dk-small">This invite was sent to tomas@halcyon.test and expires in 7 days.</p>
      </article>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden>
      <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.7H9v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z" />
      <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 5.9-2.2L12 13.5c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H1v2.3A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M4 10.7a5.4 5.4 0 0 1 0-3.4V5H1a9 9 0 0 0 0 8l3-2.3Z" />
      <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3L15 2.4A9 9 0 0 0 1 5l3 2.3c.7-2.1 2.7-3.7 5-3.7Z" />
    </svg>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

type BadStep = "mail" | "signup" | 1 | 2 | 3 | 4 | "home";
const TEAM = ["Just me", "2 to 10", "11 to 50", "51 or more"];
const USE = ["Engineering", "Product", "Design", "Personal tasks"];

function Choice({ options, value, onPick, label }: { options: string[]; value: string; onPick: (s: string) => void; label: string }) {
  return (
    <div className="obinv-choices" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={value === o} className="obinv-choice" onClick={() => onPick(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Bad() {
  const [step, setStep] = useState<BadStep>("mail");
  const [ws, setWs] = useState("Tomás's workspace");
  const [team, setTeam] = useState("");
  const [use, setUse] = useState("");
  const [switcher, setSwitcher] = useState(false);
  const [note, setNote] = useState(false);
  const later = useLater();

  if (step === "mail") return <div className="obinv"><InviteEmail onOpen={() => setStep("signup")} /></div>;

  if (step === "signup") {
    return (
      <div className="obinv obinv-center">
        <form
          className="obinv-card"
          onSubmit={(e) => {
            e.preventDefault();
            setStep(1);
          }}
        >
          <span className="obinv-logo obinv-logo--lg" aria-hidden>R</span>
          <h2 className="obinv-h">Create your Relay account</h2>
          <p className="dk-muted dk-small">Start your free 14-day trial. No credit card required.</p>
          <label className="dk-field">
            <span className="dk-label">Full name</span>
            <input className="dk-input" placeholder="Jane Smith" />
          </label>
          <label className="dk-field">
            <span className="dk-label">Work email</span>
            <input className="dk-input" placeholder="you@company.com" />
          </label>
          <label className="dk-field">
            <span className="dk-label">Password</span>
            <input className="dk-input" type="password" placeholder="8+ characters" />
          </label>
          <button className="dk-btn dk-btn--primary dk-btn--lg">Create account</button>
        </form>
      </div>
    );
  }

  if (typeof step === "number") {
    const next = () => {
      if (step === 4) {
        setStep("home");
        later(() => setNote(true), 500);
      } else setStep((step + 1) as BadStep);
    };
    const body: Record<number, { title: string; sub: string; content: ReactNode; ok: boolean }> = {
      1: {
        title: "Name your workspace",
        sub: "This is where your team will plan and track work.",
        content: (
          <label className="dk-field">
            <span className="dk-label">Workspace name</span>
            <input className="dk-input" value={ws} onChange={(e) => setWs(e.target.value)} />
          </label>
        ),
        ok: !!ws.trim(),
      },
      2: { title: "How big is your team?", sub: "We'll tailor Relay to fit.", content: <Choice label="Team size" options={TEAM} value={team} onPick={setTeam} />, ok: !!team },
      3: { title: "What will you use Relay for?", sub: "Pick the closest match.", content: <Choice label="Use" options={USE} value={use} onPick={setUse} />, ok: !!use },
      4: {
        title: "Invite your teammates",
        sub: "Relay works best with your whole team.",
        content: (
          <div className="dk-col">
            <input className="dk-input" placeholder="teammate@company.com" aria-label="Teammate email 1" />
            <input className="dk-input" placeholder="teammate@company.com" aria-label="Teammate email 2" />
          </div>
        ),
        ok: true,
      },
    };
    const s = body[step];
    return (
      <div className="obinv obinv-center">
        <div className="obinv-card obinv-card--wizard">
          <div className="obinv-steps" aria-label={`Step ${step} of 4`}>
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={n <= step ? "is-on" : ""} />
            ))}
          </div>
          <span className="dk-faint dk-small">Step {step} of 4</span>
          <h2 className="obinv-h">{s.title}</h2>
          <p className="dk-muted dk-small">{s.sub}</p>
          {s.content}
          <div className="dk-row obinv-wizard__foot">
            {step === 4 && (
              <button className="dk-btn dk-btn--ghost" onClick={next}>
                Skip for now
              </button>
            )}
            <span className="dk-grow" />
            <button className="dk-btn dk-btn--primary" disabled={!s.ok} onClick={next}>
              {step === 4 ? "Finish setup" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Lands on an empty personal workspace.
  const wsName = ws.trim() || "Tomás's workspace";
  return (
    <div className="obinv obinv-app">
      <aside className="obinv-side">
        <button className="obinv-ws" onClick={() => setSwitcher((v) => !v)} aria-expanded={switcher}>
          <span className="obinv-ws__mark obinv-ws__mark--t" aria-hidden>{wsName[0]}</span>
          <span className="dk-truncate dk-grow">{wsName}</span>
          <Icon name="chevron-down" size={14} />
        </button>
        {switcher && (
          <div className="dk-menu obinv-switch" role="menu">
            <button className="dk-menu__item" role="menuitem" onClick={() => setSwitcher(false)}>
              <span className="obinv-ws__mark obinv-ws__mark--t" aria-hidden>{wsName[0]}</span>
              <span className="dk-truncate dk-grow">{wsName}</span>
              <Icon name="check" size={14} />
            </button>
            <button className="dk-menu__item" role="menuitem" onClick={() => setSwitcher(false)}>
              <span className="obinv-ws__mark" aria-hidden>H</span>
              <span className="dk-truncate dk-grow">Halcyon Labs</span>
            </button>
          </div>
        )}
        <button className="dk-navitem is-active"><Icon name="home" size={15} /> Home</button>
        <button className="dk-navitem"><Icon name="inbox" size={15} /> Inbox</button>
        <button className="dk-navitem"><Icon name="list" size={15} /> My issues</button>
        <div className="dk-navsection">Projects</div>
        <span className="dk-faint dk-small obinv-side__empty">No projects</span>
      </aside>
      <main className="obinv-main">
        <header className="dk-shell__header">
          <h3 className="obinv-title">Home</h3>
        </header>
        <div className="obinv-empty">
          <span className="obinv-empty__icon"><Icon name="folder" size={22} /></span>
          <h3>Welcome to {wsName}</h3>
          <p className="dk-muted">Create your first project to start tracking work.</p>
          <button className="dk-btn dk-btn--primary"><Icon name="plus" size={14} /> New project</button>
        </div>
      </main>
      {note && <Note tone="bad">4 setup questions later: a second, empty workspace. Billing v2 is in Halcyon Labs, behind the switcher.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type GoodStep = "mail" | "invite" | "joining" | "app";
type Notif = "" | "all" | "assigned";

export function Good() {
  const [step, setStep] = useState<GoodStep>("mail");
  const [pw, setPw] = useState(false);
  const [banner, setBanner] = useState(true);
  const [photo, setPhoto] = useState(false);
  const [notif, setNotif] = useState<Notif>("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [openIssue, setOpenIssue] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const later = useLater();
  const joinRef = useRef<HTMLButtonElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const notifBtn = useRef<HTMLButtonElement>(null);
  const notifFirst = useRef<HTMLButtonElement>(null);
  const appRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step === "invite") joinRef.current?.focus({ preventScroll: true });
    if (step === "app") appRef.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => {
    if (pw) pwRef.current?.focus({ preventScroll: true });
  }, [pw]);
  useEffect(() => {
    if (notifOpen) notifFirst.current?.focus({ preventScroll: true });
  }, [notifOpen]);

  const join = () => {
    setStep("joining");
    later(() => setStep("app"), 700);
  };

  if (step === "mail") return <div className="obinv"><InviteEmail onOpen={() => setStep("invite")} /></div>;

  if (step === "invite" || step === "joining") {
    const busy = step === "joining";
    return (
      <div className="obinv obinv-center">
        <form
          className="obinv-card obinv-card--invite"
          onSubmit={(e) => {
            e.preventDefault();
            join();
          }}
        >
          <div className="obinv-who">
            <Avatar p={ADA} size={44} />
            <span className="obinv-who__ws" aria-hidden>H</span>
          </div>
          <h2 className="obinv-h obinv-h--center">
            Ada Okafor invited you to <span className="obinv-proj">Billing v2</span> in Halcyon Labs
          </h2>
          <p className="dk-muted dk-small obinv-sent">
            Invite sent to <b>{TOMAS.email}</b>
          </p>
          {!pw ? (
            <>
              <button key="google" ref={joinRef} type="submit" className="dk-btn dk-btn--lg obinv-google" disabled={busy} aria-busy={busy}>
                <span className="obinv-stack">
                  <span className={busy ? "is-hidden" : ""} aria-hidden={busy}>
                    <GoogleMark /> Join with Google
                  </span>
                  <span className={busy ? "" : "is-hidden"} aria-hidden={!busy}>
                    <span className="obinv-spin" aria-hidden /> Joining Billing v2
                  </span>
                </span>
              </button>
              <button key="to-pw" type="button" className="obinv-link" onClick={() => setPw(true)} disabled={busy}>
                Use a password instead
              </button>
            </>
          ) : (
            <>
              <label key="pw" className="dk-field obinv-pw">
                <span className="dk-label">Choose a password</span>
                <input ref={pwRef} className="dk-input" type="password" autoComplete="new-password" placeholder="8 or more characters" />
              </label>
              <button key="pw-submit" type="submit" className="dk-btn dk-btn--primary dk-btn--lg obinv-google" disabled={busy} aria-busy={busy}>
                <span className="obinv-stack">
                  <span className={busy ? "is-hidden" : ""} aria-hidden={busy}>Join Billing v2</span>
                  <span className={busy ? "" : "is-hidden"} aria-hidden={!busy}>
                    <span className="obinv-spin obinv-spin--light" aria-hidden /> Joining
                  </span>
                </span>
              </button>
              <button key="to-google" type="button" className="obinv-link" onClick={() => setPw(false)} disabled={busy}>
                Join with Google instead
              </button>
            </>
          )}
        </form>
      </div>
    );
  }

  const done = [photo, !!notif, opened];
  const doneCount = done.filter(Boolean).length;
  const issue = BILLING_ISSUES.find((i) => i.key === openIssue);
  const openIt = (key: string) => {
    setOpenIssue(key);
    setOpened(true);
  };
  const closeNotif = () => {
    setNotifOpen(false);
    notifBtn.current?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (notifOpen) closeNotif();
    else if (openIssue) setOpenIssue(null);
  };

  return (
    <div className="obinv obinv-app obinv-app--good" ref={appRef} tabIndex={-1} onKeyDown={onKey}>
      <aside className="obinv-side" aria-label="Sidebar">
        <div className="obinv-ws obinv-ws--static">
          <span className="obinv-ws__mark" aria-hidden>H</span>
          <span className="dk-truncate dk-grow">Halcyon Labs</span>
        </div>
        <button className="dk-navitem"><Icon name="inbox" size={15} /> Inbox</button>
        <button className="dk-navitem"><Icon name="list" size={15} /> My issues</button>
        <div className="dk-navsection">Projects</div>
        <button className="dk-navitem" aria-current="page">
          <span className="obinv-dot" style={{ background: `oklch(0.65 0.14 ${BILLING.color})` }} aria-hidden />
          Billing v2
        </button>
        <span className="dk-grow" />
        <section className="obinv-check" aria-labelledby="obinv-check-h">
          <div className="dk-row obinv-check__head">
            <b id="obinv-check-h">Get set up</b>
            <span className="dk-grow" />
            <span className="dk-faint dk-small obinv-num">{doneCount} of 3</span>
          </div>
          <div className="obinv-check__bar" aria-hidden>
            <i style={{ transform: `scaleX(${doneCount / 3})` }} />
          </div>
          <ul className="obinv-check__list">
            <li>
              <button className="obinv-task" data-done={photo} aria-pressed={photo} onClick={() => setPhoto(true)}>
                <span className={`obinv-tick ${photo ? "is-done" : ""}`} aria-hidden>{photo && <Icon name="check" size={11} stroke={2.4} />}</span>
                <span className="dk-grow">Set a photo</span>
              </button>
            </li>
            <li className="obinv-task-wrap">
              <button ref={notifBtn} className="obinv-task" data-done={!!notif} aria-expanded={notifOpen} aria-haspopup="menu" onClick={() => setNotifOpen((v) => !v)}>
                <span className={`obinv-tick ${notif ? "is-done" : ""}`} aria-hidden>{notif && <Icon name="check" size={11} stroke={2.4} />}</span>
                <span className="dk-grow">Choose notifications</span>
              </button>
              {notifOpen && (
                <div className="dk-menu obinv-notif" role="menu" aria-label="Notify me about">
                  <button
                    ref={notifFirst}
                    role="menuitemradio"
                    aria-checked={notif === "assigned"}
                    className="dk-menu__item"
                    onClick={() => {
                      setNotif("assigned");
                      closeNotif();
                    }}
                  >
                    Assigned and mentions
                  </button>
                  <button
                    role="menuitemradio"
                    aria-checked={notif === "all"}
                    className="dk-menu__item"
                    onClick={() => {
                      setNotif("all");
                      closeNotif();
                    }}
                  >
                    All Billing v2 activity
                  </button>
                </div>
              )}
            </li>
            <li>
              <button className="obinv-task" data-done={opened} aria-pressed={opened} onClick={() => openIt("REL-142")}>
                <span className={`obinv-tick ${opened ? "is-done" : ""}`} aria-hidden>{opened && <Icon name="check" size={11} stroke={2.4} />}</span>
                <span className="dk-grow">Open your first issue</span>
              </button>
            </li>
          </ul>
        </section>
      </aside>
      <main className="obinv-main">
        <header className="dk-shell__header">
          <span className="obinv-dot" style={{ background: `oklch(0.65 0.14 ${BILLING.color})` }} aria-hidden />
          <h3 className="obinv-title">Billing v2</h3>
          <span className="dk-grow" />
          <span className="obinv-me">
            {photo ? <span className="obinv-photo" role="img" aria-label="Your photo" /> : <Avatar p={TOMAS} size={24} />}
          </span>
        </header>
        {banner && (
          <div className="obinv-banner" role="status">
            <Icon name="info" size={15} />
            <span className="dk-grow">
              You're a Member here. Ada assigned you{" "}
              <button className="obinv-key" onClick={() => openIt("REL-142")}>REL-142</button>.
            </span>
            <button className="obinv-x" aria-label="Dismiss" onClick={() => setBanner(false)}>
              <Icon name="x" size={14} />
            </button>
          </div>
        )}
        <ul className="obinv-issues" aria-label="Billing v2 issues">
          {BILLING_ISSUES.map((i) => (
            <li key={i.key}>
              <button className={`obinv-issue ${openIssue === i.key ? "is-open" : ""}`} onClick={() => openIt(i.key)}>
                <StatusDot status={i.status} />
                <span className="dk-mono dk-faint obinv-ikey">{i.key}</span>
                <span className="dk-truncate dk-grow">{i.title}</span>
                <Avatar id={i.assignee} size={20} />
              </button>
            </li>
          ))}
        </ul>
        {issue && (
          <section className="obinv-panel" role="region" aria-label={`${issue.key} details`}>
            <div className="dk-row">
              <span className="dk-mono dk-faint">{issue.key}</span>
              <span className="dk-grow" />
              <button className="obinv-x" aria-label="Close issue" onClick={() => setOpenIssue(null)}>
                <Icon name="x" size={14} />
              </button>
            </div>
            <h4 className="obinv-panel__title">{issue.title}</h4>
            <div className="dk-row dk-small dk-muted">
              <StatusDot status={issue.status} /> {issue.status}
              <span className="dk-faint">·</span>
              <Avatar id={issue.assignee} size={18} /> {person(issue.assignee).name}
            </div>
            {issue.key === "REL-142" && (
              <p className="dk-small obinv-panel__c">
                <Avatar p={ADA} size={18} /> <span><b>Ada:</b> Tomás, this one is yours. EUR invoices show $ instead of €.</span>
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Accept the invite in each pane and see where you land.",
  height: 480,
};
