import "./forms-date-range-desktop.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

const TODAY = new Date(2026, 11, 5);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MON3 = MONTHS.map((m) => m.slice(0, 3));
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const key = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const same = (a: Date | null, b: Date | null) => !!a && !!b && key(a) === key(b);
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const pad2 = (n: number) => String(n).padStart(2, "0");
const ddmmyyyy = (d: Date) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
const short = (d: Date) => `${d.getDate()} ${MON3[d.getMonth()]}`;
function workingDays(a: Date, b: Date) {
  let n = 0;
  for (let d = a; key(d) <= key(b); d = addDays(d, 1)) if (d.getDay() % 6 !== 0) n++;
  return n;
}

/* ───────────────────────────── Bad ───────────────────────────── */

const YEARS = Array.from({ length: 16 }, (_, i) => 2020 + i);

function DateSelects({ id, value, onChange }: { id: string; value: { d: number; m: number; y: number }; onChange: (v: { d: number; m: number; y: number }) => void }) {
  return (
    <div className="fdr-selects" role="group" aria-labelledby={`${id}-lbl`}>
      <select aria-label="Day" className="fdr-sel" value={value.d} onChange={(e) => onChange({ ...value, d: +e.target.value })}>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <select aria-label="Month" className="fdr-sel fdr-sel--m" value={value.m} onChange={(e) => onChange({ ...value, m: +e.target.value })}>
        {MONTHS.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </select>
      <select aria-label="Year" className="fdr-sel" value={value.y} onChange={(e) => onChange({ ...value, y: +e.target.value })}>
        {YEARS.map((y) => (
          <option key={y}>{y}</option>
        ))}
      </select>
    </div>
  );
}

export function Bad() {
  const init = { d: TODAY.getDate(), m: TODAY.getMonth(), y: TODAY.getFullYear() };
  const [from, setFrom] = useState(init);
  const [to, setTo] = useState(init);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();

  const save = () => {
    // Saves whatever the dropdowns say. 31 February? Sure.
    const f = new Date(from.y, from.m, from.d);
    const t = new Date(to.y, to.m, to.d);
    const fs = `${from.d} ${MON3[from.m]} ${from.y}`;
    const ts = `${to.d} ${MON3[to.m]} ${to.y}`;
    toast.show(`Out of office saved: ${fs} – ${ts}`);
    if (key(t) < key(TODAY)) setNote(`Saved an absence that ended in the past (${ts}). No warning.`);
    else if (key(t) < key(f)) setNote("Saved a range that ends before it starts. No warning.");
    else if (f.getDate() !== from.d || t.getDate() !== to.d) setNote("Saved a day that doesn't exist in that month.");
    else if (f.getDay() !== 5 || t.getDay() !== 5) setNote(`Did you mean Friday? ${fs} is a ${f.toLocaleDateString("en-GB", { weekday: "long" })}, ${ts} is a ${t.toLocaleDateString("en-GB", { weekday: "long" })}.`);
    else setNote(null);
  };

  return (
    <div className="fdr-root">
      <div className="fdr-card">
        <h2 className="fdr-title">Out of office</h2>
        <p className="fdr-sub">Teammates see this on your avatar and in assignments.</p>
        <div className="fdr-bad-rows">
          <div className="fdr-bad-row">
            <span className="dk-label" id="fdrb-from-lbl">
              From
            </span>
            <DateSelects id="fdrb-from" value={from} onChange={setFrom} />
          </div>
          <div className="fdr-bad-row">
            <span className="dk-label" id="fdrb-to-lbl">
              To
            </span>
            <DateSelects id="fdrb-to" value={to} onChange={setTo} />
          </div>
        </div>
        <div className="dk-field">
          <label className="dk-label" htmlFor="fdrb-msg">
            Auto-reply
          </label>
          <textarea id="fdrb-msg" className="dk-input" rows={2} defaultValue="Away for the holidays. For urgent billing issues, ping Tomás." />
        </div>
        <div className="fdr-actions">
          <button className="dk-btn dk-btn--primary" onClick={save}>
            Save
          </button>
        </div>
      </div>
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

type Which = "from" | "to";

/** Accepts 18/12, 18-12-2026, 18.12.26, 18 12 2026. No year → next occurrence. */
function parse(raw: string): Date | "invalid" | null {
  const s = raw.trim();
  if (!s) return null;
  const m = s.match(/^(\d{1,2})[\s/.-]+(\d{1,2})(?:[\s/.-]+(\d{2}|\d{4}))?$/);
  if (!m) return "invalid";
  const d = +m[1], mo = +m[2] - 1;
  let y = m[3] ? +m[3] : TODAY.getFullYear();
  if (m[3] && m[3].length === 2) y += 2000;
  const dt = new Date(y, mo, d);
  if (dt.getMonth() !== mo || dt.getDate() !== d) return "invalid";
  if (!m[3] && key(dt) < key(TODAY)) return new Date(y + 1, mo, d);
  return dt;
}

function Month({
  y,
  m,
  from,
  to,
  hover,
  cursor,
  onPick,
  onHover,
}: {
  y: number;
  m: number;
  from: Date | null;
  to: Date | null;
  hover: Date | null;
  cursor: Date;
  onPick: (d: Date) => void;
  onHover: (d: Date | null) => void;
}) {
  const first = (new Date(y, m, 1).getDay() + 6) % 7; // Monday-first
  const days = new Date(y, m + 1, 0).getDate();
  const end = to ?? (from && hover && key(hover) > key(from) ? hover : null);
  return (
    <div className="fdr-month">
      <div className="fdr-month__title" id={`fdr-m-${y}-${m}`}>
        {MONTHS[m]} {y}
      </div>
      <div className="fdr-grid" role="grid" aria-labelledby={`fdr-m-${y}-${m}`}>
        {DOW.map((d) => (
          <span key={d} className="fdr-dow" role="columnheader">
            {d}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const d = new Date(y, m, i + 1);
          const k = key(d);
          const past = k < key(TODAY);
          const isFrom = same(d, from);
          const isTo = same(d, end);
          const inRange = !!from && !!end && k > key(from) && k < key(end);
          const cls = [
            "fdr-day",
            same(d, TODAY) && "is-today",
            isFrom && "is-start",
            isTo && "is-end",
            inRange && "is-range",
            !to && isTo && "is-preview",
            (d.getDay() === 0 || d.getDay() === 6) && "is-weekend",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <span
              key={k}
              role="gridcell"
              className={`fdr-cell ${inRange ? "is-band" : ""} ${isFrom && end && !same(from, end) ? "is-band-start" : ""} ${isTo && from && !same(from, end) ? "is-band-end" : ""} ${!to ? "is-previewing" : ""}`}
            >
              <button
                type="button"
                className={cls}
                disabled={past}
                tabIndex={same(d, cursor) ? 0 : -1}
                data-date={k}
                aria-selected={isFrom || isTo || undefined}
                aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                onClick={() => onPick(d)}
                onMouseEnter={() => onHover(d)}
              >
                {i + 1}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function Good() {
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [text, setText] = useState<Record<Which, string>>({ from: "", to: "" });
  const [errs, setErrs] = useState<Partial<Record<Which, string>>>({});
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: TODAY.getFullYear(), m: TODAY.getMonth() });
  const [hover, setHover] = useState<Date | null>(null);
  const [cursor, setCursor] = useState<Date>(TODAY);
  const [saved, setSaved] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const toast = useToast();

  // After keyboard navigation, move DOM focus to the cursor day.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    popRef.current?.querySelector<HTMLButtonElement>(`[data-date="${key(cursor)}"]`)?.focus();
  }, [cursor, view, open]);

  // Click outside closes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t) || (t as HTMLElement).closest?.(".fdr-field")) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const setRange = (f: Date | null, t: Date | null) => {
    setFrom(f);
    setTo(t);
    setText({ from: f ? ddmmyyyy(f) : "", to: t ? ddmmyyyy(t) : "" });
    setErrs({});
    setSaved(false);
  };

  const pick = (d: Date) => {
    if (!from || to || key(d) < key(from)) setRange(d, null);
    else setRange(from, d);
    setCursor(d);
  };

  const openAt = (which: Which) => {
    const anchor = (which === "to" ? to ?? from : from) ?? TODAY;
    setView({ y: anchor.getFullYear(), m: anchor.getMonth() });
    setCursor(anchor);
    setOpen(true);
    moveFocus.current = true;
  };

  const commit = (which: Which) => {
    const p = parse(text[which]);
    const label = which === "from" ? "From" : "To";
    if (p === null) {
      if (which === "from") setFrom(null);
      else setTo(null);
      setErrs((e) => ({ ...e, [which]: undefined }));
      return;
    }
    if (p === "invalid") return setErrs((e) => ({ ...e, [which]: `${label} must be a real date, like 18/12/2026` }));
    if (key(p) < key(TODAY)) return setErrs((e) => ({ ...e, [which]: `${label} must be today or in the future` }));
    const f = which === "from" ? p : from;
    const t = which === "to" ? p : to;
    if (f && t && key(t) < key(f)) return setErrs((e) => ({ ...e, [which]: "To must be on or after From" }));
    setErrs((e) => ({ ...e, [which]: undefined }));
    setText((x) => ({ ...x, [which]: ddmmyyyy(p) }));
    if (which === "from") setFrom(p);
    else setTo(p);
    setView({ y: p.getFullYear(), m: p.getMonth() });
    setSaved(false);
  };

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>(".fdr-calbtn")?.focus();
      return;
    }
    if (!(e.key in delta)) return;
    e.preventDefault();
    let next = addDays(cursor, delta[e.key]);
    if (key(next) < key(TODAY)) next = TODAY;
    setCursor(next);
    const idx = next.getFullYear() * 12 + next.getMonth();
    const vIdx = view.y * 12 + view.m;
    // Keep the cursor inside the two visible months.
    const t = idx < vIdx ? idx : idx > vIdx + 1 ? idx - 1 : vIdx;
    if (t !== vIdx) setView({ y: Math.floor(t / 12), m: t % 12 });
    moveFocus.current = true;
  };

  const shift = (n: number) =>
    setView(({ y, m }) => {
      const t = y * 12 + m + n;
      return { y: Math.floor(t / 12), m: t % 12 };
    });
  const second = { y: view.m === 11 ? view.y + 1 : view.y, m: (view.m + 1) % 12 };
  const canBack = view.y * 12 + view.m > TODAY.getFullYear() * 12 + TODAY.getMonth();
  const summary = from && to ? `${short(from)} – ${short(to)} · ${workingDays(from, to)} working day${workingDays(from, to) === 1 ? "" : "s"}` : null;

  const field = (which: Which, label: string) => (
    <div className={`fdr-field ${errs[which] ? "is-error" : ""}`}>
      <label className="dk-label" htmlFor={`fdrg-${which}`}>
        {label}
      </label>
      <span className="dk-hint" id={`fdrg-${which}-hint`}>
        DD/MM/YYYY
      </span>
      {errs[which] && (
        <span className="fdr-err" id={`fdrg-${which}-err`}>
          <Icon name="alert" size={13} stroke={1.9} />
          {errs[which]}
        </span>
      )}
      <div className="fdr-inputwrap">
        <input
          id={`fdrg-${which}`}
          className="dk-input fdr-input"
          inputMode="numeric"
          autoComplete="off"
          value={text[which]}
          onChange={(e) => setText({ ...text, [which]: e.target.value })}
          onBlur={() => commit(which)}
          onKeyDown={(e) => e.key === "Enter" && commit(which)}
          aria-invalid={errs[which] ? true : undefined}
          aria-describedby={`fdrg-${which}-hint${errs[which] ? ` fdrg-${which}-err` : ""}`}
        />
        <button
          type="button"
          className="fdr-calbtn"
          aria-label={`Choose ${label} date`}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => (open ? setOpen(false) : openAt(which))}
        >
          <Icon name="calendar" size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="fdr-root" ref={rootRef}>
      <div className="fdr-card">
        <h2 className="fdr-title">Out of office</h2>
        <p className="fdr-sub">Teammates see this on your avatar and in assignments.</p>
        <div className="fdr-fields">
          {field("from", "From")}
          <span className="fdr-dash" aria-hidden>
            –
          </span>
          {field("to", "To")}
        </div>
        <div className="fdr-anchor">
          {open && (
            <div className="fdr-pop" ref={popRef} role="dialog" aria-label="Choose dates" onKeyDown={onGridKey} onMouseLeave={() => setHover(null)}>
              <div className="fdr-pop__nav">
                <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Previous month" disabled={!canBack} onClick={() => shift(-1)}>
                  <Icon name="chevron-left" size={16} />
                </button>
                <span className="dk-grow" />
                <button type="button" className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Next month" onClick={() => shift(1)}>
                  <Icon name="chevron-right" size={16} />
                </button>
              </div>
              <div className="fdr-pop__months">
                <Month y={view.y} m={view.m} from={from} to={to} hover={hover} cursor={cursor} onPick={pick} onHover={setHover} />
                <Month y={second.y} m={second.m} from={from} to={to} hover={hover} cursor={cursor} onPick={pick} onHover={setHover} />
              </div>
              <div className="fdr-pop__foot">
                <span className={summary ? "" : "dk-faint"}>{summary ?? (from ? "Now pick an end date" : "Pick a start date")}</span>
                <span className="dk-grow" />
                {(from || to) && (
                  <button type="button" className="dk-btn dk-btn--ghost" onClick={() => setRange(null, null)}>
                    Clear
                  </button>
                )}
                <button type="button" className="dk-btn dk-btn--primary" onClick={() => setOpen(false)}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
        <div className={`fdr-summary ${summary ? "" : "is-empty"}`} aria-live="polite">
          {summary ? (
            <>
              <Icon name="calendar" size={14} /> {summary}
            </>
          ) : (
            "Pick a start and end date"
          )}
        </div>
        <div className="dk-field">
          <label className="dk-label" htmlFor="fdrg-msg">
            Auto-reply
          </label>
          <textarea id="fdrg-msg" className="dk-input" rows={2} defaultValue="Away for the holidays. For urgent billing issues, ping Tomás." />
        </div>
        <div className="fdr-actions">
          <button
            className="dk-btn dk-btn--primary"
            disabled={!from || !to || saved}
            onClick={() => {
              setSaved(true);
              toast.show(
                <span className="dk-row">
                  <Icon name="check" size={15} stroke={2} /> Out of office set · {summary}
                </span>,
              );
            }}
          >
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Book Friday 18 December to Friday 1 January, then press Save.",
  height: 540,
};
