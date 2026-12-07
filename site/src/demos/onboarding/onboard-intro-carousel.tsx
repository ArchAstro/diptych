import "./onboard-intro-carousel.css";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { Icon } from "../kit/Icon";
import { IOSNav, IOSTabBar, Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

type Tab = "issues" | "board" | "inbox" | "settings";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "issues", label: "Issues", icon: "list" },
  { id: "board", label: "Board", icon: "board" },
  { id: "inbox", label: "Inbox", icon: "inbox" },
  { id: "settings", label: "Settings", icon: "settings" },
];
const TITLE: Record<Tab, string> = { issues: "Issues", board: "Board", inbox: "Inbox", settings: "Settings" };

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/* ─────────────────────────── Bad ─────────────────────────── */

const SLIDES = [
  { title: "Plan smarter", body: "Organize work into projects, cycles and custom views that fit how your team plans.", icon: "calendar", hue: 263 },
  { title: "Collaborate in real time", body: "See who is viewing, comment inline and mention teammates anywhere.", icon: "users", hue: 200 },
  { title: "Stay in the loop", body: "Notifications, Inbox and daily digests keep everyone up to date.", icon: "bell", hue: 75 },
  { title: "Powerful reports", body: "Track velocity, burndown and cycle time with built-in insights.", icon: "layers", hue: 155 },
  { title: "Ready?", body: "Everything you need to ship faster is waiting for you.", icon: "sparkle", hue: 330 },
];

