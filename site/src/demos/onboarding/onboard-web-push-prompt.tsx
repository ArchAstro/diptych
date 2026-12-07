import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./onboard-web-push-prompt.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

type Perm = "default" | "granted" | "denied";

const ISSUE = ISSUES[0]; // REL-142

/* The browser's own permission bubble, drawn as a mock under the address bar. */
function BrowserPrompt({
  onAllow,
  onBlock,
  onClose,
  focusAllow,
}: {
  onAllow: () => void;
  onBlock: () => void;
  onClose: () => void;
  focusAllow?: boolean;
}) {
  const allowRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focusAllow) allowRef.current?.focus();
  }, [focusAllow]);
  return (
    <div className="obwp-bubble" role="dialog" aria-label="relay.app wants to show notifications">
      <div className="obwp-bubble__head">
        <span>relay.app wants to</span>
        <button className="obwp-bubble__x" aria-label="Close" onClick={onClose}>
          <Icon name="x" size={14} />
        </button>
      </div>
      <div className="obwp-bubble__row">
        <Icon name="bell" size={16} />
        <span>Show notifications</span>
      </div>
      <div className="obwp-bubble__actions">
        <button className="obwp-bbtn" onClick={onBlock}>
          Block
        </button>
        <button ref={allowRef} className="obwp-bbtn obwp-bbtn--allow" onClick={onAllow}>
          Allow
        </button>
      </div>
    </div>
  );
}

function IssueList({ loading }: { loading: boolean }) {
  return (
    <ul className="obwp-list" aria-busy={loading}>
      {ISSUES.slice(0, 8).map((i, n) =>
        loading ? (
          <li key={i.key} className="obwp-row">
            <span className="obwp-skel" style={{ width: 12 }} />
            <span className="obwp-skel" style={{ width: 52 }} />
            <span className="obwp-skel" style={{ width: `${46 - (n % 3) * 8}%` }} />
          </li>
        ) : (
          <li key={i.key} className="obwp-row">
            <StatusDot status={i.status} />
            <span className="dk-mono dk-faint obwp-key">{i.key}</span>
            <span className="dk-truncate dk-grow">{i.title}</span>
            <Avatar id={i.assignee} size={20} />
          </li>
        ),
      )}
    </ul>
  );
}

export function Bad() {
  const [perm, setPerm] = useState<Perm>("default");
  const [prompt, setPrompt] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tip, setTip] = useState<string | null>(null);
  const [note, setNote] = useState(false);
  const tipT = useRef<number | undefined>(undefined);

  useEffect(() => {
    const a = window.setTimeout(() => setPrompt(true), 250);
    const b = window.setTimeout(() => setLoading(false), 600);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      window.clearTimeout(tipT.current);
    };
  }, []);

  const bell = () => {
    if (perm === "default") {
      setPrompt(true);
      return;
    }
    setTip(perm === "denied" ? "Notifications are blocked in your browser settings" : "Notifications are on");
    if (perm === "denied") setNote(true);
    window.clearTimeout(tipT.current);
    tipT.current = window.setTimeout(() => setTip(null), 3200);
  };

  return (
    <div className="obwp">
      <header className="dk-shell__header">
        <h3 className="obwp-h">Issues</h3>
        <span className="dk-badge">All</span>
        <span className="dk-badge">Active</span>
        <span className="dk-grow" />
        <div className="obwp-bellwrap">
          <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Notifications" onClick={bell}>
            <Icon name="bell" size={16} />
          </button>
          {tip && (
            <div className="obwp-tip" role="tooltip">
              {tip}
            </div>
          )}
        </div>
        <Avatar p={ME} size={24} />
      </header>
      <div className="obwp-body">
        <IssueList loading={loading} />
      </div>
      {prompt && (
        <BrowserPrompt
          onAllow={() => {
            setPerm("granted");
            setPrompt(false);
          }}
          onBlock={() => {
            setPerm("denied");
            setPrompt(false);
          }}
          onClose={() => setPrompt(false)}
        />
      )}
      {note && <Note tone="bad">Blocked on first sight. Relay cannot ask again, and the tooltip gives no way back.</Note>}
    </div>
  );
}

type CardMode = "ask" | "waiting" | "blocked";

