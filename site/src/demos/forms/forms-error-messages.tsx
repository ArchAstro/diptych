import "./forms-error-messages.css";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";

const TODAY = "2026-12-05";
const START = {
  name: "Billing v2",
  key: "Billing-2",
  budget: "12,000",
  lead: "tomas",
  desc: "Move invoicing to the new ledger, add proration previews and dunning emails.",
  start: "2026-11-20",
};
type Vals = typeof START;
type Key = keyof Vals;

const MSG: Partial<Record<Key, string>> = {
  key: "Project key must be 2 to 10 capital letters, like MKT",
  start: "Start date must be today or in the future",
};
function validate(v: Vals): Partial<Record<Key, string>> {
  const e: Partial<Record<Key, string>> = {};
  if (!v.name.trim()) e.name = "Enter a project name";
  if (!/^[A-Z]{2,10}$/.test(v.key.trim())) e.key = MSG.key;
  if (!v.start) e.start = "Enter a start date";
  else if (v.start < TODAY) e.start = MSG.start;
  return e;
}

function Chrome({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="ferr-root">
      <div className="ferr-tabstrip">
        <div className="ferr-tab">
          <span className="ferr-favicon">R</span>
          <span className="dk-truncate">{title} — Relay</span>
        </div>
      </div>
      {children}
      <div className="ferr-footer">{footer}</div>
    </div>
  );
}

/* ───────────────────────────── Bad ───────────────────────────── */

export function Bad() {
  const [v, setV] = useState<Vals>(START);
  const [red, setRed] = useState<Partial<Record<Key, boolean>>>({});
  const [toast, setToast] = useState(false);
  const [note, setNote] = useState(false);
  const [done, setDone] = useState(false);
  const t = useRef<number | undefined>(undefined);
  const ok = useToast();
  useEffect(() => () => window.clearTimeout(t.current), []);

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.value });

  const create = () => {
    const errs = validate(v);
    if (Object.keys(errs).length === 0) {
      setRed({});
      setDone(true);
      ok.show(`Project ${v.key} created`);
      return;
    }
    // Server said 422. Re-render the form from the response: budget wasn't echoed back.
    setRed(Object.fromEntries(Object.keys(errs).map((k) => [k, true])));
    setV((x) => ({ ...x, budget: "" }));
    setToast(true);
    setNote(false);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setToast(false);
      setNote(true);
    }, 3000);
  };

  return (
    <Chrome
      title="New project"
      footer={
        <>
          <button className="dk-btn">Cancel</button>
          <button className="dk-btn dk-btn--primary" onClick={create} disabled={done}>
            Create
          </button>
        </>
      }
    >
      {toast && (
        <div className="ferr-bad-toast" role="alert">
          <Icon name="alert" size={15} /> Error 422: Invalid input. Please try again.
        </div>
      )}
      <div className="ferr-body">
        <h2 className="ferr-h">New project</h2>
        <div className="ferr-field">
          <label className="dk-label" htmlFor="ferrb-name">Project name</label>
          <input id="ferrb-name" className="dk-input" value={v.name} onChange={set("name")} />
        </div>
        <div className="ferr-field">
          <label className="dk-label" htmlFor="ferrb-key">Project key</label>
          <input id="ferrb-key" className={`dk-input ferr-short ${red.key ? "ferr-bad-red" : ""}`} value={v.key} onChange={set("key")} />
        </div>
        <div className="ferr-field">
          <label className="dk-label" htmlFor="ferrb-budget">Budget (USD)</label>
          <input id="ferrb-budget" className="dk-input ferr-short" value={v.budget} onChange={set("budget")} />
        </div>
        <Shared v={v} set={set} prefix="ferrb" />
        <div className="ferr-field">
          <label className="dk-label" htmlFor="ferrb-start">Start date</label>
          <input id="ferrb-start" type="date" className={`dk-input ferr-short ${red.start ? "ferr-bad-red" : ""}`} value={v.start} onChange={set("start")} />
        </div>
      </div>
      {note && <Note tone="bad">Toast gone. Budget wiped. Key is red — why? And scroll down: Start date is red too.</Note>}
      {ok.node}
    </Chrome>
  );
}

