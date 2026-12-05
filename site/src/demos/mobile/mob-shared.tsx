// Shared helpers for the mobile demos (not a demo itself: exports no Bad/Good).
// - SafariScreen: a mobile-Safari page drawn inside the `iphone` frame, with a bottom
//   toolbar we can expand / collapse / hide (the phone-web frame's toolbar is fixed).
// - SimKeyboard + AccessoryBar: an iOS-style on-screen keyboard that types into the
//   focused field without stealing focus.
// - useFinger: simulates fingertip imprecision on a desktop mouse click.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import "./mob-shared.css";

/* ── Geometry of the iphone frame content box (278 × 598) ─────────────── */
export const SCREEN_H = 598;
export const TOP = 47; // status bar / Dynamic Island
export const LVH = SCREEN_H - TOP; // 551: "100vh" (toolbars retracted)
export const TB_EXPANDED = 78; // Safari bottom bar (URL pill + home indicator)
export const TB_COLLAPSED = 46; // minimized URL label
export const KB_H = 245; // keyboard incl. QuickType row + globe/mic row
export const ACC_H = 38; // form accessory bar (˄ ˅ Done)

export type ToolbarState = "expanded" | "collapsed" | "hidden";

export function toolbarHeight(s: ToolbarState) {
  return s === "expanded" ? TB_EXPANDED : s === "collapsed" ? TB_COLLAPSED : 0;
}

/** Mobile Safari page inside the iphone frame. Children are laid out in the page box
 * (top: 47px → bottom of screen = the *layout* viewport). The toolbar overlays it. */
