import "./a11y-form-errors.css";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { LabBar, SRStrip, Seg, useScreenReader } from "./_shared";

type Field = "name" | "url" | "email";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const INITIAL: Values = { name: "Acme Design", url: "acme", email: "mina@halcyon" };
const TAKEN = ["acme", "halcyon", "relay", "atlas"];
const LABELS: Record<Field, string> = { name: "Workspace name", url: "Workspace URL", email: "Your email" };
const ORDER: Field[] = ["name", "url", "email"];

function validate(f: Field, v: string): string | undefined {
  const s = v.trim();
  if (f === "name") return s ? undefined : "Enter a workspace name.";
  if (f === "url") {
    if (!s) return "Enter a workspace URL.";
    if (!/^[a-z0-9-]{3,}$/.test(s)) return "Use 3 or more lowercase letters, numbers or hyphens.";
    if (TAKEN.includes(s)) return `That URL is taken. Try ${s}-design.`;
    return undefined;
  }
  if (!s) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return "Enter a full email address, like mina@halcyon.test.";
  return undefined;
}

function validateAll(v: Values): Errors {
  const e: Errors = {};
  for (const f of ORDER) {
    const m = validate(f, v[f]);
    if (m) e[f] = m;
  }
  return e;
}

type Vis = "normal" | "grayscale";
const VIS_OPTS: { value: Vis; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "grayscale", label: "Grayscale" },
];

function Success({ name, onReset }: { name: string; onReset: () => void }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="fe-success" role="status">
      <span className="fe-success__icon" aria-hidden="true">
        <Icon name="check" size={22} stroke={2.4} />
      </span>
      <h3 ref={ref} tabIndex={-1}>
        {name} is ready
      </h3>
      <p className="dk-muted">Invite your team to start tracking work.</p>
      <button type="button" className="dk-btn" onClick={onReset}>
        Start over
      </button>
    </div>
  );
}

/* ── Bad: red borders only, focus stays on submit, nothing announced ─────── */

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const [vals, setVals] = useState<Values>(INITIAL);
  const [bad, setBad] = useState<Errors>({});
  const [vis, setVis] = useState<Vis>("normal");
  const [done, setDone] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 3200);
    return () => window.clearTimeout(t);
  }, [note]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateAll(vals);
    setBad(errs);
    const n = Object.keys(errs).length;
    if (n === 0) return setDone(true);
    sr.say("(silence: the form failed but nothing was announced)", "silent");
    setNote(`${n} fields turned red. No reason given.`);
  };

  return (
    <div ref={rootRef} className="fe-root" tabIndex={-1}>
      <LabBar label="Vision">
        <Seg label="Simulated vision" value={vis} options={VIS_OPTS} onChange={setVis} />
      </LabBar>
      <div className="fe-stage" style={{ filter: vis === "grayscale" ? "grayscale(1)" : undefined }}>
        {done ? (
          <Success
            name={vals.name}
            onReset={() => {
              setDone(false);
              setVals(INITIAL);
              setBad({});
            }}
          />
        ) : (
          <form className="fe-card" noValidate onSubmit={submit}>
            <h3 className="fe-title">Create workspace</h3>
            {ORDER.map((f) => (
              <label key={f} className="dk-field">
                <span className="dk-label">{LABELS[f]}</span>
                <span className={`fe-input-wrap ${f === "url" ? "fe-input-wrap--prefix" : ""}`}>
                  {f === "url" && <span className="fe-prefix">relay.app/</span>}
                  <input
                    className="dk-input fe-input"
                    style={bad[f] ? { borderColor: "#e5484d" } : undefined}
                    value={vals[f]}
                    onChange={(e) => setVals({ ...vals, [f]: e.target.value })}
                  />
                </span>
              </label>
            ))}
            <button type="submit" className="dk-btn dk-btn--primary dk-btn--lg">
              Create workspace
            </button>
          </form>
        )}
      </div>
      {note && (
        <div className="fe-note-wrap">
          <Note tone="bad">{note}</Note>
        </div>
      )}
      <SRStrip lines={sr.lines} empty="Press “Create workspace”." />
    </div>
  );
}

