import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./visual-motion-timing.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";
import { VisControls, VisToggle } from "./vis-shared";

const SORTS = ["Priority", "Last updated", "Status", "Title"] as const;
type Sort = (typeof SORTS)[number];
const PRI = ["Urgent", "High", "Medium", "Low", "None"];
const STAT = ["In progress", "In review", "Todo", "Backlog", "Done"];
const sortBy = (s: Sort) => (a: Issue, b: Issue) =>
  s === "Priority"
    ? PRI.indexOf(a.priority) - PRI.indexOf(b.priority)
    : s === "Status"
      ? STAT.indexOf(a.status) - STAT.indexOf(b.status)
      : s === "Title"
        ? a.title.localeCompare(b.title)
        : b.updated.localeCompare(a.updated);
const LIST = ISSUES.slice(0, 6);

function IssueList({ sort }: { sort: Sort }) {
  return (
    <ul className="vmt-list">
      {[...LIST].sort(sortBy(sort)).map((i) => (
        <li key={i.key} className="vmt-row">
          <StatusDot status={i.status} />
          <span className="vmt-key">{i.key}</span>
          <span className="vmt-title">{i.title}</span>
          <Avatar id={i.assignee} size={18} />
        </li>
      ))}
    </ul>
  );
}

function Stats({ opens, spent, perOpen }: { opens: number; spent: number; perOpen: number }) {
  return (
    <div className="vmt-stats" aria-live="polite">
      <div>
        <b>{opens}</b> opens
      </div>
      <div>
        <b>{spent.toFixed(1)}s</b> spent watching the menu animate
      </div>
      <div className="vmt-stats__proj">
        At 200 opens a day: <b>{perOpen * 200 >= 60 ? `${((perOpen * 200) / 60).toFixed(1)} min` : `${Math.round(perOpen * 200)}s`}</b>
      </div>
    </div>
  );
}

/* ───────────── Bad: 600ms elastic from scale(0), non-interruptible ───────────── */
type Phase = "closed" | "opening" | "open" | "closing";
const BAD_MS = 600;

