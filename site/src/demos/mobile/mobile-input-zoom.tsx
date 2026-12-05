import { useEffect, useRef, useState, type RefObject } from "react";
import "./mobile-input-zoom.css";
import { Icon } from "../kit/Icon";
import { Note, StatusDot } from "../kit/primitives";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoChip } from "./mob-shared";

const AUTO_ZOOM = 16 / 14; // Safari zooms until the 14px text renders at 16px

function useZoom(viewportRef: RefObject<HTMLDivElement | null>, pageRef: RefObject<HTMLDivElement | null>) {
  const z = useRef(1);
  const raf = useRef(0);
  const [zoom, setZoomState] = useState(1);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const apply = (scale: number) => {
    if (pageRef.current) pageRef.current.style.transform = `scale(${scale})`;
  };

  /** Animate scale + scroll together, like Safari's zoom. */
  const animateTo = (target: number, focus?: { x: number; y: number }, instant = false) => {
    const vp = viewportRef.current;
    if (!vp) return;
    cancelAnimationFrame(raf.current);
    const from = z.current;
    const sx0 = vp.scrollLeft;
    const sy0 = vp.scrollTop;
    const w = vp.clientWidth;
    const h = vp.clientHeight;
    const sx1 = focus ? Math.max(0, Math.min(focus.x * target - 10, w * target - w)) : 0;
    const sy1 = focus ? Math.max(0, focus.y * target - h * 0.3) : (sy0 / from) * target;
    const t0 = performance.now();
    const dur = instant ? 0 : 320;
    const step = (now: number) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - t, 3);
      const s = from + (target - from) * e;
      apply(s);
      vp.scrollLeft = sx0 + (sx1 - sx0) * e;
      vp.scrollTop = sy0 + (sy1 - sy0) * e;
      if (t < 1) raf.current = requestAnimationFrame(step);
      else {
        z.current = target;
        setZoomState(target);
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  return { zoom, animateTo, current: z };
}

function Page({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const vpRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const { zoom, animateTo, current } = useZoom(vpRef, pageRef);
  const [locked, setLocked] = useState(false); // Bad variant 2: maximum-scale=1, user-scalable=no
  const [q, setQ] = useState("");
  const [comment, setComment] = useState("");
  const [posted, setPosted] = useState(false);
  const [note, setNote] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;

  const flash = (tone: "bad" | "good", text: string, ms = 3200) => {
    setNote({ tone, text });
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), ms);
  };
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  // Trackpad pinch (ctrl + wheel) = pinch-zoom.
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (bad && lockedRef.current) {
        flash("bad", "Pinch blocked by user-scalable=no. Low-vision users can’t enlarge anything.");
        return;
      }
      const next = Math.max(1, Math.min(3, current.current * Math.exp(-e.deltaY * 0.01)));
      animateTo(next, undefined, true);
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bad]);

  const onFocusField = (el: HTMLElement) => {
    if (!bad || locked) return;
    if (current.current >= AUTO_ZOOM - 0.01) return;
    const page = pageRef.current;
    if (!page) return;
    const pr = page.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const s = current.current;
    animateTo(AUTO_ZOOM, { x: (r.left - pr.left) / s, y: (r.top - pr.top) / s });
    flash("bad", "Safari zoomed in: the input’s text is 14px (< 16px). It stays zoomed after you leave the field.", 4200);
  };

  const pinchChip = () => {
    if (bad && locked) {
      flash("bad", "Pinch blocked by user-scalable=no. Low-vision users can’t enlarge anything.");
      return;
    }
    if (zoom > 1.01) animateTo(1);
    else {
      animateTo(1.6, { x: 20, y: 60 });
      if (!bad) flash("good", "Pinch-zoom still works: zoom is the user’s choice, not a side effect.");
    }
  };

  const issues = ISSUES.filter((i) => i.title.toLowerCase().includes(q.toLowerCase())).slice(0, 5);

  return (
    <div className={`iz-root ${bad ? "iz-root--bad" : "iz-root--good"}`}>
      <div ref={vpRef} className="iz-vp">
        <div ref={pageRef} className="iz-page">
          <header className="iz-top">
            <span className="iz-logo">R</span>
            <label className="iz-search">
              <Icon name="search" size={bad ? 14 : 18} />
              <input
                className="iz-field"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={(e) => onFocusField(e.currentTarget)}
                placeholder="Search issues"
                type="search"
                enterKeyHint="search"
                aria-label="Search issues"
              />
            </label>
            <button className="iz-filter" aria-label="Filter">
              <Icon name="filter" size={bad ? 14 : 18} />
              {bad && <span>Filter</span>}
            </button>
          </header>

          <h2 className="iz-h">My issues</h2>
          <ul className="iz-list">
            {issues.map((i) => (
              <li key={i.key} className="iz-row">
                <StatusDot status={i.status} />
                <span className="iz-row__key">{i.key}</span>
                <span className="iz-row__t">{i.title}</span>
                <span className="iz-row__pill">{i.status}</span>
              </li>
            ))}
            {issues.length === 0 && <li className="iz-empty">No issues match “{q}”.</li>}
          </ul>

          <section className="iz-comment">
            <h3>Comment on REL-142</h3>
            {posted ? (
              <p className="iz-posted">
                <Icon name="check" size={16} /> Comment posted
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (comment.trim()) setPosted(true);
                }}
              >
                <textarea
                  className="iz-field iz-textarea"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onFocus={(e) => onFocusField(e.currentTarget)}
                  placeholder="Write a comment…"
                  aria-label="Comment"
                />
                <div className="iz-comment__row">
                  <span className="iz-faint">Markdown supported</span>
                  <button className="iz-post" type="submit">Post</button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>

      <div className="iz-demo">
        {bad && (
          <DemoChip
            pressed={locked}
            onClick={() => {
              setLocked((l) => !l);
              animateTo(1);
            }}
            title="Toggle the common 'fix': maximum-scale=1, user-scalable=no"
          >
            {locked ? "user-scalable=no" : "14px inputs"}
          </DemoChip>
        )}
        <DemoChip onClick={pinchChip}>{zoom > 1.01 ? "⤡ Pinch out" : "⤢ Pinch zoom"}</DemoChip>
        <span className="iz-zoom" aria-live="polite">{Math.round(zoom * 100)}%</span>
      </div>

      {note && <Note tone={note.tone}>{note.text}</Note>}
    </div>
  );
}

export function Bad() {
  return <Page variant="bad" />;
}
export function Good() {
  return <Page variant="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tap the search field, then tap away. Try the pinch chip (or pinch your trackpad).",
};