export function SafariScreen({
  toolbar,
  onToolbarTap,
  children,
  className,
}: {
  toolbar: ToolbarState;
  onToolbarTap?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mob-safari ${className ?? ""}`}>
      <div className="mob-safari__statusbg" aria-hidden />
      <div className="mob-safari__page">{children}</div>
      <div className="mob-safari__bar" data-state={toolbar} onClick={onToolbarTap} aria-hidden>
        <div className="mob-safari__pill">
          <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden>
            <path d="M2 5V3.5a3 3 0 0 1 6 0V5M1 5h8v6.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          relay.app
        </div>
        <div className="mob-safari__mini">relay.app</div>
      </div>
    </div>
  );
}

/* ── Simulated keyboard ──────────────────────────────────────────────── */
export type KbKind = "qwerty" | "email" | "numeric" | "tel" | "decimal";

const ROWS_ABC = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const ROWS_123 = ["1234567890", "-/:;()$&@\"", ".,?!'"];
const PAD_SUB: Record<string, string> = {
  "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ",
};

export function SimKeyboard({
  kind,
  enterLabel = "return",
  onKey,
  onBackspace,
  onEnter,
  suggestion,
  shiftInitially = false,
}: {
  kind: KbKind;
  enterLabel?: string;
  onKey: (k: string) => void;
  onBackspace: () => void;
  onEnter?: () => void;
  /** Content for the QuickType bar (e.g. an SMS code chip). */
  suggestion?: ReactNode;
  /** Start with Shift on (iOS auto-capitalization of the first letter). */
  shiftInitially?: boolean;
}) {
  const [shift, setShift] = useState(shiftInitially);
  const [sym, setSym] = useState(false);
  useEffect(() => setShift(shiftInitially), [shiftInitially]);
  useEffect(() => setSym(false), [kind]);

  const press = (k: string) => {
    onKey(shift && !sym ? k.toUpperCase() : k);
    if (shift) setShift(false);
  };

  const keyProps = (label: string, onPress: () => void, cls = "") => ({
    className: `mob-kb__key ${cls}`,
    onClick: onPress,
    "aria-label": label,
    tabIndex: -1,
  });

  let body: ReactNode;
  if (kind === "numeric" || kind === "tel" || kind === "decimal") {
    const left = kind === "tel" ? "+*#" : kind === "decimal" ? "." : "";
    body = (
      <div className="mob-kb__pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" {...keyProps(d, () => onKey(d), "mob-kb__padkey")}>
            <span className="mob-kb__padnum">{d}</span>
            <span className="mob-kb__padsub">{PAD_SUB[d] ?? ""}</span>
          </button>
        ))}
        {left ? (
          <button type="button" {...keyProps(left, () => onKey(left === "+*#" ? "+" : left), "mob-kb__padkey mob-kb__padkey--fn")}>
            <span className="mob-kb__padnum">{left}</span>
          </button>
        ) : (
          <span />
        )}
        <button type="button" {...keyProps("0", () => onKey("0"), "mob-kb__padkey")}>
          <span className="mob-kb__padnum">0</span>
          {kind === "tel" && <span className="mob-kb__padsub">+</span>}
        </button>
        <button type="button" {...keyProps("Delete", onBackspace, "mob-kb__padkey mob-kb__padkey--fn")}>
          <BackspaceGlyph />
        </button>
      </div>
    );
  } else {
    const rows = sym ? ROWS_123 : ROWS_ABC;
    body = (
      <div className="mob-kb__rows">
        <div className="mob-kb__row">
          {rows[0].split("").map((c) => (
            <button key={c} type="button" {...keyProps(c, () => press(c))}>
              {shift && !sym ? c.toUpperCase() : c}
            </button>
          ))}
        </div>
        <div className={`mob-kb__row ${sym ? "" : "mob-kb__row--inset"}`}>
          {rows[1].split("").map((c) => (
            <button key={c} type="button" {...keyProps(c, () => press(c))}>
              {shift && !sym ? c.toUpperCase() : c}
            </button>
          ))}
        </div>
        <div className="mob-kb__row">
          <button
            type="button"
            {...keyProps(sym ? "More symbols" : "Shift", () => !sym && setShift((s) => !s), `mob-kb__key--fn mob-kb__key--wide ${shift && !sym ? "is-on" : ""}`)}
          >
            {sym ? "#+=" : "⇧"}
          </button>
          <span className="mob-kb__gap" />
          {rows[2].split("").map((c) => (
            <button key={c} type="button" {...keyProps(c, () => press(c))}>
              {shift && !sym ? c.toUpperCase() : c}
            </button>
          ))}
          <span className="mob-kb__gap" />
          <button type="button" {...keyProps("Delete", onBackspace, "mob-kb__key--fn mob-kb__key--wide")}>
            <BackspaceGlyph />
          </button>
        </div>
        <div className="mob-kb__row">
          <button type="button" {...keyProps(sym ? "Letters" : "Numbers", () => setSym((s) => !s), "mob-kb__key--fn mob-kb__key--wide mob-kb__key--small")}>
            {sym ? "ABC" : "123"}
          </button>
          <button type="button" {...keyProps("Space", () => onKey(" "), "mob-kb__key--space mob-kb__key--small")}>
            space
          </button>
          {kind === "email" && (
            <>
              <button type="button" {...keyProps("@", () => onKey("@"), "mob-kb__key--small")}>@</button>
              <button type="button" {...keyProps(".", () => onKey("."), "mob-kb__key--small")}>.</button>
            </>
          )}
          <button
            type="button"
            {...keyProps(enterLabel, () => onEnter?.(), `mob-kb__key--wide mob-kb__key--small ${enterLabel === "return" ? "mob-kb__key--fn" : "mob-kb__key--go"}`)}
          >
            {enterLabel}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mob-kb"
      role="group"
      aria-label="On-screen keyboard (simulated)"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="mob-kb__quick">{suggestion ?? <QuickTypeWords />}</div>
      {body}
      <div className="mob-kb__foot" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="10" cy="10" r="7.5" />
          <path d="M2.5 10h15M10 2.5c2.2 2.2 3 4.6 3 7.5s-.8 5.3-3 7.5c-2.2-2.2-3-4.6-3-7.5s.8-5.3 3-7.5Z" />
        </svg>
        <svg width="14" height="18" viewBox="0 0 14 20" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="4" y="1.5" width="6" height="11" rx="3" />
          <path d="M1.5 10a5.5 5.5 0 0 0 11 0M7 15.5v3" />
        </svg>
      </div>
    </div>
  );
}

function QuickTypeWords() {
  return (
    <div className="mob-kb__words" aria-hidden>
      <span>“the”</span>
      <span>I</span>
      <span>it’s</span>
    </div>
  );
}

function BackspaceGlyph() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
      <path d="M7 1.5h12.5v13H7L1.5 8Z" />
      <path d="m10 5.5 5 5M15 5.5l-5 5" />
    </svg>
  );
}

/** iOS form accessory bar shown above the keyboard (˄ ˅ … Done). */
export function AccessoryBar({ onPrev, onNext, onDone }: { onPrev?: () => void; onNext?: () => void; onDone: () => void }) {
  return (
    <div className="mob-acc" onMouseDown={(e) => e.preventDefault()}>
      <button type="button" tabIndex={-1} className="mob-acc__nav" disabled={!onPrev} onClick={onPrev} aria-label="Previous field">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m5 12 5-5 5 5" /></svg>
      </button>
      <button type="button" tabIndex={-1} className="mob-acc__nav" disabled={!onNext} onClick={onNext} aria-label="Next field">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m5 8 5 5 5-5" /></svg>
      </button>
      <span style={{ flex: 1 }} />
      <button type="button" tabIndex={-1} className="mob-acc__done" onClick={onDone}>
        Done
      </button>
    </div>
  );
}

/* ── Fingertip simulation ────────────────────────────────────────────── */
/** Roughly normal random (Irwin–Hall). */
function gauss() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 0.577;
}

export interface FingerTap {
  id: number;
  x: number;
  y: number;
  tone: "ok" | "miss";
}

/**
 * A mouse is pixel-precise; a fingertip is ~10mm (~40px) and lands a few px off.
 * `land(clientX, clientY)` jitters the point, returns the element under the
 * jittered point (in client coords) and draws a fingertip dot inside `rootRef`.
 */
export function useFinger(rootRef: RefObject<HTMLElement | null>, sigmaX = 6, sigmaY = 5) {
  const [taps, setTaps] = useState<FingerTap[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const land = (clientX: number, clientY: number, selector: string) => {
    const root = rootRef.current;
    if (!root) return { hit: null as HTMLElement | null, x: clientX, y: clientY };
    const rect = root.getBoundingClientRect();
    const scale = rect.width / (root.offsetWidth || rect.width);
    const dx = Math.max(-2.2, Math.min(2.2, gauss())) * sigmaX * scale;
    const dy = Math.max(-2.2, Math.min(2.2, gauss())) * sigmaY * scale;
    const x = clientX + dx;
    const y = clientY + dy;
    const under = document.elementsFromPoint(x, y);
    let hit: HTMLElement | null = null;
    for (const el of under) {
      if (!root.contains(el)) continue;
      const t = (el as HTMLElement).closest<HTMLElement>(selector);
      if (t && root.contains(t)) {
        hit = t;
        break;
      }
    }
    return { hit, x, y };
  };

  const show = (clientX: number, clientY: number, tone: FingerTap["tone"]) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const scale = rect.width / (root.offsetWidth || rect.width);
    const tap = { id: Date.now() + Math.random(), x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale, tone };
    setTaps((ts) => [...ts.slice(-3), tap]);
    timers.current.push(window.setTimeout(() => setTaps((ts) => ts.filter((t) => t.id !== tap.id)), 900));
  };

  const node = (
    <>
      {taps.map((t) => (
        <span key={t.id} className={`mob-finger mob-finger--${t.tone}`} style={{ left: t.x, top: t.y }} aria-hidden />
      ))}
    </>
  );
  return { land, show, node };
}

/** A demo control (not product UI): dark pill, used for toggles like "Show hit areas". */
export function DemoChip({
  pressed,
  onClick,
  children,
  title,
}: {
  pressed?: boolean;
  onClick?: () => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button type="button" className="mob-chip" aria-pressed={pressed} onClick={onClick} title={title}>
      {children}
    </button>
  );
}