function Shared({
  v,
  set,
  prefix,
}: {
  v: Vals;
  set: (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  prefix: string;
}) {
  return (
    <>
      <div className="ferr-field">
        <label className="dk-label" htmlFor={`${prefix}-lead`}>Project lead</label>
        <select id={`${prefix}-lead`} className="dk-input ferr-select" value={v.lead} onChange={set("lead")}>
          {PEOPLE.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="ferr-field">
        <label className="dk-label" htmlFor={`${prefix}-desc`}>Description</label>
        <textarea id={`${prefix}-desc`} className="dk-input" rows={4} value={v.desc} onChange={set("desc")} />
      </div>
    </>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

const ORDER: Key[] = ["name", "key", "start"];

export function Good() {
  const [v, setV] = useState<Vals>(START);
  const [errs, setErrs] = useState<Partial<Record<Key, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sumRef = useRef<HTMLDivElement>(null);
  const ok = useToast();

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    // After a submit, clear a field's message as soon as it's fixed.
    if (submitted && errs[k] && !validate(next)[k]) setErrs((x) => ({ ...x, [k]: undefined }));
  };

  const create = () => {
    const found = validate(v);
    setErrs(found);
    setSubmitted(true);
    if (Object.keys(found).length === 0) {
      setDone(true);
      ok.show(
        <span className="dk-row">
          <Icon name="check" size={15} stroke={2} /> Project {v.key} created
        </span>,
      );
      return;
    }
    bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => sumRef.current?.focus({ preventScroll: true }));
  };

  const goTo = (k: Key) => {
    const body = bodyRef.current;
    const el = document.getElementById(`ferrg-${k}`);
    if (!body || !el) return;
    const group = el.closest(".ferr-field") as HTMLElement | null;
    const top = (group ?? el).getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 12;
    body.scrollTo({ top, behavior: "smooth" });
    el.focus({ preventScroll: true });
  };

  const listed = ORDER.filter((k) => errs[k]);
  const hasErr = listed.length > 0;

  const errMsg = (k: Key) =>
    errs[k] ? (
      <p className="ferr-msg" id={`ferrg-${k}-err`}>
        <Icon name="alert" size={14} stroke={1.9} />
        <span>
          <span className="ferr-sr">Error: </span>
          {errs[k]}
        </span>
      </p>
    ) : null;
  const a11y = (k: Key, hint?: string) => ({
    "aria-invalid": errs[k] ? true : undefined,
    "aria-describedby": [hint, errs[k] ? `ferrg-${k}-err` : ""].filter(Boolean).join(" ") || undefined,
  });

  return (
    <Chrome
      title={hasErr ? "Error: New project" : "New project"}
      footer={
        <>
          <button className="dk-btn">Cancel</button>
          <button className="dk-btn dk-btn--primary" onClick={create} disabled={done}>
            Create
          </button>
        </>
      }
    >
      <div className="ferr-body" ref={bodyRef}>
        {hasErr && (
          <div className="ferr-summary" ref={sumRef} tabIndex={-1} role="alert" aria-labelledby="ferrg-sum">
            <h3 id="ferrg-sum">There is a problem</h3>
            <ul>
              {listed.map((k) => (
                <li key={k}>
                  <a
                    href={`#ferrg-${k}`}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(k);
                    }}
                  >
                    {errs[k]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <h2 className="ferr-h">New project</h2>
        <div className={`ferr-field ${errs.name ? "is-error" : ""}`}>
          <label className="dk-label" htmlFor="ferrg-name">Project name</label>
          {errMsg("name")}
          <input id="ferrg-name" className="dk-input" value={v.name} onChange={set("name")} {...a11y("name")} />
        </div>
        <div className={`ferr-field ${errs.key ? "is-error" : ""}`}>
          <label className="dk-label" htmlFor="ferrg-key">Project key</label>
          <p className="dk-hint" id="ferrg-key-hint">Prefix for issue IDs, like MKT-12</p>
          {errMsg("key")}
          <input
            id="ferrg-key"
            className="dk-input ferr-short dk-mono"
            value={v.key}
            onChange={set("key")}
            spellCheck={false}
            {...a11y("key", "ferrg-key-hint")}
          />
        </div>
        <div className="ferr-field">
          <label className="dk-label" htmlFor="ferrg-budget">Budget (USD)</label>
          <input id="ferrg-budget" className="dk-input ferr-short" inputMode="decimal" value={v.budget} onChange={set("budget")} />
        </div>
        <Shared v={v} set={set} prefix="ferrg" />
        <div className={`ferr-field ${errs.start ? "is-error" : ""}`}>
          <label className="dk-label" htmlFor="ferrg-start">Start date</label>
          {errMsg("start")}
          <input id="ferrg-start" type="date" min={TODAY} className="dk-input ferr-short" value={v.start} onChange={set("start")} {...a11y("start")} />
        </div>
      </div>
      {ok.node}
    </Chrome>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press Create, then try to work out what went wrong and fix it.",
  height: 460,
};
