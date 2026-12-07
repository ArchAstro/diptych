import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import "./onboard-first-load-stack.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── small local helpers ─────────────────────────────────── */

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  }, []);
}

/** Closes a popover on a pointer press outside `ref`. */
function useOutside(open: boolean, ref: RefObject<HTMLElement | null>, onOutside: () => void) {
  const cb = useRef(onOutside);
  cb.current = onOutside;
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) cb.current();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, ref]);
}

function menuKeys(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
  e.preventDefault();
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  if (!items.length) return;
  const i = items.indexOf(document.activeElement as HTMLElement);
  let n = 0;
  if (e.key === "ArrowDown") n = i < 0 ? 0 : (i + 1) % items.length;
  if (e.key === "ArrowUp") n = i <= 0 ? items.length - 1 : i - 1;
  if (e.key === "End") n = items.length - 1;
  items[n].focus();
}

/* ── shared chrome ───────────────────────────────────────── */

function TopBar({ help }: { help?: ReactNode }) {
  return (
    <header className="obfl-top">
      <span className="obfl-logo" aria-hidden="true">
        R
      </span>
      <b className="obfl-brand">Relay</b>
      <nav className="obfl-nav" aria-label="Main">
        <button className="obfl-tab" aria-current="page">
          Home
        </button>
        <button className="obfl-tab">Issues</button>
        <button className="obfl-tab">Projects</button>
      </nav>
      <span className="dk-grow" />
      {help}
      <Avatar p={ME} size={24} />
    </header>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

type Pop = "cookie" | "modal" | "news" | "chat";

export function Bad() {
  const [shown, setShown] = useState<Pop[]>([]);
  const [closed, setClosed] = useState<Pop[]>([]);
  const later = useLater();

  useEffect(() => {
    later(() => setShown((s) => [...s, "cookie"]), 250);
    later(() => setShown((s) => [...s, "modal"]), 650);
    later(() => setShown((s) => [...s, "news"]), 1150);
    later(() => setShown((s) => [...s, "chat"]), 1700);
  }, [later]);

  const on = (p: Pop) => shown.includes(p) && !closed.includes(p);
  const close = (p: Pop) => setClosed((c) => (c.includes(p) ? c : [...c, p]));
  const allClosed = closed.length === 4;

  return (
    <div className="obfl" onKeyDown={(e) => e.key === "Escape" && on("modal") && close("modal")} tabIndex={-1}>
      <TopBar
        help={
          <button className="obfl-iconbtn" aria-label="Help">
            <Icon name="info" size={16} />
          </button>
        }
      />
      <main className="obfl-main obfl-main--bad">
        <h2 className="obfl-h">Good morning, Mina</h2>
        <div className="obfl-grid">
          <section className="dk-card obfl-empty">
            <h3>My issues</h3>
            <p className="dk-faint">Nothing assigned to you yet.</p>
          </section>
          <section className="dk-card obfl-empty">
            <h3>Projects</h3>
            <p className="dk-faint">No projects yet.</p>
          </section>
          <section className="dk-card obfl-empty obfl-empty--wide">
            <h3>Activity</h3>
            <p className="dk-faint">No activity yet.</p>
          </section>
        </div>
      </main>

      {on("modal") && (
        <div className="dk-backdrop obfl-scrim" onClick={() => close("modal")}>
          <div className="dk-dialog obfl-welcome" role="dialog" aria-label="Welcome to Relay" onClick={(e) => e.stopPropagation()}>
            <button className="obfl-x obfl-x--tr" aria-label="Close" onClick={() => close("modal")}>
              <Icon name="x" size={16} />
            </button>
            <div className="obfl-video" aria-hidden="true">
              <span className="obfl-play">
                <Icon name="arrow-right" size={18} />
              </span>
              <span className="obfl-video__len">3:12</span>
            </div>
            <h3 className="obfl-welcome__h">Welcome to Relay! 👋</h3>
            <p className="dk-muted">
              We're so excited to have you, Mina! Relay helps fast-moving teams plan, track and ship together. Watch the
              3 minute tour to see everything Relay can do!
            </p>
            <div className="dk-row obfl-welcome__actions">
              <button className="dk-btn" onClick={() => close("modal")}>
                Skip for now
              </button>
              <button className="dk-btn dk-btn--primary" onClick={() => close("modal")} autoFocus>
                Take the tour
              </button>
            </div>
          </div>
        </div>
      )}

      {on("news") && (
        <aside className="obfl-news" aria-label="What's new">
          <button className="obfl-x obfl-x--tl" aria-label="Close what's new" onClick={() => close("news")}>
            <Icon name="x" size={14} />
          </button>
          <span className="dk-badge dk-badge--accent">New</span>
          <b className="obfl-news__h">What's new in 4.2</b>
          <ul className="obfl-news__list">
            <li>Saved filters for every issue view</li>
            <li>Bulk edit up to 500 issues</li>
            <li>Faster search across workspaces</li>
          </ul>
          <span className="obfl-link">Read the release notes</span>
        </aside>
      )}

      {on("cookie") && (
        <div className="obfl-cookie" role="region" aria-label="Cookies">
          <p>
            We use cookies to improve your experience. By continuing to use Relay you agree to our{" "}
            <span className="obfl-link">Cookie Policy</span>.
          </p>
          <span className="obfl-link obfl-cookie__manage">Manage preferences</span>
          <button className="dk-btn dk-btn--primary" onClick={() => close("cookie")}>
            Accept all
          </button>
          <button className="obfl-x" aria-label="Close cookie banner" onClick={() => close("cookie")}>
            <Icon name="x" size={14} />
          </button>
        </div>
      )}

      {shown.includes("chat") && (
        <>
          {!closed.includes("chat") && (
            <div className="obfl-bubble" role="status">
              <button className="obfl-x obfl-x--bubble" aria-label="Close chat greeting" onClick={() => close("chat")}>
                <Icon name="x" size={12} />
              </button>
              <span className="obfl-bubble__who">Jo from Relay</span>
              Hi! Need help getting started? 😊
            </div>
          )}
          <button className="obfl-launcher obfl-launcher--loud" aria-label="Open chat" onClick={() => close("chat")}>
            <Icon name="message" size={20} />
            {!closed.includes("chat") && <span className="obfl-launcher__badge">1</span>}
          </button>
        </>
      )}

      {allClosed && <Note tone="bad">4 things closed before Mina could start, and none of them helped her start.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const NEWS = [
  { title: "Saved filters", body: "Save any filter set and reuse it from Issues." },
  { title: "Bulk edit", body: "Change status or owner for up to 500 issues." },
];

export function Good() {
  const [consent, setConsent] = useState<"pending" | "allowed" | "rejected">("pending");
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpSeen, setHelpSeen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSent, setChatSent] = useState(false);
  const [chatText, setChatText] = useState("");
  const [projName, setProjName] = useState("");
  const [project, setProject] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const helpWrap = useRef<HTMLDivElement>(null);
  const helpMenu = useRef<HTMLDivElement>(null);
  const chatBtn = useRef<HTMLButtonElement>(null);
  const chatWrap = useRef<HTMLDivElement>(null);
  const chatInput = useRef<HTMLTextAreaElement>(null);
  const later = useLater();
  const toast = useToast(2800);

  useOutside(helpOpen, helpWrap, () => setHelpOpen(false));
  useOutside(chatOpen, chatWrap, () => setChatOpen(false));

  const openHelp = () => {
    setHelpOpen(true);
    if (!helpSeen) {
      setHelpSeen(true);
      setNote("What's new waited in Help until Mina came looking.");
      later(() => setNote(null), 3600);
    }
    requestAnimationFrame(() => helpMenu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true }));
  };
  const closeHelp = (refocus = true) => {
    setHelpOpen(false);
    if (refocus) helpBtn.current?.focus({ preventScroll: true });
  };
  const openChat = () => {
    setChatOpen(true);
    requestAnimationFrame(() => chatInput.current?.focus({ preventScroll: true }));
  };
  const closeChat = () => {
    setChatOpen(false);
    chatBtn.current?.focus({ preventScroll: true });
  };
  const create = () => {
    const name = projName.trim() || "Atlas launch";
    setProject(name);
    toast.show(
      <>
        <Icon name="check" size={15} /> Project “{name}” created
      </>,
    );
  };

  const showing = (consent === "pending" ? 1 : 0) + (chatOpen ? 1 : 0);
  const waiting = [!helpSeen && "what's new (in Help)", !chatOpen && !chatSent && "chat (on request)"].filter(Boolean);
  const queue = `Showing ${showing} of 4. ${waiting.length ? `Waiting: ${waiting.join(", ")}.` : "Nothing waiting."}`;

  return (
    <div className="obfl">
      <TopBar
        help={
          <div className="obfl-helpwrap" ref={helpWrap}>
            <button
              ref={helpBtn}
              className={`obfl-iconbtn obfl-helpbtn ${helpOpen ? "is-open" : ""}`}
              aria-label={helpSeen ? "Help" : "Help, 2 new updates"}
              aria-haspopup="menu"
              aria-expanded={helpOpen}
              onClick={() => (helpOpen ? closeHelp() : openHelp())}
            >
              <Icon name="info" size={16} />
              <span className="obfl-helpbtn__label">Help</span>
              {!helpSeen && <span className="obfl-dot" aria-hidden="true" />}
            </button>
            {helpOpen && (
              <div
                ref={helpMenu}
                className="dk-menu obfl-helpmenu"
                role="menu"
                aria-label="Help"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    closeHelp();
                  } else if (e.key === "Tab") closeHelp(false);
                  else menuKeys(e);
                }}
              >
                <div className="obfl-helpmenu__sec">What's new in 4.2</div>
                {NEWS.map((n) => (
                  <button key={n.title} className="dk-menu__item obfl-newsitem" role="menuitem" onClick={() => closeHelp()}>
                    <Icon name="sparkle" size={14} />
                    <span className="obfl-newsitem__text">
                      <b>{n.title}</b>
                      <span className="dk-faint">{n.body}</span>
                    </span>
                  </button>
                ))}
                <div className="dk-menu__sep" role="separator" />
                <button className="dk-menu__item" role="menuitem" onClick={() => closeHelp()}>
                  <Icon name="command" size={14} /> Keyboard shortcuts <span className="dk-menu__kbd">?</span>
                </button>
                <button
                  className="dk-menu__item"
                  role="menuitem"
                  onClick={() => {
                    closeHelp(false);
                    openChat();
                  }}
                >
                  <Icon name="message" size={14} /> Chat with support
                </button>
              </div>
            )}
          </div>
        }
      />

      <main className="obfl-main">
        <h2 className="obfl-h">Welcome to Relay, Mina</h2>
        <section className="dk-card obfl-firstrun" aria-labelledby="obfl-fr-h">
          {project ? (
            <>
              <div className="obfl-firstrun__done">
                <span className="obfl-check" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                <div>
                  <h3 id="obfl-fr-h">{project} is ready</h3>
                  <p className="dk-muted">Next, invite the people you work with so you can assign issues.</p>
                </div>
              </div>
              <div className="dk-row obfl-firstrun__row">
                <button className="dk-btn dk-btn--primary" onClick={() => toast.show("Invite link ready to share")}>
                  <Icon name="users" size={14} /> Invite teammates
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 id="obfl-fr-h">Start by creating a project</h3>
              <p className="dk-muted">A project holds your team's issues. You can rename it later.</p>
              <form
                className="dk-row obfl-firstrun__row"
                onSubmit={(e) => {
                  e.preventDefault();
                  create();
                }}
              >
                <label className="obfl-sr" htmlFor="obfl-proj">
                  Project name
                </label>
                <input
                  id="obfl-proj"
                  className="dk-input obfl-firstrun__input"
                  placeholder="Atlas launch"
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                />
                <button className="dk-btn dk-btn--primary" type="submit">
                  Create project
                </button>
              </form>
            </>
          )}
          <ol className="obfl-steps">
            <li className={project ? "is-done" : "is-current"}>
              <span className="obfl-steps__mark">{project ? <Icon name="check" size={11} /> : "1"}</span>Create a project
            </li>
            <li className={project ? "is-current" : ""}>
              <span className="obfl-steps__mark">2</span>Invite your team
            </li>
            <li>
              <span className="obfl-steps__mark">3</span>Add your first issue
            </li>
          </ol>
        </section>

        <div className="obfl-chatwrap" ref={chatWrap}>
          {chatOpen && (
            <section
              className="obfl-chat"
              role="dialog"
              aria-label="Chat with Relay support"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  closeChat();
                }
              }}
            >
              <header className="obfl-chat__head">
                <b>Relay support</b>
                <span className="dk-faint dk-small">Replies in about 2 hours</span>
                <button className="obfl-iconbtn obfl-chat__x" aria-label="Close chat" onClick={closeChat}>
                  <Icon name="x" size={14} />
                </button>
              </header>
              {chatSent ? (
                <p className="obfl-chat__sent" role="status">
                  <Icon name="check" size={14} /> Sent. We will reply here and by email.
                </p>
              ) : (
                <form
                  className="obfl-chat__form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (chatText.trim()) setChatSent(true);
                  }}
                >
                  <label className="obfl-sr" htmlFor="obfl-chat-in">
                    Your question
                  </label>
                  <textarea
                    id="obfl-chat-in"
                    ref={chatInput}
                    className="dk-input obfl-chat__ta"
                    rows={2}
                    placeholder="Ask a question"
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                  />
                  <button className="dk-btn dk-btn--primary" type="submit" disabled={!chatText.trim()}>
                    <Icon name="send" size={13} /> Send
                  </button>
                </form>
              )}
            </section>
          )}
          <button
            ref={chatBtn}
            className="obfl-launcher"
            aria-label="Chat with support"
            aria-expanded={chatOpen}
            onClick={() => (chatOpen ? closeChat() : openChat())}
          >
            <Icon name="message" size={17} />
          </button>
        </div>
      </main>

      {consent === "pending" && (
        <div className="obfl-consent" role="region" aria-label="Cookie choice">
          <p>
            Relay uses essential cookies to keep you signed in. May we also use analytics cookies to improve the product?
          </p>
          <div className="obfl-consent__btns">
            <button className="dk-btn" onClick={() => setConsent("rejected")}>
              Reject analytics
            </button>
            <button className="dk-btn" onClick={() => setConsent("allowed")}>
              Allow analytics
            </button>
          </div>
        </div>
      )}

      <footer className="obfl-queue" aria-live="polite">
        <Icon name="layers" size={13} />
        <span className="dk-truncate" title={queue}>
          {queue}
        </span>
      </footer>

      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Close everything that opens on the left, then create a project and open Help on the right.",
  height: 500,
};
