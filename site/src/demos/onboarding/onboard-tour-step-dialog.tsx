import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import "./onboard-tour-step-dialog.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, ME } from "../kit/data";
import type { DemoModule } from "../registry";

/* ───────────── helpers (local to this demo) ───────────── */

function relRect(root: HTMLElement, el: Element) {
  const r = root.getBoundingClientRect();
  const s = r.width / root.offsetWidth || 1;
  const e = el.getBoundingClientRect();
  return { x: (e.left - r.left) / s, y: (e.top - r.top) / s, w: e.width / s, h: e.height / s };
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

function usePlace(
  rootRef: RefObject<HTMLDivElement | null>,
  holeRef: RefObject<HTMLDivElement | null>,
  cardRef: RefObject<HTMLDivElement | null>,
  target: string | null,
) {
  const place = useCallback(() => {
    const root = rootRef.current;
    const hole = holeRef.current;
    const card = cardRef.current;
    if (!root || !hole || !card || !target) return;
    const el = root.querySelector(`[data-obsd="${target}"]`);
    if (!el) return;
    const b = relRect(root, el);
    const pad = 4;
    hole.style.width = `${b.w + pad * 2}px`;
    hole.style.height = `${b.h + pad * 2}px`;
    hole.style.transform = `translate(${b.x - pad}px, ${b.y - pad}px)`;
    const cw = card.offsetWidth;
    const left = clamp(b.x + b.w / 2 - cw / 2, 10, root.offsetWidth - cw - 10);
    card.style.left = `${left}px`;
    card.style.top = `${b.y + b.h + pad + 10}px`;
    card.style.setProperty("--obsd-arrow", `${clamp(b.x + b.w / 2 - left, 16, cw - 16)}px`);
  }, [rootRef, holeRef, cardRef, target]);
  useLayoutEffect(() => {
    place();
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !target) return;
    const ro = new ResizeObserver(() => place());
    ro.observe(root);
    return () => ro.disconnect();
  }, [rootRef, target, place]);
}

function useTimeouts() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    ids.current.push(t);
    return t;
  }, []);
}

/** What a screen reader would say when focus lands on `el` (simplified for the demo). */
function spoken(el: HTMLElement): string {
  const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
  const tag = el.tagName.toLowerCase();
  const role = el.getAttribute("role") ?? (tag === "button" ? "button" : tag === "input" ? "edit text" : tag === "a" ? "link" : "");
  const parts = [name, role];
  const pressed = el.getAttribute("aria-pressed");
  if (pressed) parts.push(pressed === "true" ? "pressed" : "not pressed");
  const exp = el.getAttribute("aria-expanded");
  if (exp) parts.push(exp === "true" ? "expanded" : "collapsed");
  return parts.filter(Boolean).join(", ");
}

interface Line {
  id: number;
  text: string;
  kind: "speech" | "silence" | "step";
}

function useSpeech() {
  const [lines, setLines] = useState<Line[]>([]);
  const n = useRef(0);
  const say = useCallback((text: string, kind: Line["kind"] = "speech") => {
    n.current += 1;
    const id = n.current;
    setLines((l) => [...l.slice(-2), { id, text, kind }]);
  }, []);
  return { lines, say };
}

function SpeechStrip({ lines }: { lines: Line[] }) {
  return (
    <div className="obsd-sr" aria-hidden>
      <div className="obsd-sr__label">
        <Icon name="message" size={12} /> Screen reader output
      </div>
      <ol className="obsd-sr__lines">
        {lines.length === 0 && <li className="obsd-sr__line is-silence">Waiting for focus to move</li>}
        {lines.map((l, i) => (
          <li key={l.id} className={`obsd-sr__line is-${l.kind} ${i === lines.length - 1 ? "is-latest" : ""}`}>
            {l.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ───────────── shared page ───────────── */

type Ctl = "new" | "filter" | "display";

interface PageState {
  mine: boolean;
  compact: boolean;
  drafts: number;
}

function HelpMenu({
  btnRef,
  onTour,
  highlight,
}: {
  btnRef: RefObject<HTMLButtonElement | null>;
  onTour: () => void;
  highlight?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }));
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, btnRef]);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
      btnRef.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
  };
  return (
    <div className="obsd-helpwrap">
      <button
        ref={btnRef}
        className={`dk-btn dk-btn--ghost obsd-help ${highlight ? "is-hint" : ""}`}
        aria-label="Help"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="obsd-q" aria-hidden>
          ?
        </span>
      </button>
      {open && (
        <div ref={menuRef} className="dk-menu obsd-menu" role="menu" aria-label="Help" onKeyDown={onKey}>
          <button
            className="dk-menu__item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              btnRef.current?.focus({ preventScroll: true });
              onTour();
            }}
          >
            <Icon name="sparkle" size={14} /> Take the 3-step tour
          </button>
          <button className="dk-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="command" size={14} /> Keyboard shortcuts
          </button>
        </div>
      )}
    </div>
  );
}