export function Bad() {
  const [idx, setIdx] = useState(0);
  const [dx, setDx] = useState(0);
  const [drag, setDrag] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [taps, setTaps] = useState(0);
  const [tab, setTab] = useState<Tab>("issues");
  const [note, setNote] = useState(false);
  const start = useRef<number | null>(null);
  const later = useLater();

  const go = (n: number) => {
    setTaps((t) => t + 1);
    if (n >= SLIDES.length) {
      setInApp(true);
      setNote(true);
      later(() => setNote(false), 5200);
      return;
    }
    setIdx(Math.max(0, n));
  };

  const down = (e: RPointerEvent<HTMLDivElement>) => {
    start.current = e.clientX;
    setDrag(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    setDx(e.clientX - start.current);
  };
  const up = () => {
    if (start.current === null) return;
    start.current = null;
    setDrag(false);
    if (dx < -50 && idx < SLIDES.length - 1) go(idx + 1);
    else if (dx > 50 && idx > 0) setIdx(idx - 1);
    setDx(0);
  };

  if (inApp) {
    return (
      <div className="obcar obcar--app">
        <IOSNav title={TITLE[tab]} large />
        <div className="obcar-empty">
          <span className="obcar-empty__icon"><Icon name={TABS.find((t) => t.id === tab)!.icon} size={28} /></span>
          <p className="obcar-empty__title">No {tab === "settings" ? "settings" : TITLE[tab].toLowerCase()} yet</p>
          <p className="obcar-empty__body">Nothing to show here.</p>
        </div>
        <IOSTabBar items={TABS} active={tab} onChange={(t) => setTab(t as Tab)} />
        {note && (
          <div className="obcar-noteslot">
            <Note tone="bad">{taps} taps through the tour, then an empty screen. Which of the five features comes first?</Note>
          </div>
        )}
      </div>
    );
  }

  const last = idx === SLIDES.length - 1;
  return (
    <div className="obcar obcar--tour">
      <div
        className={`obcar-track ${drag ? "is-drag" : ""}`}
        style={{ transform: `translateX(calc(${-idx * 100}% + ${dx}px))` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {SLIDES.map((s, i) => (
          <section key={s.title} className="obcar-slide" aria-hidden={i !== idx}>
            <div
              className="obcar-art"
              style={{ background: `linear-gradient(160deg, oklch(0.93 0.05 ${s.hue}), oklch(0.82 0.11 ${s.hue}))`, color: `oklch(0.42 0.14 ${s.hue})` }}
            >
              <span className="obcar-art__blob obcar-art__blob--a" />
              <span className="obcar-art__blob obcar-art__blob--b" />
              <Icon name={s.icon} size={56} stroke={1.4} />
            </div>
            <h2 className="obcar-slide__title">{s.title}</h2>
            <p className="obcar-slide__body">{s.body}</p>
          </section>
        ))}
      </div>
      <div className="obcar-foot">
        <div className="obcar-dots" aria-hidden>
          {SLIDES.map((s, i) => (
            <span key={s.title} className={i === idx ? "is-on" : ""} />
          ))}
        </div>
        <button className="obcar-next" onClick={() => go(idx + 1)}>
          {last ? "Get started" : "Next"}
        </button>
        <span className="obcar-skipslot">
          {last && (
            <button className="obcar-skip" onClick={() => go(SLIDES.length)}>
              Skip
            </button>
          )}
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Status = "Todo" | "In progress" | "Done";
interface Item {
  key: string;
  title: string;
  status: Status;
  starter?: boolean;
}
const COLS: Status[] = ["Todo", "In progress", "Done"];

function IssueRow({ it, onToggle }: { it: Item; onToggle: () => void }) {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  const done = it.status === "Done";
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    if (done || (e.target as HTMLElement).closest("button")) return;
    start.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    setDx(Math.max(0, Math.min(140, e.clientX - start.current)));
  };
  const up = () => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (dx > 72) onToggle();
    setDx(0);
  };
  return (
    <li className={`obcar-row ${done ? "is-done" : ""}`}>
      <div className="obcar-row__under" aria-hidden style={{ opacity: Math.min(1, dx / 72) }}>
        <Icon name="check" size={18} stroke={2.2} /> Done
      </div>
      <div
        className={`obcar-row__fg ${dragging ? "is-drag" : ""}`}
        style={{ transform: `translateX(${dx}px)` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <button
          className="obcar-check"
          role="checkbox"
          aria-checked={done}
          aria-label={`Mark ${it.key} done: ${it.title}`}
          onClick={onToggle}
        >
          <span className="obcar-check__ring">{done && <Icon name="check" size={13} stroke={2.4} />}</span>
        </button>
        <div className="obcar-row__text">
          <span className="obcar-row__title">{it.title}</span>
          <span className="obcar-row__key">{it.key}{it.starter ? " · Starter issue" : ""}</span>
        </div>
      </div>
    </li>
  );
}

export function Good() {
  const [tab, setTab] = useState<Tab>("issues");
  const [items, setItems] = useState<Item[]>([
    { key: "REL-1", title: "Welcome to Relay: swipe me to mark done", status: "Todo", starter: true },
  ]);
  const [draft, setDraft] = useState("");
  const [armed, setArmed] = useState(true);
  const [tipSeen, setTipSeen] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef(0);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const helpDone = useRef<HTMLButtonElement>(null);
  const gotIt = useRef<HTMLButtonElement>(null);
  const later = useLater();

  const starterDone = items.some((i) => i.starter && i.status === "Done");

  const toggle = (key: string) => {
    setArmed(false);
    setItems((xs) => xs.map((i) => (i.key === key ? { ...i, status: i.status === "Done" ? "Todo" : "Done" } : i)));
  };

  const add = () => {
    const t = draft.trim();
    if (!t) return;
    setItems((xs) => [...xs, { key: `REL-${xs.length + 1}`, title: t, status: "Todo" }]);
    setDraft("");
  };

  const openTab = (t: Tab) => {
    setTab(t);
    if (t === "board" && !tipSeen) {
      setTipOpen(true);
      setTipSeen(true);
    }
  };

  useEffect(() => {
    if (help) helpDone.current?.focus({ preventScroll: true });
  }, [help]);

  const closeHelp = () => {
    setHelp(false);
    helpBtn.current?.focus({ preventScroll: true });
  };

  const dismissTip = () => {
    setTipOpen(false);
    setNote("Tip dismissed for good. It stays findable in Settings › Help.");
    later(() => setNote(null), 3800);
  };

  const moveCard = (key: string, dir: 1 | -1) =>
    setItems((xs) =>
      xs.map((i) => {
        if (i.key !== key) return i;
        const n = COLS.indexOf(i.status) + dir;
        return n < 0 || n >= COLS.length ? i : { ...i, status: COLS[n] };
      }),
    );

  const cardDown = (e: RPointerEvent<HTMLButtonElement>, key: string) => {
    dragStart.current = e.clientY;
    setDragKey(key);
    setDragY(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const cardMove = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!dragKey) return;
    setDragY(e.clientY - dragStart.current);
  };
  const cardUp = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!dragKey) return;
    const el = e.currentTarget;
    el.style.visibility = "hidden";
    const below = document.elementFromPoint(e.clientX, e.clientY);
    el.style.visibility = "";
    const col = below?.closest<HTMLElement>("[data-obcar-col]")?.dataset.obcarCol as Status | undefined;
    if (col) setItems((xs) => xs.map((i) => (i.key === dragKey ? { ...i, status: col } : i)));
    setDragKey(null);
    setDragY(0);
  };
  const cardKey = (e: KeyboardEvent<HTMLButtonElement>, key: string) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveCard(key, 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveCard(key, -1);
    }
  };

  return (
    <div
      className="obcar obcar--app"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (help) closeHelp();
        else if (tipOpen) dismissTip();
      }}
    >
      <IOSNav title={TITLE[tab]} large />

      {tab === "issues" && (
        <div className="obcar-body">
          <ul className="obcar-list" aria-label="Issues">
            {items.map((it) => (
              <IssueRow key={it.key} it={it} onToggle={() => toggle(it.key)} />
            ))}
          </ul>
          <form
            className={`obcar-composer ${armed && !draft ? "is-armed" : ""}`}
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <Icon name="plus" size={18} className="obcar-composer__plus" />
            {armed && !draft && <span className="obcar-caret" aria-hidden />}
            <input
              className="obcar-composer__input"
              aria-label="New issue title"
              placeholder={items.length > 1 ? "Add an issue" : "Add your first issue"}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => setArmed(false)}
              enterKeyHint="done"
            />
            <button className="obcar-composer__add" type="submit" disabled={!draft.trim()}>
              Add
            </button>
          </form>
          {starterDone && (
            <div className="obcar-win" role="status">
              <span className="obcar-win__icon"><Icon name="check" size={16} stroke={2.4} /></span>
              <div>
                <p className="obcar-win__title">That's the whole loop</p>
                <p className="obcar-win__body">Add an issue, finish it. The Board and Inbox are built on the same two moves.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "board" && (
        <div className="obcar-body">
          {tipOpen && (
            <div className="obcar-tip" role="note" aria-label="Tip">
              <Icon name="drag" size={18} className="obcar-tip__icon" />
              <p>Drag a card to another status to change it. With a keyboard, use the arrow keys.</p>
              <button ref={gotIt} className="obcar-tip__btn" onClick={dismissTip}>
                Got it
              </button>
            </div>
          )}
          {COLS.map((c) => {
            const cards = items.filter((i) => i.status === c);
            return (
              <section key={c} className="obcar-col" data-obcar-col={c} aria-label={c}>
                <h3 className="obcar-col__head">
                  {c} <span>{cards.length}</span>
                </h3>
                {cards.length === 0 && <div className="obcar-col__drop">Drop here</div>}
                {cards.map((i) => (
                  <button
                    key={i.key}
                    className={`obcar-card ${dragKey === i.key ? "is-drag" : ""}`}
                    style={dragKey === i.key ? { transform: `translateY(${dragY}px) scale(1.03)` } : undefined}
                    aria-label={`${i.key} ${i.title}, ${c}. Arrow keys change status.`}
                    onPointerDown={(e) => cardDown(e, i.key)}
                    onPointerMove={cardMove}
                    onPointerUp={cardUp}
                    onPointerCancel={() => setDragKey(null)}
                    onKeyDown={(e) => cardKey(e, i.key)}
                  >
                    <span className="obcar-card__title">{i.title}</span>
                    <span className="obcar-card__key">{i.key}</span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      )}

      {tab === "inbox" && (
        <div className="obcar-body obcar-body--center">
          <span className="obcar-empty__icon"><Icon name="inbox" size={26} /></span>
          <p className="obcar-empty__title">Mentions and replies land here</p>
          <p className="obcar-empty__body">When a teammate comments on one of your issues, you will see it first in Inbox.</p>
        </div>
      )}

      {tab === "settings" && (
        <div className="obcar-body obcar-body--group">
          <div className="ios-list obcar-glist">
            <div className="ios-cell">
              <span className="obcar-me">MP</span>
              <span className="dk-grow">
                <span className="obcar-cell__title">{ME.name}</span>
                <span className="obcar-cell__sub">Halcyon Labs</span>
              </span>
            </div>
          </div>
          <div className="ios-list__header">Help</div>
          <div className="ios-list obcar-glist">
            <button ref={helpBtn} className="ios-cell obcar-cellbtn" onClick={() => {
                setNote(null);
                setHelp(true);
              }}
              aria-haspopup="dialog">
              <Icon name="info" size={18} className="obcar-cell__icon" />
              <span className="dk-grow">How Relay works</span>
              <Icon name="chevron-right" size={16} className="obcar-chev" />
            </button>
            <button className="ios-cell obcar-cellbtn">
              <Icon name="message" size={18} className="obcar-cell__icon" />
              <span className="dk-grow">Contact support</span>
              <Icon name="chevron-right" size={16} className="obcar-chev" />
            </button>
          </div>
        </div>
      )}

      <IOSTabBar items={TABS} active={tab} onChange={(t) => openTab(t as Tab)} />

      {help && (
        <div className="dk-sheet-wrap">
          <div className="dk-sheet-backdrop" onClick={closeHelp} />
          <div className="dk-sheet obcar-sheet" role="dialog" aria-modal="true" aria-labelledby="obcar-help-t">
            <div className="dk-sheet__grabber" />
            <div className="obcar-sheet__head">
              <h2 id="obcar-help-t">How Relay works</h2>
              <button ref={helpDone} className="obcar-sheet__done" onClick={closeHelp}>
                Done
              </button>
            </div>
            <ol className="obcar-steps">
              <li><b>Add an issue</b> for anything your team needs to do.</li>
              <li><b>Move it</b> across the Board as work progresses.</li>
              <li><b>Mark it done</b> with a swipe. Inbox tells you when teammates reply.</li>
            </ol>
          </div>
        </div>
      )}

      {note && (
        <div className="obcar-noteslot">
          <Note tone="good">{note}</Note>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Reach your first real task in each app: tap through the tour, then finish the starter issue and open Board.",
};
