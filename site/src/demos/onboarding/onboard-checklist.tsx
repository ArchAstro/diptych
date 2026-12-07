import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./onboard-checklist.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  };
}

function ReloadStrip({ onReload }: { onReload: () => void }) {
  return (
    <div className="obck-sim">
      <span className="obck-sim__tag">Demo</span>
      <button className="obck-sim__btn" onClick={onReload}>
        <Icon name="refresh" size={13} /> Reload page
      </button>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

const BAD_ITEMS = [
  "Watch the intro video",
  "Complete your profile",
  "Create a project",
  "Invite your team",
  "Follow us on social",
  "Install the desktop app",
  "Connect Slack",
  "Join the community",
  "Upgrade to Business",
];

function BadPage({ onFocusHidden, onCreate }: { onFocusHidden: () => void; onCreate: (t: string) => void }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  return (
    <div className="obck-page">
      <div className="obck-crumbs">
        <span className="dk-faint">Atlas launch</span>
        <Icon name="chevron-right" size={13} className="dk-faint" />
        <b>New issue</b>
      </div>
      <form
        className="obck-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          onCreate(title.trim());
          setTitle("");
          setDesc("");
        }}
      >
        <label className="dk-field">
          <span className="dk-label">Title</span>
          <input className="dk-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Invoice PDF renders wrong currency symbol" />
        </label>
        <label className="dk-field obck-form__grow">
          <span className="dk-label">Description</span>
          <textarea className="dk-input obck-ta" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Steps to reproduce, expected result…" />
        </label>
        <div className="obck-form__foot">
          <button type="button" className="dk-btn">
            Cancel
          </button>
          <button type="submit" className="dk-btn dk-btn--primary" onFocus={onFocusHidden}>
            Create issue
          </button>
        </div>
      </form>
    </div>
  );
}

