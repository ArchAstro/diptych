import "./forms-date-ios.css";
import { useEffect, useRef, useState, type MouseEvent as RMouseEvent } from "react";
import { Icon } from "../kit/Icon";
import { IOSNav, Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

const TODAY = new Date(2026, 11, 5);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmt = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
// Mina's real birthday, as stored on her contact card.
const BDAY = { d: "14", m: "3", y: "1987" };

function Back() {
  return (
    <button className="ios-btn-text fdi-back">
      <Icon name="chevron-left" size={22} stroke={2.2} />
      Back
    </button>
  );
}

/* ───────────────────────────── Bad ───────────────────────────── */
// Read-only row → calendar sheet that opens on today. Header tap swaps to year/month wheels.

const ROW = 34;
const YEARS = Array.from({ length: TODAY.getFullYear() - 1900 + 1 }, (_, i) => 1900 + i);

function Wheel({ items, index, onPick }: { items: string[]; index: number; onPick: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW;
    return () => window.clearTimeout(t.current);
    // Only position on mount; afterwards the user drives it.
  }, []);
  return (
    <div
      className="fdi-wheel"
      ref={ref}
      onScroll={(e) => {
        const el = e.currentTarget;
        window.clearTimeout(t.current);
        t.current = window.setTimeout(() => onPick(Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)))), 90);
      }}
    >
      <div style={{ height: ROW * 2 }} />
      {items.map((it, i) => (
        <div key={it} className={`fdi-wheel__item ${i === index ? "is-sel" : ""}`}>
          {it}
        </div>
      ))}
      <div style={{ height: ROW * 2 }} />
    </div>
  );
}