export function Good() {
  const [perm, setPerm] = useState<Perm>("default");
  const [watching, setWatching] = useState(false);
  const [email, setEmail] = useState(true);
  const [browserOn, setBrowserOn] = useState(false);
  const [card, setCard] = useState<CardMode | null>(null);
  const [menu, setMenu] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const toast = useToast();
  const watchRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const noteT = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(noteT.current), []);
  useEffect(() => {
    if (card === "ask" || card === "blocked") cardRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [card]);
  useEffect(() => {
    if (menu) menuRef.current?.querySelector<HTMLButtonElement>("[role^=menuitem]")?.focus();
  }, [menu]);

  const flash = (n: ReactNode) => {
    setNote(n);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 4000);
  };

  const openBrowserAsk = () => setCard(perm === "denied" ? "blocked" : "ask");

  const closeCard = (focusWatch = true) => {
    setCard(null);
    if (focusWatch) watchRef.current?.focus();
  };

  const onWatch = () => {
    if (!watching) {
      setWatching(true);
      setEmail(true);
      if (perm === "granted") {
        setBrowserOn(true);
        toast.show("Watching REL-142 by email and in this browser");
      } else openBrowserAsk();
      return;
    }
    setMenu((m) => !m);
  };

  const notNow = () => {
    setBrowserOn(false);
    closeCard();
    toast.show("Watching REL-142 by email");
  };

  const allow = () => {
    setPerm("granted");
    setBrowserOn(true);
    closeCard();
    toast.show("Browser notifications on for REL-142");
    flash("The browser asked only after Mina said yes to Relay's own question.");
  };

  const block = () => {
    setPerm("denied");
    setBrowserOn(false);
    setCard("blocked");
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    if (menu) {
      setMenu(false);
      watchRef.current?.focus();
    } else if (card === "waiting") {
      setCard("ask");
    } else if (card === "ask") {
      notNow();
    } else if (card === "blocked") {
      closeCard();
    } else return;
    e.stopPropagation();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role^=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  const browserLabel = perm === "denied" ? "blocked" : browserOn ? "on" : "off";

  return (
    <div className="obwp obwp--good" onKeyDown={onKey}>
      <header className="dk-shell__header">
        <span className="dk-faint obwp-crumb">Billing v2</span>
        <Icon name="chevron-right" size={14} className="dk-faint" />
        <span className="dk-mono obwp-crumb">REL-142</span>
        <span className="dk-grow" />
        <div className="obwp-watchwrap">
          <button
            ref={watchRef}
            className={`dk-btn obwp-watch ${watching ? "is-on" : ""}`}
            aria-haspopup={watching ? "menu" : undefined}
            aria-expanded={watching ? menu : undefined}
            onClick={onWatch}
          >
            <Icon name="eye" size={15} />
            <span className="obwp-watch__label">
              <span aria-hidden={watching}>Watch</span>
              <span aria-hidden={!watching}>Watching</span>
            </span>
            {watching && <Icon name="chevron-down" size={14} />}
          </button>
          {menu && (
            <div ref={menuRef} className="dk-menu obwp-menu" role="menu" aria-label="Watch settings" onKeyDown={onMenuKey}>
              <button
                className="dk-menu__item"
                role="menuitemcheckbox"
                aria-checked={email}
                onClick={() => setEmail((v) => !v)}
              >
                <span className="obwp-check">{email && <Icon name="check" size={14} />}</span>
                Email
              </button>
              <button
                className="dk-menu__item"
                role="menuitem"
                onClick={() => {
                  setMenu(false);
                  if (browserOn) {
                    setBrowserOn(false);
                    toast.show("Browser notifications off for REL-142");
                    watchRef.current?.focus();
                  } else openBrowserAsk();
                }}
              >
                <span className="obwp-check" />
                <span className="dk-grow">Browser notifications: {browserLabel}</span>
                <span className={`obwp-pill obwp-pill--${browserLabel}`} aria-hidden="true" />
              </button>
              <div className="dk-menu__sep" role="separator" />
              <button
                className="dk-menu__item"
                role="menuitem"
                onClick={() => {
                  setMenu(false);
                  setWatching(false);
                  setBrowserOn(false);
                  toast.show("Stopped watching REL-142");
                  watchRef.current?.focus();
                }}
              >
                <span className="obwp-check" />
                Stop watching
              </button>
            </div>
          )}
          {card && (
            <div
              ref={cardRef}
              className="obwp-card"
              role="dialog"
              aria-labelledby="obwp-card-t"
              aria-describedby="obwp-card-d"
            >
              {card === "blocked" ? (
                <>
                  <div className="obwp-card__head">
                    <span className="obwp-card__icon obwp-card__icon--warn">
                      <Icon name="alert" size={16} />
                    </span>
                    <b id="obwp-card-t">Notifications are blocked for relay.app in this browser</b>
                  </div>
                  <div id="obwp-card-d" className="obwp-card__body">
                    <p className="dk-muted">You are still watching REL-142 by email. To get browser notifications too:</p>
                    <ol className="obwp-steps">
                      <li>
                        <span className="obwp-stepn">1</span>
                        <span>
                          Click the <Icon name="lock" size={12} /> icon at the left of the address bar.
                        </span>
                      </li>
                      <li>
                        <span className="obwp-stepn">2</span>
                        <span>Set Notifications to Allow, then reload this page.</span>
                      </li>
                    </ol>
                  </div>
                  <div className="obwp-card__actions">
                    <button className="dk-btn" onClick={() => closeCard()}>
                      Got it
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="obwp-card__head">
                    <span className="obwp-card__icon">
                      <Icon name="bell" size={16} />
                    </span>
                    <b id="obwp-card-t">Notify me in this browser when <span className="obwp-nw">REL-142</span> changes</b>
                  </div>
                  <p id="obwp-card-d" className="obwp-card__body dk-muted">
                    <span className={card === "waiting" ? "obwp-hide" : ""}>
                      You are watching by email. A browser notification arrives even when Relay is in a background tab.
                    </span>
                    <span className={card === "waiting" ? "" : "obwp-hide"} role="status">
                      {card === "waiting" ? "Choose Allow in the browser prompt at the top left." : ""}
                    </span>
                  </p>
                  <div className="obwp-card__actions">
                    <button className="dk-btn" onClick={notNow} disabled={card === "waiting"}>
                      Not now
                    </button>
                    <button className="dk-btn dk-btn--primary" onClick={() => setCard("waiting")} disabled={card === "waiting"}>
                      Turn on
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Inbox">
          <Icon name="inbox" size={16} />
        </button>
      </header>
      <div className="obwp-body obwp-detail">
        <h2 className="obwp-title">{ISSUE.title}</h2>
        <div className="obwp-props">
          <span className="obwp-prop">
            <StatusDot status={ISSUE.status} /> {ISSUE.status}
          </span>
          <span className="dk-badge dk-badge--danger">{ISSUE.priority}</span>
          <span className="obwp-prop">
            <Avatar id={ISSUE.assignee} size={18} /> {person(ISSUE.assignee).name}
          </span>
        </div>
        <p className="obwp-desc">
          Customers billed in EUR see a dollar sign on the invoice PDF. The total is right; only the symbol is wrong. Seen on
          invoices created after the 2 December release.
        </p>
        <h4 className="obwp-sec">Activity</h4>
        <ul className="obwp-activity">
          <li>
            <Avatar id="tomas" size={20} />
            <span>
              <b>Tomás Reyes</b> moved this to In progress
            </span>
          </li>
          <li>
            <Avatar id="ada" size={20} />
            <span>
              <b>Ada Okafor</b> set priority to Urgent
            </span>
          </li>
        </ul>
      </div>
      <label className="obwp-sim">
        <input
          type="checkbox"
          checked={perm === "denied"}
          onChange={(e) => {
            const blocked = e.target.checked;
            setPerm(blocked ? "denied" : "default");
            setBrowserOn(false);
            if (card) setCard(blocked ? "blocked" : "ask");
          }}
        />
        <span>Simulate: this browser has already blocked relay.app</span>
      </label>
      {card === "waiting" && <BrowserPrompt onAllow={allow} onBlock={block} onClose={() => setCard("ask")} focusAllow />}
      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "browser",
  hint: "Click Block in the browser prompt, then the bell. Then click Watch on REL-142 and choose.",
  height: 460,
};