export function Bad() {
  const [reload, setReload] = useState(0);
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast(2600);
  const noted = useRef(false);
  const later = useLater();

  const flash = (s: string) => {
    setNote(s);
    later(() => setNote(null), 4000);
  };
  const tick = (i: number) => {
    setTicked((t) => new Set(t).add(i));
    if (!noted.current) {
      noted.current = true;
      flash(`"${BAD_ITEMS[i]}" ticked because you clicked it. Nothing was set up.`);
    }
  };

  return (
    <div className="obck obck--bad">
      <ReloadStrip
        onReload={() => {
          const n = ticked.size;
          setTicked(new Set());
          setReload((k) => k + 1);
          if (n) flash(`Reloaded: ${n} tick${n === 1 ? "" : "s"} gone, back to 0/9.`);
        }}
      />
      <div className="obck-stage" key={reload}>
        <BadPage
          onFocusHidden={() => flash("Create issue has keyboard focus, but the checklist covers it.")}
          onCreate={(t) => toast.show(`REL-143 created: ${t}`)}
        />
        <div className="obck-dock">
          <div className="obck-dock__head">
            <b>Getting started</b>
            <span className="dk-grow" />
            <span className="obck-dock__count">
              {ticked.size}/{BAD_ITEMS.length}
            </span>
          </div>
          <div className="obck-dock__bar">
            <div style={{ width: `${(ticked.size / BAD_ITEMS.length) * 100}%` }} />
          </div>
          <ul className="obck-dock__list">
            {BAD_ITEMS.map((it, i) => (
              <li key={it} className={`obck-dock__item ${ticked.has(i) ? "is-done" : ""}`} onClick={() => tick(i)}>
                <span className="obck-dock__box">{ticked.has(i) && <Icon name="check" size={11} stroke={2.4} />}</span>
                {it}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {toast.node}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type ItemId = "account" | "project" | "issue" | "invite" | "github";
const ITEMS: { id: ItemId; label: string }[] = [
  { id: "account", label: "Create your account" },
  { id: "project", label: "Create a project" },
  { id: "issue", label: "Add your first issue" },
  { id: "invite", label: "Invite a teammate" },
  { id: "github", label: "Connect GitHub" },
];

type Panel = "open" | "collapsed" | "hidden" | "celebrate" | "gone";

/** Server-side state: survives the simulated reload. */
type Saved = { done: Set<ItemId>; panel: Panel; issues: { key: string; title: string }[]; invited: string[]; github: boolean };

export function Good() {
  const [saved, setSaved] = useState<Saved>({
    done: new Set<ItemId>(["account", "project"]),
    panel: "open",
    issues: [],
    invited: [],
    github: false,
  });
  const [reload, setReload] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const later = useLater();

  const flash = (s: string) => {
    setNote(s);
    later(() => setNote(null), 3800);
  };

  return (
    <div className="obck obck--good">
      <ReloadStrip
        onReload={() => {
          setReload((k) => k + 1);
          flash(
            saved.panel === "gone"
              ? "Reloaded: setup stays finished."
              : `Reloaded: checklist still at ${saved.done.size} of 5${saved.panel === "hidden" ? ", still hidden" : ""}.`,
          );
        }}
      />
      <GoodApp key={reload} saved={saved} setSaved={setSaved} flash={flash} />
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

function GoodApp({ saved, setSaved, flash }: { saved: Saved; setSaved: (f: (s: Saved) => Saved) => void; flash: (s: string) => void }) {
  const [draft, setDraft] = useState("");
  const [pop, setPop] = useState<"invite" | "integrations" | "help" | "more" | null>(null);
  const [email, setEmail] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [pulse, setPulse] = useState<ItemId | null>(null);
  const [justTicked, setJustTicked] = useState<ItemId | null>(null);
  const composer = useRef<HTMLInputElement>(null);
  const inviteBtn = useRef<HTMLButtonElement>(null);
  const intBtn = useRef<HTMLButtonElement>(null);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const panelHead = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const toast = useToast(3000);
  const later = useLater();

  const { done, panel } = saved;
  const current = ITEMS.find((i) => !done.has(i.id));

  const complete = (id: ItemId) => {
    setJustTicked(id);
    later(() => setJustTicked(null), 600);
    setSaved((s) => {
      if (s.done.has(id)) return s;
      const next = new Set(s.done).add(id);
      return { ...s, done: next, panel: next.size === 5 && s.panel !== "hidden" ? "celebrate" : s.panel };
    });
  };

  // "You're set up" shows once, then the list removes itself.
  useEffect(() => {
    if (panel !== "celebrate") return;
    const id = window.setTimeout(() => setSaved((s) => ({ ...s, panel: "gone" })), 2600);
    return () => window.clearTimeout(id);
  }, [panel, setSaved]);

  const showMe = (id: ItemId) => {
    const target: RefObject<HTMLElement | null> = id === "issue" ? composer : id === "invite" ? inviteBtn : intBtn;
    target.current?.focus();
    setPulse(id);
    later(() => setPulse(null), 1400);
  };

  const openPop = (p: NonNullable<typeof pop>) => {
    setPop((cur) => (cur === p ? null : p));
    requestAnimationFrame(() => popRef.current?.querySelector<HTMLElement>("input, button")?.focus());
  };
  const closePop = () => {
    const back = pop === "invite" ? inviteBtn : pop === "integrations" ? intBtn : pop === "help" ? helpBtn : moreBtn;
    setPop(null);
    requestAnimationFrame(() => back.current?.focus());
  };
  const onRootKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && pop) {
      e.stopPropagation();
      closePop();
    }
  };

  const createIssue = () => {
    const t = draft.trim();
    if (!t) {
      composer.current?.focus();
      return;
    }
    const key = `REL-${143 + saved.issues.length}`;
    setSaved((s) => ({ ...s, issues: [{ key, title: t }, ...s.issues] }));
    setDraft("");
    complete("issue");
    toast.show(
      <>
        <Icon name="check" size={15} /> {key} created
      </>,
    );
  };
  const sendInvite = () => {
    const v = email.trim() || "tomas@halcyon.test";
    setSaved((s) => ({ ...s, invited: [...s.invited, v] }));
    setEmail("");
    setPop(null);
    complete("invite");
    toast.show(`Invite sent to ${v}`);
    requestAnimationFrame(() => inviteBtn.current?.focus());
  };
  const connect = () => {
    setConnecting(true);
    later(() => {
      setConnecting(false);
      setSaved((s) => ({ ...s, github: true }));
      complete("github");
    }, 700);
  };
  const hide = () => {
    setPop(null);
    setSaved((s) => ({ ...s, panel: "hidden" }));
    flash("Hidden, not lost. Reopen it from Help › Setup guide.");
    requestAnimationFrame(() => helpBtn.current?.focus());
  };
  const reopen = () => {
    setPop(null);
    setSaved((s) => ({ ...s, panel: "open" }));
    requestAnimationFrame(() => panelHead.current?.focus());
  };

  const all = done.size === 5;

  return (
    <div className="obck-app" onKeyDown={onRootKey}>
      <aside className="obck-side">
        <div className="obck-wsrow">
          <span className="obck-ws">H</span>
          <b className="dk-truncate">Halcyon Labs</b>
        </div>
        <button className="dk-navitem">
          <Icon name="inbox" size={15} /> Inbox
        </button>
        <button className="dk-navitem">
          <Icon name="user" size={15} /> My issues
        </button>
        <div className="dk-navsection">Projects</div>
        <button className="dk-navitem" aria-current="page">
          <span className="obck-pdot" /> Atlas launch
        </button>
        <span className="dk-grow" />

        {(panel === "open" || panel === "collapsed" || panel === "celebrate") && (
          <section className={`obck-cl ${panel === "collapsed" ? "is-collapsed" : ""}`} aria-label="Setup checklist">
            {panel === "celebrate" ? (
              <div className="obck-cl__done" role="status">
                <span className="obck-cl__burst">
                  <Icon name="check" size={16} stroke={2.4} />
                </span>
                <b>You're set up</b>
                <span className="dk-small dk-muted">All 5 steps done. This list will go away now.</span>
              </div>
            ) : (
              <>
                <div className="obck-cl__head">
                  <button
                    ref={panelHead}
                    className="obck-cl__toggle"
                    aria-expanded={panel === "open"}
                    onClick={() => setSaved((s) => ({ ...s, panel: s.panel === "open" ? "collapsed" : "open" }))}
                  >
                    <span className="obck-cl__title">
                      Set up Relay <span className="dk-faint">·</span>{" "}
                      <span className="obck-tnum" aria-live="polite">
                        {done.size} of 5
                      </span>
                    </span>
                    <Icon name={panel === "open" ? "chevron-down" : "chevron-up"} size={14} className="dk-faint" />
                  </button>
                  {panel === "open" && (
                    <button ref={moreBtn} className="obck-ib" aria-label="Checklist options" aria-haspopup="menu" aria-expanded={pop === "more"} onClick={() => openPop("more")}>
                      <Icon name="more-h" size={15} />
                    </button>
                  )}
                </div>
                <div className="obck-cl__bar" aria-hidden>
                  {ITEMS.map((it) => (
                    <span key={it.id} className={done.has(it.id) ? "is-on" : ""} />
                  ))}
                </div>
                {panel === "open" && (
                  <ul className="obck-cl__list">
                    {ITEMS.map((it) => {
                      const isDone = done.has(it.id);
                      const isCur = current?.id === it.id;
                      return (
                        <li key={it.id} className={`obck-cl__item ${isDone ? "is-done" : ""} ${isCur ? "is-cur" : ""} ${justTicked === it.id ? "is-just" : ""}`}>
                          <span className="obck-cl__mark" aria-hidden>
                            {isDone && <Icon name="check" size={11} stroke={2.6} />}
                          </span>
                          <span className="dk-grow obck-cl__label">
                            {it.label}
                            <span className="obck-vh">{isDone ? ", done" : ", not done"}</span>
                          </span>
                          {isCur && (
                            <button className="obck-showme" onClick={() => showMe(it.id)}>
                              Show me
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {pop === "more" && (
                  <div ref={popRef} className="dk-menu obck-menu obck-menu--more" role="menu">
                    <button role="menuitem" className="dk-menu__item" onClick={hide}>
                      <Icon name="eye-off" size={14} /> Hide checklist
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        <div className="obck-helpwrap">
          <button ref={helpBtn} className="dk-navitem" aria-haspopup="menu" aria-expanded={pop === "help"} onClick={() => openPop("help")}>
            <Icon name="info" size={15} /> Help
          </button>
          {pop === "help" && (
            <div ref={popRef} className="dk-menu obck-menu obck-menu--help" role="menu">
              <button role="menuitem" className="dk-menu__item" onClick={reopen}>
                <Icon name="check" size={14} /> Setup guide
                <span className="dk-menu__kbd obck-tnum">{done.size}/5</span>
              </button>
              <button role="menuitem" className="dk-menu__item" onClick={closePop}>
                <Icon name="command" size={14} /> Keyboard shortcuts
              </button>
              <button role="menuitem" className="dk-menu__item" onClick={closePop}>
                <Icon name="message" size={14} /> Contact support
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="obck-main">
        <header className="obck-head">
          <b className="dk-truncate">Atlas launch</b>
          <span className="dk-grow" />
          <div className="obck-anchor">
            <button
              ref={intBtn}
              aria-label="Integrations"
              className={`dk-btn obck-target ${pulse === "github" ? "is-pulse" : ""}`}
              aria-haspopup="dialog"
              aria-expanded={pop === "integrations"}
              onClick={() => openPop("integrations")}
            >
              <Icon name="grid" size={14} /> <span className="obck-lbl">Integrations</span>
            </button>
            {pop === "integrations" && (
              <div ref={popRef} className="dk-menu obck-menu obck-pop" role="dialog" aria-label="Integrations">
                <div className="obck-introw">
                  <span className="obck-gh" aria-hidden>
                    GH
                  </span>
                  <span className="dk-grow">
                    <b>GitHub</b>
                    <span className="dk-tiny dk-muted obck-block">Link pull requests to issues</span>
                  </span>
                  {saved.github ? (
                    <span className="dk-badge dk-badge--success">
                      <Icon name="check" size={11} /> Connected
                    </span>
                  ) : (
                    <button className="dk-btn dk-btn--primary obck-connect" onClick={connect} disabled={connecting}>
                      <span className="obck-stack">
                        <span className={connecting ? "obck-hid" : ""}>Connect</span>
                        <span className={connecting ? "" : "obck-hid"}>Connecting…</span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="obck-anchor">
            <button
              ref={inviteBtn}
              className={`dk-btn obck-target ${pulse === "invite" ? "is-pulse" : ""}`}
              aria-haspopup="dialog"
              aria-expanded={pop === "invite"}
              onClick={() => openPop("invite")}
            >
              <Icon name="users" size={14} /> Invite
            </button>
            {pop === "invite" && (
              <div ref={popRef} className="dk-menu obck-menu obck-pop" role="dialog" aria-label="Invite a teammate">
                <form
                  className="obck-invite"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendInvite();
                  }}
                >
                  <label className="dk-label" htmlFor="obck-email">
                    Invite by email
                  </label>
                  <input id="obck-email" className="dk-input" type="email" placeholder="tomas@halcyon.test" value={email} onChange={(e) => setEmail(e.target.value)} />
                  <button type="submit" className="dk-btn dk-btn--primary">
                    Send invite
                  </button>
                </form>
              </div>
            )}
          </div>
        </header>

        <div className="obck-body">
          <form
            className={`obck-composer obck-target ${pulse === "issue" ? "is-pulse" : ""}`}
            onSubmit={(e) => {
              e.preventDefault();
              createIssue();
            }}
          >
            <Icon name="plus" size={15} className="dk-faint" />
            <input
              ref={composer}
              className="obck-composer__input"
              aria-label="New issue title"
              placeholder="Add an issue to Atlas launch"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="dk-btn dk-btn--primary">
              Create issue
            </button>
          </form>
          {saved.issues.length === 0 ? (
            <p className="dk-faint dk-small obck-none">No issues in Atlas launch yet.</p>
          ) : (
            <ul className="obck-issues">
              {saved.issues.map((i) => (
                <li key={i.key} className="obck-issue">
                  <span className="dk-mono dk-faint obck-key">{i.key}</span>
                  <span className="dk-truncate dk-grow">{i.title}</span>
                  <Avatar p={ME} size={20} />
                </li>
              ))}
            </ul>
          )}
          {all && panel !== "celebrate" && <p className="obck-vh">Setup complete.</p>}
        </div>
      </main>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tick an item, reload, then Tab to Create issue; in Good, use Show me and create an issue.",
  height: 500,
};
