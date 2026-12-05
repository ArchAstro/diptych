// Shared helpers for the feedback demos (not a demo itself: exports no Bad/Good).
import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import "./fb-shared.css";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
}

/**
 * Modal focus management. On open: focus `initial` (or the first focusable in `ref`).
 * On close/unmount: return focus to `returnTo` (or whatever had focus when it opened).
 */
export function useModalFocus(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  initial?: RefObject<HTMLElement | null>,
  returnTo?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => {
      const target = initial?.current ?? (ref.current ? focusables(ref.current)[0] : null);
      target?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(raf);
      const back = returnTo?.current ?? prev;
      if (back && back.isConnected) back.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

/** Keydown handler for a modal surface: Esc closes, Tab/Shift+Tab cycle inside `root`. */
export function trapKeys(e: KeyboardEvent<HTMLElement>, root: HTMLElement | null, onEscape?: () => void) {
  if (e.key === "Escape" && onEscape) {
    e.preventDefault();
    e.stopPropagation();
    onEscape();
    return;
  }
  if (e.key !== "Tab" || !root) return;
  const els = focusables(root);
  if (!els.length) {
    e.preventDefault();
    return;
  }
  const first = els[0];
  const last = els[els.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !root.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !root.contains(active))) {
    e.preventDefault();
    first.focus();
  }
}

/**
 * Pausable countdown. Restarts whenever `key` changes; does nothing while key is null.
 * Calls onDone after `ms` of un-paused time.
 */
export function useCountdown(key: string | number | null, ms: number, paused: boolean, onDone: () => void) {
  const remaining = useRef(ms);
  const lastKey = useRef<string | number | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (lastKey.current !== key) {
      lastKey.current = key;
      remaining.current = ms;
    }
    if (key == null || paused) return;
    const start = performance.now();
    const t = window.setTimeout(() => done.current(), Math.max(0, remaining.current));
    return () => {
      window.clearTimeout(t);
      remaining.current -= performance.now() - start;
    };
  }, [key, paused, ms]);
}

/** Thin bar that drains over `ms`, pausing with the timer. Remount (key) to restart. */
export function DrainBar({ ms, paused, light }: { ms: number; paused: boolean; light?: boolean }) {
  return (
    <span className={`fbs-drain ${light ? "fbs-drain--light" : ""}`} aria-hidden>
      <span style={{ animationDuration: `${ms}ms`, animationPlayState: paused ? "paused" : "running" }} />
    </span>
  );
}

/** Spinner that inherits currentColor. */
export function Spinner({ size = 14 }: { size?: number }) {
  return <span className="fbs-spin" style={{ width: size, height: size }} aria-hidden />;
}

/** Small "demo control" chip that sits outside the product UI (e.g. simulate events). */
export function DemoControl({ children }: { children: ReactNode }) {
  return <div className="fbs-democtl">{children}</div>;
}

/** Interval helper with cleanup. */
export function useInterval(fn: () => void, ms: number | null) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    if (ms == null) return;
    const t = window.setInterval(() => cb.current(), ms);
    return () => window.clearInterval(t);
  }, [ms]);
}

/** Collects timeouts and clears them on unmount. */
export function useTimeouts() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  };
}
