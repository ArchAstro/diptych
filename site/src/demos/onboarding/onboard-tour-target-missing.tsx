import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./onboard-tour-target-missing.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, ME } from "../kit/data";
import type { DemoModule } from "../registry";

/* ───────────── helpers (local to this demo) ───────────── */

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
function relRect(root: HTMLElement, el: Element): Box {
  const r = root.getBoundingClientRect();
  const s = r.width / root.offsetWidth || 1;
  const e = el.getBoundingClientRect();
  return { x: (e.left - r.left) / s, y: (e.top - r.top) / s, w: e.width / s, h: e.height / s };
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

/** Is the element rendered with a box at all (not display:none, not zero-sized)? */
const isShown = (el: Element | null): el is HTMLElement =>
  !!el && el.getClientRects().length > 0 && (el as HTMLElement).offsetWidth > 0;

function useTimeouts() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    ids.current.push(t);
    return t;
  }, []);
}

/* ───────────── shared page ───────────── */

function Page({
  scrollRef,
  locked,
  onStart,
  menu,
  onMore,
}: {
  scrollRef: RefObject<HTMLDivElement | null>;
  locked: boolean;
  onStart: () => void;
  menu?: boolean;
  onMore?: () => void;
}) {
  return (
    <>
      <header className="obtm-top">
        <h1 className="obtm-title">Issues</h1>
        {/* Desktop-only control: hidden at phone widths. The tour was written against this. */}
        <button className="obtm-filters" data-obtm="filters">
          <Icon name="filter" size={15} /> Filters
        </button>
        <span className="obtm-grow" />
        <button className="obtm-more" data-obtm="more" aria-label="More actions" aria-haspopup="menu" aria-expanded={!!menu} onClick={onMore}>
          <Icon name="more-h" size={22} stroke={2.6} />
        </button>
        <Avatar p={ME} size={28} />
      </header>
      <div ref={scrollRef} className={`obtm-scroll ${locked ? "is-locked" : ""}`}>
        <label className="obtm-search" data-obtm="search">
          <Icon name="search" size={16} />
          <input className="obtm-search__input" placeholder="Search issues" aria-label="Search issues" />
        </label>
        <div className="obtm-banner">
          <div className="obtm-banner__text">
            <b>New to Relay?</b>
            <span>A short tour shows the basics.</span>
          </div>
          <button className="obtm-start" onClick={onStart}>
            Start tour
          </button>
        </div>
        <ul className="obtm-list" aria-label="Issues">
          {ISSUES.slice(0, 7).map((i) => (
            <li key={i.key} className="obtm-row">
              <StatusDot status={i.status} />
              <span className="obtm-row__main">
                <span className="obtm-row__key">{i.key}</span>
                <span className="obtm-row__t">{i.title}</span>
              </span>
              <Avatar id={i.assignee} size={22} />
            </li>
          ))}
        </ul>
        <section className="obtm-views" data-obtm="views" aria-labelledby="obtm-views-h">
          <h2 id="obtm-views-h" className="obtm-views__h">
            Saved views
          </h2>
          <div className="obtm-chips">
            <button className="obtm-chip">My open issues</button>
            <button className="obtm-chip">Billing v2</button>
          </div>
        </section>
      </div>
    </>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

const BAD_STEPS = [
  { target: "search", title: "Search everything", body: "Type to find any issue, project or person." },
  { target: "filters", title: "Filter your issues", body: "Use Filters to narrow the list by status, assignee or label." },
  { target: "views", title: "Save a view", body: "Keep the filters you use most one tap away." },
];

export function Bad() {
  const pageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();

  // Positions come from a tour config written for the desktop layout.
  useLayoutEffect(() => {
    const page = pageRef.current;
    const hole = holeRef.current;
    const card = cardRef.current;
    if (step == null || !page || !hole || !card) return;
    const el = page.querySelector(`[data-obtm="${BAD_STEPS[step].target}"]`);
    // Missing target: the library falls back to a 0×0 box at the origin.
    const b: Box = isShown(el) ? relRect(page, el) : { x: 8, y: 8, w: 6, h: 6 };
    const pad = 6;
    hole.style.width = `${b.w + pad * 2}px`;
    hole.style.height = `${b.h + pad * 2}px`;
    hole.style.transform = `translate(${b.x - pad}px, ${b.y - pad}px)`;
    // Desktop placement: aligned to where the desktop target would be, 240px wide, no clamping.
    card.style.left = `${isShown(el) ? b.x : 120}px`;
    card.style.top = `${b.y + b.h + pad + 10 + (isShown(el) ? 0 : 52)}px`;
  }, [step]);

  useEffect(() => {
    if (step !== 1) return;
    const t = later(
      () => setNote("No Filters button at this width. The spotlight sits in the corner, Next and × are off screen, and the page is locked."),
      700,
    );
    return () => window.clearTimeout(t);
  }, [step, later]);

  return (
    <div className="obtm obtm--bad">
      <div className="obtm-page" ref={pageRef}>
        <Page scrollRef={scrollRef} locked={step != null} onStart={() => setStep(0)} />
        {step != null && (
          <>
            <div className="obtm-block" />
            <div ref={holeRef} className="obtm-hole obtm-hole--bad" aria-hidden />
            <div ref={cardRef} className="obtm-bcard" key={step}>
              <button className="obtm-bcard__x" aria-label="Close" onClick={() => setStep(null)}>
                <Icon name="x" size={14} />
              </button>
              <b className="obtm-bcard__t">
                {BAD_STEPS[step].title} ({step + 1}/3)
              </b>
              <p className="obtm-bcard__b">{BAD_STEPS[step].body}</p>
              <div className="obtm-bcard__foot">
                <button className="obtm-bnext" onClick={() => setStep(step === 2 ? null : step + 1)}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

interface StepDef {
  id: string;
  target: string;
  title: string;
  body: string;
  mobile?: { target: string; title: string; body: string };
}

const STEPS: StepDef[] = [
  { id: "search", target: "search", title: "Search issues", body: "Type a key like REL-142 or any word from a title." },
  {
    id: "filters",
    target: "filters",
    title: "Filter your issues",
    body: "Narrow the list by status, assignee or label.",
    mobile: { target: "more", title: "Filters live in this menu", body: "Tap ⋯ to filter by status, assignee or label." },
  },
  { id: "views", target: "views", title: "Save a view", body: "Keep the filters you use most one tap away." },
];

interface Resolved {
  target: string;
  title: string;
  body: string;
  log: string[];
}

export function Good() {
  const pageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLButtonElement | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [variant, setVariant] = useState(true);
  const [plan, setPlan] = useState<Resolved[] | null>(null);
  const [i, setI] = useState(0);
  const [menu, setMenu] = useState(false);
  const [log, setLog] = useState<string[]>(["Tour idle. Each step checks its target before it is shown."]);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const noteT = useRef<number | undefined>(undefined);

  const step = plan ? plan[i] : null;

  // Check every step against the layout as it is right now.
  const start = () => {
    const page = pageRef.current;
    if (!page) return;
    startRef.current = document.activeElement as HTMLButtonElement | null;
    const out: Resolved[] = [];
    let carry: string[] = [];
    for (const s of STEPS) {
      const el = page.querySelector(`[data-obtm="${s.target}"]`);
      if (isShown(el)) {
        out.push({ target: s.target, title: s.title, body: s.body, log: [...carry, `Step ${s.id}: target found → shown.`] });
        carry = [];
      } else if (s.mobile && variant) {
        out.push({ ...s.mobile, log: [...carry, `Step ${s.id}: target hidden at this width → used mobile variant.`] });
        carry = [];
      } else {
        carry = [...carry, `Step ${s.id}: target hidden at this width → skipped.`];
      }
    }
    setMenu(false);
    setPlan(out);
    setI(0);
  };

  const end = (msg?: string) => {
    setPlan(null);
    setMenu(false);
    setLog(["Tour ended."]);
    if (startRef.current?.isConnected) startRef.current.focus({ preventScroll: true });
    if (msg) {
      setNote(msg);
      window.clearTimeout(noteT.current);
      noteT.current = later(() => setNote(null), 3600);
    }
  };

  const place = useCallback(() => {
    const page = pageRef.current;
    const hole = holeRef.current;
    const card = cardRef.current;
    if (!page || !hole || !card || !step) return;
    const el = page.querySelector(`[data-obtm="${step.target}"]`);
    if (!isShown(el)) return;
    const b = relRect(page, el);
    const pad = 4;
    hole.style.width = `${b.w + pad * 2}px`;
    hole.style.height = `${b.h + pad * 2}px`;
    hole.style.transform = `translate(${b.x - pad}px, ${b.y - pad}px)`;
    const W = page.offsetWidth;
    const H = page.offsetHeight;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const below = b.y + b.h + pad + 10;
    const top = below + ch <= H - 8 ? below : clamp(b.y - pad - 10 - ch, 8, H - ch - 8);
    card.style.left = `${clamp(b.x + b.w / 2 - cw / 2, 8, W - cw - 8)}px`;
    card.style.top = `${top}px`;
  }, [step]);

  // Before showing a step: scroll its target into view inside the page (never the outer site).
  useLayoutEffect(() => {
    if (!step) return;
    const page = pageRef.current;
    const sc = scrollRef.current;
    const el = page?.querySelector(`[data-obtm="${step.target}"]`) ?? null;
    const lines = [...step.log];
    if (page && sc && isShown(el) && sc.contains(el)) {
      const t = relRect(sc, el);
      const visibleTop = 0;
      const visibleBottom = sc.clientHeight;
      if (t.y < visibleTop || t.y + t.h > visibleBottom) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        sc.scrollTo({ top: sc.scrollTop + t.y - 180, behavior: reduce ? "auto" : "smooth" });
        lines[lines.length - 1] = `Step ${STEPS.find((s) => s.target === step.target)?.id ?? step.target}: target below the fold → scrolled into view.`;
      }
    }
    setLog(lines);
    place();
  }, [step, place]);

  useEffect(() => {
    const sc = scrollRef.current;
    const page = pageRef.current;
    if (!step || !sc || !page) return;
    sc.addEventListener("scroll", place, { passive: true });
    const ro = new ResizeObserver(() => place());
    ro.observe(page);
    const raf = requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));
    return () => {
      sc.removeEventListener("scroll", place);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [step, place]);

  const total = plan?.length ?? 0;

  return (
    <div
      className="obtm obtm--good"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (menu) {
          e.preventDefault();
          setMenu(false);
        } else if (plan) {
          e.preventDefault();
          end();
        }
      }}
    >
      <div className="obtm-page" ref={pageRef}>
        <Page
          scrollRef={scrollRef}
          locked={false}
          onStart={start}
          menu={menu}
          onMore={() => setMenu((m) => !m)}
        />
        {menu && (
          <div className="obtm-menu" role="menu" aria-label="More actions">
            {[
              { icon: "filter", label: "Filters" },
              { icon: "sort", label: "Sort" },
              { icon: "check", label: "Select issues" },
            ].map((m) => (
              <button
                key={m.label}
                className="obtm-menu__item"
                role="menuitem"
                onClick={() => {
                  setMenu(false);
                  if (plan && step?.target === "more") setI((n) => Math.min(n + 1, total - 1));
                }}
              >
                <Icon name={m.icon} size={16} /> {m.label}
              </button>
            ))}
          </div>
        )}
        {step && (
          <>
            <div ref={holeRef} className="obtm-hole obtm-hole--good" aria-hidden />
            <div
              ref={cardRef}
              className="obtm-card"
              role="dialog"
              aria-modal="false"
              aria-labelledby="obtm-card-t"
              aria-describedby="obtm-card-b"
            >
              <div className="obtm-card__top">
                <div className="obtm-card__head" key={`${i}-${step.target}`}>
                  <span className="obtm-card__count">
                    {i + 1} of {total}
                  </span>
                  <h3 id="obtm-card-t" className="obtm-card__t">
                    {step.title}
                  </h3>
                </div>
                <button className="obtm-card__x" aria-label="End tour" onClick={() => end("Tour ended. Start it again from the banner.")}>
                  <Icon name="x" size={16} />
                </button>
              </div>
              <p id="obtm-card-b" className="obtm-card__b">
                {step.body}
              </p>
              <div className="obtm-card__foot">
                <button className="obtm-cbtn" disabled={i === 0} onClick={() => setI(i - 1)}>
                  Back
                </button>
                <button
                  ref={nextRef}
                  className="obtm-cbtn obtm-cbtn--pri"
                  onClick={() => (i === total - 1 ? end(`Tour done: ${total} steps, every one visible on this screen.`) : setI(i + 1))}
                >
                  {i === total - 1 ? "Done" : "Next"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      <div className="obtm-log">
        <div className="obtm-log__lines" aria-live="polite">
          {log.slice(-2).map((l, k) => (
            <div key={`${k}-${l}`} className="obtm-log__line">
              {l}
            </div>
          ))}
        </div>
        <button
          className="obtm-toggle"
          role="switch"
          aria-checked={variant}
          disabled={!!plan}
          onClick={() => setVariant((v) => !v)}
        >
          <span className="obtm-toggle__label">Filters step has a mobile variant</span>
          <span className={`obtm-switch ${variant ? "is-on" : ""}`} aria-hidden>
            <span />
          </span>
        </button>
      </div>
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tap Start tour and go to step 2 on both phones, then turn off the mobile variant on the right and run it again.",
};
