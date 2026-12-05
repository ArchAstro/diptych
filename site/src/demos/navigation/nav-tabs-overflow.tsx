import "./nav-tabs-overflow.css";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";

const SECTIONS = [
  "Overview",
  "Issues",
  "Board",
  "Timeline",
  "Docs",
  "Files",
  "Members",
  "Automations",
  "Integrations",
  "Insights",
  "Settings",
] as const;
type Section = (typeof SECTIONS)[number];

const atlas = ISSUES.filter((i) => i.project === "atlas" || i.project === "billing");

function Panel({ s }: { s: Section }) {
  let body;
  if (s === "Issues" || s === "Board" || s === "Overview" || s === "Timeline") {
    body = (
      <div className="nto-rows">
        {atlas.slice(0, 4).map((i) => (
          <div key={i.key} className="nto-row">
            <StatusDot status={i.status} />
            <span className="dk-mono dk-faint">{i.key}</span>
            <span className="dk-truncate dk-grow">{i.title}</span>
            <Avatar id={i.assignee} size={18} />
          </div>
        ))}
      </div>
    );
  } else if (s === "Members") {
    body = (
      <div className="nto-rows">
        {PEOPLE.slice(0, 4).map((p) => (
          <div key={p.id} className="nto-row">
            <Avatar p={p} size={20} />
            <span className="dk-grow">{p.name}</span>
            <span className="dk-faint">{p.role}</span>
          </div>
        ))}
      </div>
    );
  } else if (s === "Insights") {
    body = (
      <div className="nto-bars" aria-label="Issues closed per week">
        {[38, 52, 44, 70, 61, 84, 76].map((h, i) => (
          <span key={i} style={{ transform: `scaleY(${h / 100})` }} />
        ))}
      </div>
    );
  } else {
    body = <p className="dk-muted">Nothing configured in {s.toLowerCase()} yet.</p>;
  }
  return (
    <div className="nto-panel" key={s}>
      <h3 className="nto-ph">{s}</h3>
      {body}
    </div>
  );
}

function ProjectHead() {
  return (
    <div className="nto-head">
      <span className="nto-swatch" />
      <div>
        <div className="dk-faint dk-small">Projects</div>
        <h2>Atlas launch</h2>
      </div>
    </div>
  );
}

/* ── BAD: two stacked rows that swap, carousel when narrow ─── */

const ROW_A = SECTIONS.slice(0, 6);
const ROW_B = SECTIONS.slice(6);

