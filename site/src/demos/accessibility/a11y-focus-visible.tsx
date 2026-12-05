import "./a11y-focus-visible.css";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Icon } from "../kit/Icon";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { Kbd, contrast, describe, nameOf } from "./_shared";

const FOCUSABLE = "a[href],button,input,textarea,select,[tabindex]:not([tabindex='-1'])";

function prevent(e: { preventDefault: () => void }) {
  e.preventDefault();
}

/** Relay settings screen: sidebar, sticky toolbar, a form and a list. */
function App({ scrollRef }: { scrollRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="fv-app">
      <nav className="fv-side" aria-label="Main">
        {[
          ["inbox", "Inbox"],
          ["user", "My issues"],
          ["folder", "Projects"],
          ["layers", "Views"],
        ].map(([icon, label]) => (
          <a key={label} href="#" className="dk-navitem fv-nav" onClick={prevent} aria-current={label === "My issues" ? "page" : undefined}>
            <Icon name={icon} size={15} />
            {label}
          </a>
        ))}
      </nav>
      <div className="fv-scroll" ref={scrollRef}>
        <div className="fv-toolbar">
          <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Search">
            <Icon name="search" size={16} />
          </button>
          <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Filter">
            <Icon name="filter" size={16} />
          </button>
          <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Display options">
            <Icon name="grid" size={16} />
          </button>
          <span className="dk-grow" />
          <button type="button" className="dk-btn dk-btn--primary">
            <Icon name="plus" size={14} /> New issue
          </button>
        </div>
        <div className="fv-content">
          <h3 className="fv-h">Notifications</h3>
          <label className="fv-check">
            <input type="checkbox" defaultChecked /> Email me when I’m mentioned
          </label>
          <label className="fv-check">
            <input type="checkbox" /> Weekly digest of Atlas launch
          </label>
          <label className="dk-field">
            <span className="dk-label">Digest address</span>
            <input className="dk-input" defaultValue="mina@halcyon.test" />
          </label>
          <div className="dk-row">
            <button type="button" className="dk-btn dk-btn--primary">Save</button>
            <button type="button" className="dk-btn">Cancel</button>
            <a href="#" className="fv-link" onClick={prevent}>
              Learn more
            </a>
          </div>
          <h3 className="fv-h" style={{ marginTop: 8 }}>
            Recently viewed
          </h3>
          <div className="fv-list">
            {ISSUES.slice(0, 6).map((i) => (
              <a key={i.key} href="#" className="fv-issue" onClick={prevent}>
                <span className="dk-mono dk-faint">{i.key}</span>
                <span className="dk-truncate">{i.title}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Bad: *:focus { outline: none } — a guessing game ────────────────────── */

type Phase = "idle" | "guess" | "reveal";
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [tabs, setTabs] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const target = useRef<HTMLElement | null>(null);
  const [result, setResult] = useState<{ actual: Box; guess: Box | null; actualName: string; guessName: string; hit: boolean } | null>(null);

  const boxOf = (el: Element): Box => {
    const s = stageRef.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || phase === "reveal") return;
    const n = tabs + 1;
    setTabs(n);
    if (n >= 5 && phase === "idle") window.setTimeout(() => setPhase("guess"), 0);
  };

  const onFocus = () => {
    const a = document.activeElement as HTMLElement | null;
    if (a && stageRef.current?.contains(a)) target.current = a;
  };

  const onPointerDownCapture = (e: PointerEvent) => {
    if (phase !== "guess") return;
    e.preventDefault();
    e.stopPropagation();
    const guessEl = (e.target as Element).closest(FOCUSABLE);
    const actual = target.current;
    if (!actual) return;
    setResult({
      actual: boxOf(actual),
      guess: guessEl && guessEl !== actual ? boxOf(guessEl) : null,
      actualName: nameOf(actual) || "that control",
      guessName: guessEl ? nameOf(guessEl) || "that" : "empty space",
      hit: guessEl === actual,
    });
    setPhase("reveal");
  };

  const reset = () => {
    setTabs(0);
    setPhase("idle");
    setResult(null);
    target.current = null;
    rootRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="fv-root fv-bad" tabIndex={-1} onKeyDown={onKeyDown} onFocus={onFocus}>
      <div
        ref={stageRef}
        className="fv-stage"
        onPointerDownCapture={onPointerDownCapture}
        onClickCapture={(e) => {
          if (phase !== "idle") {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <App />
        {phase === "guess" && <div className="fv-guess-veil" aria-hidden="true" />}
        {result && (
          <>
            {result.guess && (
              <div className="fv-box fv-box--guess" style={{ left: result.guess.x, top: result.guess.y, width: result.guess.w, height: result.guess.h }}>
                <span>Your guess</span>
              </div>
            )}
            <div className="fv-box fv-box--actual" style={{ left: result.actual.x, top: result.actual.y, width: result.actual.w, height: result.actual.h }}>
              <span>Focus was here</span>
            </div>
          </>
        )}
      </div>
      <div className="fv-strip" data-sr-mute>
        {phase === "idle" && (
          <>
            <span className="fv-strip__count" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} className={i < tabs ? "is-on" : ""} />
              ))}
            </span>
            <span className="dk-grow">
              Press <Kbd>Tab</Kbd> 5 times, keeping track of where focus is.
            </span>
          </>
        )}
        {phase === "guess" && (
          <span className="dk-grow fv-strip__ask">
            <strong>Where is focus now?</strong> Click the element you think is focused.
          </span>
        )}
        {phase === "reveal" && result && (
          <>
            <span className={`dk-grow ${result.hit ? "" : "fv-strip__miss"}`}>
              {result.hit ? (
                <>Correct, but only because you counted. Nothing on screen showed it.</>
              ) : (
                <>
                  You picked <strong>{result.guessName}</strong>. Focus was on <strong>{result.actualName}</strong>.
                </>
              )}
            </span>
            <button type="button" className="a11y-btn-dark" onClick={reset}>
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Good: :focus-visible ring, offset, radius-following, scroll-padding ──── */

const FOCUS = "#4655e6";

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [mouse, setMouse] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t === root || t.closest("[data-sr-mute]")) return;
      setFocused(describe(t));
      setMouse(!t.matches(":focus-visible"));
    };
    root.addEventListener("focusin", onIn);
    return () => root.removeEventListener("focusin", onIn);
  }, []);

  const vsPage = contrast(FOCUS, "#ffffff").toFixed(1);
  const vsSide = contrast(FOCUS, "#f6f7f9").toFixed(1);

  return (
    <div ref={rootRef} className="fv-root fv-good" tabIndex={-1}>
      <div className="fv-stage">
        <App />
      </div>
      <div className="fv-strip" data-sr-mute>
        <span className="fv-ring-chip" aria-hidden="true" />
        <span className="dk-grow dk-truncate">
          {focused ? (
            mouse ? (
              <>Clicked with a mouse: no ring needed.</>
            ) : (
              <>
                Focus: <strong>{focused}</strong>
              </>
            )
          ) : (
            <>
              Press <Kbd>Tab</Kbd> and <Kbd>⇧ Tab</Kbd>, then try clicking.
            </>
          )}
        </span>
        <span className="fv-ratio" title="Focus ring contrast against page and sidebar">
          {vsPage}:1 · {vsSide}:1 ✓
        </span>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press Tab five times and try to spot where focus is.",
  height: 440,
};