/* ── Good: error summary + inline messages linked to fields ──────────────── */

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
  const sr = useScreenReader(rootRef);
  const uid = useId();
  const id = (s: string) => `fe${uid}-${s}`;
  const [vals, setVals] = useState<Values>(INITIAL);
  const [errs, setErrs] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [vis, setVis] = useState<Vis>("normal");
  const [done, setDone] = useState(false);
  const [focusSummary, setFocusSummary] = useState(0);

  const list = ORDER.filter((f) => errs[f]);

  useEffect(() => {
    if (!focusSummary || !summaryRef.current) return;
    summaryRef.current.focus();
  }, [focusSummary]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = validateAll(vals);
    setErrs(next);
    setSubmitted(true);
    const fields = ORDER.filter((f) => next[f]);
    if (fields.length === 0) return setDone(true);
    setFocusSummary((n) => n + 1);
    const head = fields.length === 1 ? "There is 1 problem" : `There are ${fields.length} problems`;
    sr.say(`${head}. ${fields.map((f) => next[f]).join(" ")}`, "live");
  };

  const onBlur = (f: Field) => {
    if (!submitted) return;
    const m = validate(f, vals[f]);
    setErrs((p) => ({ ...p, [f]: m }));
    if (!m && errs[f]) sr.say(`${LABELS[f]} is now valid.`, "live");
  };

  const jump = (f: Field) => {
    inputs.current[f]?.focus();
  };

  return (
    <div ref={rootRef} className="fe-root fe-good" tabIndex={-1}>
      <LabBar label="Vision">
        <Seg label="Simulated vision" value={vis} options={VIS_OPTS} onChange={setVis} />
      </LabBar>
      <div className="fe-stage" style={{ filter: vis === "grayscale" ? "grayscale(1)" : undefined }}>
        {done ? (
          <Success
            name={vals.name}
            onReset={() => {
              setDone(false);
              setVals(INITIAL);
              setErrs({});
              setSubmitted(false);
            }}
          />
        ) : (
          <form className="fe-card" noValidate onSubmit={submit}>
            <h3 className="fe-title">Create workspace</h3>
            {list.length > 0 && (
              <div ref={summaryRef} className="fe-summary" tabIndex={-1} aria-labelledby={id("sum")} data-sr-manual>
                <h4 id={id("sum")} className="fe-summary__title">
                  <Icon name="alert" size={16} />
                  {list.length === 1 ? "There is 1 problem" : `There are ${list.length} problems`}
                </h4>
                <ul>
                  {list.map((f) => (
                    <li key={f}>
                      <a
                        href={`#${id(f)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          jump(f);
                        }}
                      >
                        {errs[f]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ORDER.map((f) => {
              const err = errs[f];
              const fixed = submitted && !err;
              return (
                <div key={f} className="dk-field">
                  <label className="dk-label" htmlFor={id(f)}>
                    {LABELS[f]}
                  </label>
                  <span className={`fe-input-wrap ${f === "url" ? "fe-input-wrap--prefix" : ""}`}>
                    {f === "url" && (
                      <span className="fe-prefix" aria-hidden="true">
                        relay.app/
                      </span>
                    )}
                    <input
                      ref={(el) => {
                        inputs.current[f] = el;
                      }}
                      id={id(f)}
                      className={`dk-input fe-input ${fixed ? "dk-input--valid" : ""}`}
                      type={f === "email" ? "email" : "text"}
                      aria-invalid={err ? true : undefined}
                      aria-describedby={err ? id(`${f}-err`) : f === "url" ? id("url-hint") : undefined}
                      value={vals[f]}
                      onChange={(e) => setVals({ ...vals, [f]: e.target.value })}
                      onBlur={() => onBlur(f)}
                    />
                    {fixed && (
                      <span className="fe-ok" aria-hidden="true">
                        <Icon name="check" size={14} stroke={2.2} />
                      </span>
                    )}
                  </span>
                  {err ? (
                    <span id={id(`${f}-err`)} className="dk-error fe-err">
                      <Icon name="alert" size={14} />
                      <span>
                        <span className="fe-vh">Error: </span>
                        {err}
                      </span>
                    </span>
                  ) : (
                    f === "url" && (
                      <span id={id("url-hint")} className="dk-hint">
                        Lowercase letters, numbers and hyphens.
                      </span>
                    )
                  )}
                </div>
              );
            })}
            <button type="submit" className="dk-btn dk-btn--primary dk-btn--lg">
              Create workspace
            </button>
          </form>
        )}
      </div>
      <SRStrip lines={sr.lines} empty="Press “Create workspace”." />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press “Create workspace”, then try fixing the errors with only the keyboard.",
  height: 560,
};