function CarouselRow({ tabs, sel, onPick }: { tabs: readonly Section[]; sel: Section; onPick: (s: Section) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current!;
    const check = () => setOver(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="nto-badrow">
      <div className="nto-badrow__scroll" ref={ref}>
        {tabs.map((t) => (
          <button key={t} className={`nto-badtab ${sel === t ? "is-sel" : ""}`} onClick={() => onPick(t)}>
            {t}
          </button>
        ))}
      </div>
      {over && (
        <span className="nto-arrows">
          <button aria-label="Scroll left" onClick={() => ref.current?.scrollBy({ left: -60 })}>
            ‹
          </button>
          <button aria-label="Scroll right" onClick={() => ref.current?.scrollBy({ left: 60 })}>
            ›
          </button>
        </span>
      )}
    </div>
  );
}

export function Bad() {
  const [sel, setSel] = useState<Section>("Overview");
  const [note, setNote] = useState<string | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  const selInA = (ROW_A as readonly Section[]).includes(sel);
  // The row holding the selected tab is always moved next to the panel.
  const rows = selInA ? [ROW_B, ROW_A] : [ROW_A, ROW_B];

  const pick = (t: Section) => {
    const wasTopRow = rows[0].includes(t);
    setSel(t);
    if (wasTopRow) {
      setNote(`Rows swapped: “${t.toUpperCase()}” jumped down and a different tab is now under your cursor.`);
      window.clearTimeout(noteT.current);
      noteT.current = window.setTimeout(() => setNote(null), 3200);
    }
  };

  return (
    <div className="nto-root">
      <ProjectHead />
      <div className="nto-badtabs">
        {rows.map((r) => (
          <CarouselRow key={r[0]} tabs={r} sel={sel} onPick={pick} />
        ))}
      </div>
      <div className="nto-badpanel">
        <Panel s={sel} />
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD: Priority+ single row with labeled More ▾ ─────────── */

const TABS: Section[] = SECTIONS.filter((s) => s !== "Settings");
const MORE_W = 74;

export function Good() {
  const [sel, setSel] = useState<Section>("Overview");
  const [fit, setFit] = useState(TABS.length);
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreActive, setMoreActive] = useState(0);
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const moreBtn = useRef<HTMLButtonElement>(null);
  const moreItems = useRef<(HTMLButtonElement | null)[]>([]);
  const moreWrap = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  // How many tabs fit before "More ▾"?
  useLayoutEffect(() => {
    const el = listRef.current!;
    const compute = () => {
      const avail = el.clientWidth;
      const ws = TABS.map((_, i) => measureRefs.current[i]?.offsetWidth ?? 0);
      const total = ws.reduce((a, b) => a + b, 0);
      if (total <= avail) return setFit(TABS.length);
      let used = MORE_W;
      let n = 0;
      while (n < TABS.length && used + ws[n] <= avail) used += ws[n++];
      setFit(Math.max(1, n));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!moreWrap.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [moreOpen]);

  // Visible set: first `fit`, but an active hidden tab takes the last visible slot.
  let visible: Section[] = TABS.slice(0, fit);
  let overflow: Section[] = TABS.slice(fit);
  const selIdx = TABS.indexOf(sel);
  if (sel !== "Settings" && selIdx >= fit && fit < TABS.length) {
    visible = [...visible.slice(0, -1), sel];
    overflow = TABS.filter((t) => !visible.includes(t));
  }

  // Sliding underline (transform only).
  useLayoutEffect(() => {
    const target = sel === "Settings" ? null : tabRefs.current[sel];
    const list = listRef.current;
    if (!target || !list) return setInd(null);
    setInd({ x: target.offsetLeft, w: target.offsetWidth });
  }, [sel, fit, visible.join()]);

  const choose = (t: Section, fromMore = false) => {
    setSel(t);
    setMoreOpen(false);
    if (fromMore) {
      setNote(`“${t}” now sits in the row, highlighted — the other tabs didn’t move.`);
      window.clearTimeout(noteT.current);
      noteT.current = window.setTimeout(() => setNote(null), 2800);
      requestAnimationFrame(() => tabRefs.current[t]?.focus());
    }
  };

  const openMore = (i: number) => {
    setMoreOpen(true);
    setMoreActive(i);
    requestAnimationFrame(() => moreItems.current[i]?.focus());
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, t: Section) => {
    const i = visible.indexOf(t);
    const focusAt = (k: number) => {
      if (k >= visible.length) {
        moreBtn.current?.focus();
        return;
      }
      const n = visible[(k + visible.length) % visible.length];
      setSel(n);
      tabRefs.current[n]?.focus();
    };
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (i === visible.length - 1 && overflow.length) moreBtn.current?.focus();
      else focusAt((i + 1) % visible.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAt(visible.length - 1);
    }
  };

  const onMoreKey = (e: KeyboardEvent) => {
    const n = overflow.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openMore(moreOpen ? (moreActive + 1) % n : 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMore(moreOpen ? (moreActive - 1 + n) % n : n - 1);
    } else if (e.key === "Escape" && moreOpen) {
      e.preventDefault();
      setMoreOpen(false);
      moreBtn.current?.focus();
    } else if (e.key === "ArrowLeft" && !moreOpen) {
      e.preventDefault();
      const last = visible[visible.length - 1];
      setSel(last);
      tabRefs.current[last]?.focus();
    } else if (e.key === "Tab") setMoreOpen(false);
  };

  return (
    <div className="nto-root">
      <ProjectHead />
      <div className="nto-bar">
        <div className="nto-measure" aria-hidden>
          {TABS.map((t, i) => (
            <span
              key={t}
              className="nto-tab nto-tab--measure"
              ref={(el) => {
                measureRefs.current[i] = el;
              }}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="nto-tablist" ref={listRef} role="tablist" aria-label="Project sections">
          {visible.map((t) => (
            <button
              key={t}
              ref={(el) => {
                tabRefs.current[t] = el;
              }}
              role="tab"
              id={`nto-tab-${t}`}
              aria-selected={sel === t}
              aria-controls="nto-panel"
              tabIndex={sel === t || (sel === "Settings" && t === visible[0]) ? 0 : -1}
              className={`nto-tab ${sel === t ? "is-sel" : ""} ${TABS.indexOf(t) >= fit ? "is-promoted" : ""}`}
              data-label={t}
              onClick={() => choose(t)}
              onKeyDown={(e) => onTabKey(e, t)}
            >
              {t}
            </button>
          ))}
          {overflow.length > 0 && (
            <div className="nto-morewrap" ref={moreWrap} onKeyDown={onMoreKey}>
              <button
                ref={moreBtn}
                className="nto-tab nto-more"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                tabIndex={-1}
                onClick={() => (moreOpen ? setMoreOpen(false) : openMore(0))}
              >
                More <Icon name="chevron-down" size={12} className="nto-morechev" />
              </button>
              {moreOpen && (
                <div className="dk-menu nto-menu" role="menu" aria-label="More sections">
                  {overflow.map((t, i) => (
                    <button
                      key={t}
                      ref={(el) => {
                        moreItems.current[i] = el;
                      }}
                      role="menuitem"
                      tabIndex={-1}
                      className="dk-menu__item"
                      data-active={moreActive === i}
                      onPointerEnter={() => setMoreActive(i)}
                      onClick={() => choose(t, true)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {ind && <span className="nto-ind" style={{ transform: `translateX(${ind.x}px) scaleX(${ind.w})` }} aria-hidden />}
        </div>
        <button
          className={`nto-gear ${sel === "Settings" ? "is-on" : ""}`}
          aria-label="Project settings"
          aria-pressed={sel === "Settings"}
          title="Project settings"
          onClick={() => setSel("Settings")}
        >
          <Icon name="settings" size={16} />
        </button>
      </div>
      <div className="nto-goodpanel" id="nto-panel" role="tabpanel" aria-labelledby={sel !== "Settings" ? `nto-tab-${sel}` : undefined} aria-label={sel === "Settings" ? "Settings" : undefined}>
        <Panel s={sel} />
      </div>
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open Insights in each version. Watch where your cursor lands, then try ← → on the good tabs.",
  height: 420,
};