function IssueList({ s }: { s: PageState }) {
  const rows = ISSUES.filter((i) => !s.mine || i.assignee === ME.id).slice(0, 7);
  return (
    <ul className={`obsd-list ${s.compact ? "is-compact" : ""}`} aria-label="Issues">
      {Array.from({ length: s.drafts }, (_, k) => (
        <li key={`d${k}`} className="obsd-row is-draft">
          <StatusDot status="Todo" />
          <span className="dk-mono dk-faint obsd-key">REL-{143 + k}</span>
          <span className="dk-grow dk-faint">Untitled issue</span>
          <span className="dk-badge">Draft</span>
        </li>
      ))}
      {rows.map((i) => (
        <li key={i.key} className="obsd-row">
          <StatusDot status={i.status} />
          <span className="dk-mono dk-faint obsd-key">{i.key}</span>
          <a href={`#${i.key}`} className="dk-truncate dk-grow obsd-link" onClick={(e) => e.preventDefault()}>
            {i.title}
          </a>
          <Avatar id={i.assignee} size={20} />
        </li>
      ))}
    </ul>
  );
}

const STEPS: { target: Ctl; name: string; body: string }[] = [
  { target: "new", name: "Create issues", body: "New issue opens a blank issue in this list. You can press it now." },
  { target: "filter", name: "Filter issues", body: "Filter narrows the list. Try it: it shows only issues assigned to you." },
  { target: "display", name: "Change the view", body: "Display switches between comfortable and compact rows." },
];

/* ─────────────────────────── Bad ─────────────────────────── */