export function Bad() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [sort, setSort] = useState<Sort>("Priority");
  const [slow, setSlow] = useState(false);
  const [opens, setOpens] = useState(0);
  const [spent, setSpent] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const pending = useRef(false);
  const phaseRef = useRef<Phase>("closed");
  phaseRef.current = phase;
  const playT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(playT.current), []);

  const [animId, setAnimId] = useState(0);
  const start = (p: "opening" | "closing") => {
    setPhase(p);
    setAnimId((n) => n + 1); // remount so the keyframes restart
    setSpent((s) => s + BAD_MS / 1000);
    if (p === "opening") setOpens((n) => n + 1);
  };
  const toggle = () => {
    const ph = phaseRef.current;
    if (ph === "closed") start("opening");
    else if (ph === "open") start("closing");
    else {
      // Keyframe animation can't reverse mid-flight: queue the intent until it finishes.
      pending.current = !pending.current;
      setBlocked(true);
    }
  };
  const onEnd = () => {
    const next: Phase = phaseRef.current === "opening" ? "open" : "closed";
    setPhase(next);
    if (pending.current) {
      pending.current = false;
      start(next === "open" ? "closing" : "opening");
    }
  };
  useEffect(() => {
    if (phase !== "open") return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".vmt-bad-menu") && !t.closest(".vmt-trigger")) start("closing");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });
  const play = () => {
    toggle();
    window.clearTimeout(playT.current);
    playT.current = window.setTimeout(toggle, BAD_MS * (slow ? 4 : 1) + 500);
  };

  return (
    <div className="vmt-root" style={{ "--slow": slow ? 4 : 1 } as CSSProperties}>
      <div className="vmt-bar">
        <h2>Issues</h2>
        <div className="vmt-anchor">
          <button className="dk-btn vmt-trigger" onClick={toggle} aria-haspopup="menu" aria-expanded={phase === "open" || phase === "opening"}>
            <Icon name="sort" size={14} /> {sort} <Icon name="chevron-down" size={14} />
          </button>
          {phase !== "closed" && (
            <div key={animId} className={`dk-menu vmt-bad-menu is-${phase}`} role="menu" onAnimationEnd={onEnd}>
              {SORTS.map((s) => (
                <button
                  key={s}
                  role="menuitem"
                  className="dk-menu__item"
                  onClick={() => {
                    setSort(s);
                    toggle();
                  }}
                >
                  {s}
                  {s === sort && <Icon name="check" size={14} className="vmt-check" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <IssueList sort={sort} />
      <Stats opens={opens} spent={spent} perOpen={(BAD_MS * 2) / 1000} />
      {blocked && <Note tone="bad">Your click was held until the 600ms bounce finished. The menu can’t change its mind mid-flight.</Note>}
      <VisControls>
        <button className="vis-toggle" onClick={play}>
          <Icon name="arrow-right" size={13} /> Play
        </button>
        <VisToggle on={slow} onChange={setSlow}>
          Slow-mo ×4
        </VisToggle>
      </VisControls>
    </div>
  );
}

/* ───────────── Good: 160/120ms ease-out from the trigger, interruptible ───────────── */
const OPEN_MS = 160;
const CLOSE_MS = 120;

export function Good() {
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const [sort, setSort] = useState<Sort>("Priority");
  const [slow, setSlow] = useState(false);
  const [opens, setOpens] = useState(0);
  const [spent, setSpent] = useState(0);
  const [reversed, setReversed] = useState(false);
  const lastToggle = useRef(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openRef = useRef(false);
  openRef.current = open;
  const playT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(playT.current), []);

  const setMenu = (next: boolean, viaKeyboard = false) => {
    const now = performance.now();
    const running = (openRef.current ? OPEN_MS : CLOSE_MS) * (slow ? 4 : 1);
    if (!viaKeyboard && now - lastToggle.current < running) setReversed(true);
    lastToggle.current = now;
    setInstant(viaKeyboard);
    if (!viaKeyboard) setSpent((s) => s + (next ? OPEN_MS : CLOSE_MS) / 1000);
    if (next) setOpens((n) => n + 1);
    setOpen(next);
  };
  const close = (refocus: boolean) => {
    setMenu(false, refocus);
    if (refocus) triggerRef.current?.focus();
  };
  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      setMenu(true, true);
      requestAnimationFrame(() => itemRefs.current[Math.max(0, SORTS.indexOf(sort))]?.focus());
    }
  };
  const onMenuKey = (e: KeyboardEvent) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = (i + (e.key === "ArrowDown" ? 1 : -1) + SORTS.length) % SORTS.length;
      itemRefs.current[n]?.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      close(true);
    }
  };
  const play = () => {
    setMenu(true);
    window.clearTimeout(playT.current);
    playT.current = window.setTimeout(() => setMenu(false), OPEN_MS * (slow ? 4 : 1) + 500);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".vmt-good-menu") && !t.closest(".vmt-trigger")) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });

  return (
    <div className="vmt-root" style={{ "--slow": slow ? 4 : 1 } as CSSProperties}>
      <div className="vmt-bar">
        <h2>Issues</h2>
        <div className="vmt-anchor">
          <button
            ref={triggerRef}
            className="dk-btn vmt-trigger"
            onClick={(e) => {
              // Keyboard "clicks" are handled in onKeyDown (detail === 0).
              if (e.detail === 0) return;
              setMenu(!open);
            }}
            onKeyDown={onTriggerKey}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <Icon name="sort" size={14} /> {sort} <Icon name="chevron-down" size={14} />
          </button>
          <div
            className={`dk-menu vmt-good-menu${instant ? " is-instant" : ""}`}
            data-open={open}
            role="menu"
            aria-hidden={!open}
            onKeyDown={onMenuKey}
          >
            {SORTS.map((s, i) => (
              <button
                key={s}
                ref={(el) => void (itemRefs.current[i] = el)}
                role="menuitemradio"
                aria-checked={s === sort}
                tabIndex={open ? 0 : -1}
                className="dk-menu__item"
                onClick={(e) => {
                  setSort(s);
                  close(e.detail === 0);
                }}
              >
                {s}
                {s === sort && <Icon name="check" size={14} className="vmt-check" />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <IssueList sort={sort} />
      <Stats opens={opens} spent={spent} perOpen={(OPEN_MS + CLOSE_MS) / 1000} />
      {reversed && <Note tone="good">Reversed mid-flight from where it was. Transitions never make you wait.</Note>}
      <VisControls>
        <button className="vis-toggle" onClick={play}>
          <Icon name="arrow-right" size={13} /> Play
        </button>
        <VisToggle on={slow} onChange={setSlow}>
          Slow-mo ×4
        </VisToggle>
      </VisControls>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open and close Sort a few times fast, then turn on Slow-mo to see where each menu grows from. Try Enter on the Good trigger.",
  height: 440,
};