export function Bad() {
  const [value, setValue] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: TODAY.getFullYear(), m: TODAY.getMonth() });
  const [wheels, setWheels] = useState(false);
  const [taps, setTaps] = useState(0);

  const shift = (d: number) => {
    setView(({ y, m }) => {
      const n = y * 12 + m + d;
      return { y: Math.floor(n / 12), m: n % 12 };
    });
    if (d < 0) setTaps((x) => x + 1);
  };
  const monthsBack = view.y * 12 + view.m - (1987 * 12 + 2);
  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const isToday = (d: number) => view.y === TODAY.getFullYear() && view.m === TODAY.getMonth() && d === TODAY.getDate();
  const isSel = (d: number) => !!value && value.getFullYear() === view.y && value.getMonth() === view.m && value.getDate() === d;

  return (
    <div className="fdi-root ios-group">
      <IOSNav title="Verify identity" left={<Back />} />
      <div className="fdi-body">
        <p className="fdi-intro">We need a few details to confirm it's you.</p>
        <div className="ios-list__header">Personal details</div>
        <div className="ios-list">
          <div className="ios-cell fdi-cell">
            <span>Legal name</span>
            <span className="fdi-val">{ME.name}</span>
          </div>
          <div className="ios-cell fdi-cell" onClick={() => setOpen(true)}>
            <label htmlFor="fdib-dob">Date of birth</label>
            {/* Read-only: the only way in is the calendar. No typing, no autofill. */}
            <input
              id="fdib-dob"
              className={`fdi-ro ${value ? "" : "is-empty"}`}
              readOnly
              value={value ? fmt(value) : "Select"}
              onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
            />
          </div>
        </div>
      </div>
      <div className="fdi-footer">
        <button className="fdi-cta" disabled={!value}>
          Continue
        </button>
      </div>
      {taps >= 4 && open && !wheels && monthsBack > 0 && (
        <div className="fdi-notewrap">
          <Note tone="bad">
            {taps} taps on ‹ and you're in {MONTHS[view.m]} {view.y}. March 1987 is {monthsBack} more taps away.
          </Note>
        </div>
      )}
      {open && (
        <div className="dk-sheet-wrap">
          <div className="dk-sheet-backdrop" onClick={() => setOpen(false)} />
          <div className="dk-sheet fdi-cal" role="dialog" aria-label="Choose date of birth">
            <div className="fdi-cal__head">
              <button className={`fdi-cal__title ${wheels ? "is-open" : ""}`} onClick={() => setWheels((w) => !w)}>
                {MONTHS[view.m]} {view.y}
                <Icon name="chevron-right" size={15} stroke={2.4} />
              </button>
              {!wheels && (
                <div className="fdi-cal__nav">
                  <button aria-label="Previous month" onClick={() => shift(-1)}>
                    <Icon name="chevron-left" size={20} stroke={2.2} />
                  </button>
                  <button aria-label="Next month" onClick={() => shift(1)}>
                    <Icon name="chevron-right" size={20} stroke={2.2} />
                  </button>
                </div>
              )}
            </div>
            {wheels ? (
              <div className="fdi-wheels">
                <div className="fdi-wheels__band" />
                <Wheel items={MONTHS} index={view.m} onPick={(m) => setView((v) => ({ ...v, m }))} />
                <Wheel items={YEARS.map(String)} index={YEARS.indexOf(view.y)} onPick={(i) => setView((v) => ({ ...v, y: YEARS[i] }))} />
              </div>
            ) : (
              <div className="fdi-grid" role="grid">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <span key={i} className="fdi-grid__dow">
                    {d}
                  </span>
                ))}
                {Array.from({ length: first }, (_, i) => (
                  <span key={`e${i}`} />
                ))}
                {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
                  <button
                    key={d}
                    className={`fdi-day ${isToday(d) ? "is-today" : ""} ${isSel(d) ? "is-sel" : ""}`}
                    onClick={() => {
                      setValue(new Date(view.y, view.m, d));
                      setOpen(false);
                      setWheels(false);
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

type Part = "d" | "m" | "y";
const PARTS: Part[] = ["d", "m", "y"];
const MAXLEN: Record<Part, number> = { d: 2, m: 2, y: 4 };
const LABEL: Record<Part, string> = { d: "Day", m: "Month", y: "Year" };
const AUTO: Record<Part, string> = { d: "bday-day", m: "bday-month", y: "bday-year" };

type Err = { msg: string; parts: Part[] } | null;

/** Errors you can know for certain while typing: impossible dates. */
function liveCheck(v: Record<Part, string>): Err {
  const d = Number(v.d), m = Number(v.m), y = Number(v.y);
  if (v.m && (m < 1 || m > 12)) return { msg: "Date of birth must be a real date", parts: ["m"] };
  if (v.d && (d < 1 || d > 31)) return { msg: "Date of birth must be a real date", parts: ["d"] };
  if (v.d && v.m && v.m.length >= 1) {
    const max = new Date(v.y.length === 4 ? y : 2000, m, 0).getDate();
    if (d > max) return { msg: "Date of birth must be a real date", parts: ["d", "m"] };
  }
  if (v.y.length === 4) {
    if (y < 1900) return { msg: "Year must be 1900 or later", parts: ["y"] };
    if (v.d && v.m && new Date(y, m - 1, d) > TODAY) return { msg: "Date of birth must be in the past", parts: PARTS };
    if (y > TODAY.getFullYear()) return { msg: "Date of birth must be in the past", parts: ["y"] };
  }
  return null;
}
function submitCheck(v: Record<Part, string>): Err {
  const missing = PARTS.filter((p) => !v[p]);
  if (missing.length === 3) return { msg: "Enter your date of birth", parts: PARTS };
  if (missing.length) {
    const words = missing.map((p) => LABEL[p].toLowerCase());
    return { msg: `Date of birth must include a ${words.join(" and ")}`, parts: missing };
  }
  if (v.y.length !== 4) return { msg: "Year must include 4 numbers", parts: ["y"] };
  return liveCheck(v);
}

const PAD: [string, string][] = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
];

export function Good() {
  const [v, setV] = useState<Record<Part, string>>({ d: "", m: "", y: "" });
  const [focus, setFocus] = useState<Part | null>(null);
  const [subErr, setSubErr] = useState<Err>(null);
  const [done, setDone] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const refs = useRef<Partial<Record<Part, HTMLInputElement | null>>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const partsRef = useRef<HTMLDivElement>(null);

  // Keep the three fields visible above the number pad (as iOS scrolls the focused field into view).
  const kbOpen = focus !== null && !done;
  useEffect(() => {
    if (!kbOpen) return;
    const id = requestAnimationFrame(() => {
      const root = rootRef.current, body = bodyRef.current, parts = partsRef.current;
      const kb = root?.querySelector<HTMLElement>(".fdi-kb");
      if (!root || !body || !parts || !kb) return;
      const visibleBottom = root.getBoundingClientRect().bottom - kb.offsetHeight;
      const diff = parts.getBoundingClientRect().bottom + 14 - visibleBottom;
      if (diff > 0) body.scrollTo({ top: body.scrollTop + diff, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [kbOpen, subErr]);

  const err = liveCheck(v) ?? subErr;
  const set = (p: Part, raw: string) => {
    const next = { ...v, [p]: raw.replace(/\D/g, "").slice(0, MAXLEN[p]) };
    setV(next);
    // A submit-time "missing part" message clears as soon as that part is filled.
    if (subErr && !subErr.parts.some((x) => !next[x])) setSubErr(null);
  };
  const keep = (e: RMouseEvent) => e.preventDefault();
  const go = (p: Part) => refs.current[p]?.focus();
  const step = (d: 1 | -1) => {
    if (!focus) return;
    const i = PARTS.indexOf(focus) + d;
    if (i >= 0 && i < 3) go(PARTS[i]);
  };

  const submit = () => {
    const e = submitCheck(v);
    setSubErr(e);
    if (e) go(e.parts[0]);
    else {
      refs.current[focus ?? "d"]?.blur();
      setDone(true);
    }
  };

  const date = new Date(Number(v.y), Number(v.m) - 1, Number(v.d));

  return (
    <div className="fdi-root" ref={rootRef}>
      <IOSNav title="Verify identity" left={<Back />} />
      <div className={`fdi-body fdi-body--good ${kbOpen ? "has-kb" : ""}`} ref={bodyRef}>
        {done ? (
          <div className="fdi-done" role="status">
            <span className="fdi-done__check">
              <Icon name="check" size={24} stroke={2.4} />
            </span>
            <b>Thanks, {ME.name.split(" ")[0]}</b>
            <span>Date of birth: {date.getDate()} {MONTHS[date.getMonth()]} {date.getFullYear()}</span>
          </div>
        ) : (
          <fieldset className="fdi-fs" role="group" aria-describedby={`fdig-hint${err ? " fdig-err" : ""}`}>
            <legend className="fdi-q">What is your date of birth?</legend>
            <p className="fdi-hint" id="fdig-hint">
              For example, 27 3 1987
            </p>
            {err && (
              <p className="fdi-err" id="fdig-err">
                <Icon name="alert" size={15} stroke={2} />
                {err.msg}
              </p>
            )}
            <div className={`fdi-parts ${err ? "is-error" : ""}`} ref={partsRef}>
              {PARTS.map((p) => (
                <div className="fdi-part" key={p}>
                  <label htmlFor={`fdig-${p}`}>{LABEL[p]}</label>
                  <input
                    id={`fdig-${p}`}
                    ref={(el) => {
                      refs.current[p] = el;
                    }}
                    className={`fdi-in fdi-in--${p} ${err?.parts.includes(p) ? "is-bad" : ""}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete={AUTO[p]}
                    value={v[p]}
                    maxLength={MAXLEN[p]}
                    onFocus={() => setFocus(p)}
                    onBlur={() => setFocus(null)}
                    onChange={(e) => set(p, e.target.value)}
                    aria-invalid={err?.parts.includes(p) || undefined}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        )}
      </div>
      {!done && (
        <div className="fdi-footer fdi-footer--good">
          <button className="fdi-cta" onClick={submit}>
            Continue
          </button>
        </div>
      )}
      {autofilled && focus && (
        <div className="fdi-notewrap">
          <Note tone="good">Filled from your contact card: one tap, no calendar.</Note>
        </div>
      )}
      {focus && !done && (
        <div className="fdi-kb" aria-hidden>
          <div className="fdi-kb__bar">
            <button tabIndex={-1} onMouseDown={keep} onClick={() => step(-1)} aria-label="Previous">
              <Icon name="chevron-up" size={18} />
            </button>
            <button tabIndex={-1} onMouseDown={keep} onClick={() => step(1)} aria-label="Next">
              <Icon name="chevron-down" size={18} />
            </button>
            <span className="dk-grow" />
            <button tabIndex={-1} className="fdi-kb__done" onMouseDown={keep} onClick={() => refs.current[focus]?.blur()}>
              Done
            </button>
          </div>
          <div className="fdi-kb__board">
            <div className="fdi-kb__suggest">
              {!v.d && !v.m && !v.y ? (
                <button
                  tabIndex={-1}
                  onMouseDown={keep}
                  onClick={() => {
                    setV(BDAY);
                    setSubErr(null);
                    setAutofilled(true);
                  }}
                >
                  <span className="fdi-kb__from">My Card · Birthday</span>
                  <span className="fdi-kb__val">14 March 1987</span>
                </button>
              ) : null}
            </div>
            <div className="fdi-kb__pad">
              {PAD.map(([d, l]) => (
                <button key={d} tabIndex={-1} className="fdi-kb__key" onMouseDown={keep} onClick={() => set(focus, v[focus] + d)}>
                  <span className="fdi-kb__d">{d}</span>
                  <span className="fdi-kb__l">{l}</span>
                </button>
              ))}
              <span />
              <button tabIndex={-1} className="fdi-kb__key" onMouseDown={keep} onClick={() => set(focus, v[focus] + "0")}>
                <span className="fdi-kb__d">0</span>
              </button>
              <button tabIndex={-1} className="fdi-kb__key fdi-kb__key--fn" aria-label="Delete" onMouseDown={keep} onClick={() => set(focus, v[focus].slice(0, -1))}>
                <Icon name="arrow-left" size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Enter the date of birth 14 March 1987 in each, then try 31 / 2 on the right.",
};
