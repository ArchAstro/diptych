import "./forms-required-optional.css";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

/* ───────────────────────────── Bad ───────────────────────────── */

const BAD_FIELDS = [
  { k: "company", label: "Company name", req: true, auto: "organization" },
  { k: "website", label: "Website", req: false, auto: "url" },
  { k: "vat", label: "VAT number", req: false, auto: "off" },
  { k: "phone", label: "Phone", req: true, auto: "tel" },
  { k: "addr1", label: "Address line 1", req: true, auto: "address-line1" },
  { k: "addr2", label: "Address line 2", req: false, auto: "address-line2" },
] as const;
type BadKey = (typeof BAD_FIELDS)[number]["k"];

export function Bad() {
  const [v, setV] = useState<Record<BadKey, string>>({ company: "Halcyon Labs", website: "", vat: "", phone: "", addr1: "", addr2: "" });
  const [errs, setErrs] = useState<Partial<Record<BadKey, boolean>>>({});
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // The page says everything is required — the code only checks some of it.
    const next: Partial<Record<BadKey, boolean>> = {};
    BAD_FIELDS.forEach((f) => {
      if (f.req && !v[f.k].trim()) next[f.k] = true;
    });
    setErrs(next);
    const skippedOptional = BAD_FIELDS.filter((f) => !f.req && !v[f.k].trim()).length;
    const filledOptional = BAD_FIELDS.filter((f) => !f.req && v[f.k].trim()).map((f) => f.label);
    if (Object.keys(next).length) {
      setNote(
        skippedOptional
          ? "Blank fields you skipped passed, others failed. “All fields are required” wasn't true — so which ones are?"
          : "Required, but nothing on the field said so.",
      );
      return;
    }
    toast.show("Company profile saved");
    setNote(filledOptional.length ? `${filledOptional.join(", ")} were optional all along — that effort was wasted.` : null);
  };

  return (
    <div className="freq-root">
      <form className="freq-card" onSubmit={submit} noValidate>
        <div>
          <h2 className="freq-title">Company profile</h2>
          <p className="freq-bad-banner">All fields are required.</p>
        </div>
        {BAD_FIELDS.map((f) => (
          <div className="freq-field" key={f.k}>
            <label className="dk-label" htmlFor={`freqb-${f.k}`}>
              {f.label}
            </label>
            <input
              id={`freqb-${f.k}`}
              className="dk-input"
              autoComplete={f.auto}
              value={v[f.k]}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setV({ ...v, [f.k]: e.target.value })}
              aria-invalid={errs[f.k] || undefined}
            />
            {errs[f.k] && <div className="freq-bad-err">This field is required</div>}
          </div>
        ))}
        <button className="dk-btn dk-btn--primary freq-submit" type="submit">
          Save profile
        </button>
      </form>
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

// Website was dropped: we can derive it from the work-email domain later.
const GOOD_FIELDS = [
  { k: "company", label: "Company name", req: true, auto: "organization", type: "text" },
  { k: "phone", label: "Phone", req: true, auto: "tel", type: "tel", hint: "We'll only call about billing problems" },
  { k: "vat", label: "VAT number", req: false, auto: "off", type: "text", hint: "Only if you're VAT-registered in the EU or UK" },
  { k: "addr1", label: "Address line 1", req: true, auto: "address-line1", type: "text" },
  { k: "addr2", label: "Address line 2", req: false, auto: "address-line2", type: "text" },
] as const;
type GoodKey = (typeof GOOD_FIELDS)[number]["k"];
const EMPTY_MSG: Partial<Record<GoodKey, string>> = {
  company: "Enter your company name",
  phone: "Enter a phone number, like 020 7946 0000",
  addr1: "Enter the first line of your address",
};

export function Good() {
  const [v, setV] = useState<Record<GoodKey, string>>({ company: "Halcyon Labs", phone: "", vat: "", addr1: "", addr2: "" });
  const [errs, setErrs] = useState<Partial<Record<GoodKey, string>>>({});
  const toast = useToast();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<GoodKey, string>> = {};
    GOOD_FIELDS.forEach((f) => {
      if (f.req && !v[f.k].trim()) next[f.k] = EMPTY_MSG[f.k];
    });
    setErrs(next);
    const first = GOOD_FIELDS.find((f) => next[f.k]);
    if (first) document.getElementById(`freqg-${first.k}`)?.focus({ preventScroll: true });
    else
      toast.show(
        <span className="dk-row">
          <Icon name="check" size={15} stroke={2} /> Company profile saved
        </span>,
      );
  };

  const change = (k: GoodKey) => (e: ChangeEvent<HTMLInputElement>) => {
    setV({ ...v, [k]: e.target.value });
    if (errs[k] && e.target.value.trim()) setErrs({ ...errs, [k]: undefined });
  };

  return (
    <div className="freq-root">
      <form className="freq-card" onSubmit={submit} noValidate>
        <div>
          <h2 className="freq-title">Company profile</h2>
          <p className="freq-legend">
            <span className="freq-star" aria-hidden>
              *
            </span>{" "}
            required
          </p>
        </div>
        {GOOD_FIELDS.map((f) => {
          const hint = "hint" in f ? f.hint : undefined;
          const ids = [hint ? `freqg-${f.k}-hint` : "", errs[f.k] ? `freqg-${f.k}-err` : ""].filter(Boolean).join(" ");
          return (
            <div className={`freq-field ${errs[f.k] ? "is-error" : ""}`} key={f.k}>
              <label className="dk-label" htmlFor={`freqg-${f.k}`}>
                {f.label}
                {f.req ? (
                  <span className="freq-star" aria-hidden>
                    {" "}
                    *
                  </span>
                ) : (
                  <span className="freq-opt"> (optional)</span>
                )}
              </label>
              {hint && (
                <p className="dk-hint" id={`freqg-${f.k}-hint`}>
                  {hint}
                </p>
              )}
              {errs[f.k] && (
                <p className="freq-err" id={`freqg-${f.k}-err`}>
                  <Icon name="alert" size={14} stroke={1.9} />
                  {errs[f.k]}
                </p>
              )}
              <input
                id={`freqg-${f.k}`}
                className={`dk-input ${f.k === "vat" ? "freq-narrow" : ""}`}
                type={f.type}
                autoComplete={f.auto}
                value={v[f.k]}
                onChange={change(f.k)}
                aria-required={f.req || undefined}
                aria-invalid={errs[f.k] ? true : undefined}
                aria-describedby={ids || undefined}
              />
            </div>
          );
        })}
        <button className="dk-btn dk-btn--primary freq-submit" type="submit">
          Save profile
        </button>
      </form>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Fill in only what you think you must, then press Save profile.",
  height: 520,
};