const ADVANCE_MS = 5000;

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState<PageState>({ mine: false, compact: false, drafts: 0 });
  const [step, setStep] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const { lines, say } = useSpeech();
  const later = useTimeouts();
  const noteT = useRef<number | undefined>(undefined);
  const flash = (m: string, ms = 3800) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = later(() => setNote(null), ms);
  };

  usePlace(rootRef, holeRef, cardRef, step == null ? null : STEPS[step].target);

  // Each step advances by itself after five seconds.
  useEffect(() => {
    if (step == null) return;
    say("(nothing announced)", "silence");
    const t = window.setTimeout(() => {
      if (step === STEPS.length - 1) {
        setStep(null);
        setNote("The tour ran out on its own. Its buttons were never reachable by keyboard.");
      } else setStep(step + 1);
    }, ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [step, say]);

  const onFocus = (e: FocusEvent<HTMLDivElement>) => say(spoken(e.target as HTMLElement));

  return (
    <div
      className="obsd"
      ref={rootRef}
      onFocus={onFocus}
      onKeyDown={(e) => {
        if (step == null) return;
        if (e.key === "Escape") flash("Escape did nothing. The tour keeps running.");
        if (e.key === "Tab") flash("Tab moved through the dimmed page. Focus never enters the tour bubble.");
      }}
    >
      <header className="obsd-head">
        <h3 className="obsd-title">Issues</h3>
        <span className="dk-grow" />
        <div className="obsd-tools">
          <button className="dk-btn dk-btn--primary" data-obsd="new" onClick={() => setPage((p) => ({ ...p, drafts: p.drafts + 1 }))}>
            <Icon name="plus" size={14} /> New issue
          </button>
          <button className="dk-btn" data-obsd="filter" aria-pressed={page.mine} onClick={() => setPage((p) => ({ ...p, mine: !p.mine }))}>
            <Icon name="filter" size={14} /> Filter
          </button>
          <button className="dk-btn" data-obsd="display" aria-pressed={page.compact} onClick={() => setPage((p) => ({ ...p, compact: !p.compact }))}>
            <Icon name="list" size={14} /> Display
          </button>
        </div>
        <HelpMenu btnRef={helpRef} onTour={() => setStep(0)} />
      </header>
      <div className="obsd-body">
        <IssueList s={page} />
      </div>
      <SpeechStrip lines={lines} />

      {step != null && (
        <>
          <div className="obsd-block" onClick={() => flash("The page is dimmed and blocked while the tour runs.")} />
          <div ref={holeRef} className="obsd-hole obsd-hole--bad" aria-hidden />
          <div ref={cardRef} className="obsd-tip" role="tooltip">
            <div className="obsd-tip__top">
              <b>{STEPS[step].name}</b>
              <span className="obsd-tip__x" onClick={() => setStep(null)}>
                <Icon name="x" size={12} />
              </span>
            </div>
            <p className="obsd-tip__b">{STEPS[step].body}</p>
            <div className="obsd-tip__foot">
              <span className="obsd-bdots">
                {STEPS.map((_, i) => (
                  <span key={i} className={i === step ? "is-on" : ""} />
                ))}
              </span>
              <span className="dk-grow" />
              {step > 0 && (
                <span className="obsd-tip__btn" onClick={() => setStep(step - 1)}>
                  Back
                </span>
              )}
              <span className="obsd-tip__btn obsd-tip__btn--pri" onClick={() => (step === STEPS.length - 1 ? setStep(null) : setStep(step + 1))}>
                Next
              </span>
            </div>
            <div className="obsd-tip__timer" key={step} aria-hidden />
          </div>
        </>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState<PageState>({ mine: false, compact: false, drafts: 0 });
  const [step, setStep] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const { lines, say } = useSpeech();
  const later = useTimeouts();
  const noteT = useRef<number | undefined>(undefined);
  const lastDialog = useRef<Element | null>(null);

  usePlace(rootRef, holeRef, cardRef, step == null ? null : STEPS[step].target);

  const label = (i: number) => `${STEPS[i].name}, step ${i + 1} of ${STEPS.length}`;

  // Each step: announce the dialog by name and count, then put focus on the highlighted control.
  useEffect(() => {
    if (step == null) return;
    const text = label(step);
    setLive(text);
    say(`${text}, dialog`, "step");
    lastDialog.current = cardRef.current;
    const raf = requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>(`[data-obsd="${STEPS[step].target}"]`)?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const end = (how: "escape" | "close" | "done") => {
    setStep(null);
    setLive("Tour ended");
    helpRef.current?.focus({ preventScroll: true });
    setNote(
      how === "escape"
        ? "Escape ended the tour. Focus is back on Help, where it started."
        : how === "done"
          ? "Tour finished at your pace. Focus is back on Help."
          : "Tour closed. Focus is back on Help.",
    );
    window.clearTimeout(noteT.current);
    noteT.current = later(() => setNote(null), 3800);
  };

  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    const dlg = el.closest("[role=dialog]");
    // Entering a dialog from outside announces its name first.
    if (dlg && dlg !== lastDialog.current && step != null) say(`${label(step)}, dialog`, "step");
    lastDialog.current = dlg;
    say(spoken(el));
  };

  const ctl = (id: Ctl, node: ReactNode) => (
    <>
      {node}
      {step != null && STEPS[step].target === id && (
        <div
          ref={cardRef}
          className="obsd-card"
          role="dialog"
          aria-modal="false"
          aria-labelledby="obsd-card-h"
          aria-describedby="obsd-card-b"
        >
          <div className="obsd-card__top">
            <h4 id="obsd-card-h" className="obsd-card__h" key={step}>
              {STEPS[step].name}
              <span className="obsd-card__count">
                , step {step + 1} of {STEPS.length}
              </span>
            </h4>
            <button className="obsd-card__x" aria-label="Close tour" onClick={() => end("close")}>
              <Icon name="x" size={14} />
            </button>
          </div>
          <p id="obsd-card-b" className="obsd-card__b">
            {STEPS[step].body}
          </p>
          <div className="obsd-card__foot">
            <span className="obsd-card__kbd dk-faint">Esc to end</span>
            <span className="dk-grow" />
            <button className="dk-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
              Back
            </button>
            <button className="dk-btn dk-btn--primary" onClick={() => (step === STEPS.length - 1 ? end("done") : setStep(step + 1))}>
              {step === STEPS.length - 1 ? "Finish" : "Next"}
            </button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div
      className="obsd"
      ref={rootRef}
      onFocus={onFocus}
      onKeyDown={(e) => {
        if (e.key === "Escape" && step != null) {
          e.preventDefault();
          e.stopPropagation();
          end("escape");
        }
      }}
    >
      <header className="obsd-head">
        <h3 className="obsd-title">Issues</h3>
        <span className="dk-grow" />
        <div className="obsd-tools">
          {ctl(
            "new",
            <button className="dk-btn dk-btn--primary" data-obsd="new" onClick={() => setPage((p) => ({ ...p, drafts: p.drafts + 1 }))}>
              <Icon name="plus" size={14} /> New issue
            </button>,
          )}
          {ctl(
            "filter",
            <button className="dk-btn" data-obsd="filter" aria-pressed={page.mine} onClick={() => setPage((p) => ({ ...p, mine: !p.mine }))}>
              <Icon name="filter" size={14} /> Filter
            </button>,
          )}
          {ctl(
            "display",
            <button className="dk-btn" data-obsd="display" aria-pressed={page.compact} onClick={() => setPage((p) => ({ ...p, compact: !p.compact }))}>
              <Icon name="list" size={14} /> Display
            </button>,
          )}
        </div>
        <HelpMenu btnRef={helpRef} onTour={() => setStep(0)} />
      </header>
      <div className="obsd-body">
        <IssueList s={page} />
      </div>
      <SpeechStrip lines={lines} />
      <div className="obsd-vh" aria-live="polite">
        {live}
      </div>

      {step != null && <div ref={holeRef} className="obsd-hole obsd-hole--good" aria-hidden />}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open ? and take the tour, then use only the keyboard: Tab, Enter and Escape.",
  height: 480,
};
