import "./foundations-proximity-form-labels.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { Spinner } from "./fnd-shared";

/** Visible spacer: the real gap between elements. With “Show spacing” on, it's painted and measured. */
function G({ h }: { h: number }) {
  return <i className="pf-gap" style={{ height: h }} data-v={h} aria-hidden />;
}

function SpacingToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="pf-toggle">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /> Show spacing
    </label>
  );
}

const [FIRST, LAST] = ME.name.split(" ");

export function Bad() {
  const [show, setShow] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const ask = (help: string, above: string, below: string) =>
    setNote(`“${help}” — about ${above} or ${below}? It's exactly 16px from both, so spacing can't tell you.`);

  return (
    <div className={`pf-root pf-root--bad ${show ? "pf-show" : ""}`}>
      <div className="pf-scroll">
        <form className="pf-form" onSubmit={(e) => e.preventDefault()}>
          <span className="pf-h">Profile</span>
          <G h={16} />
          <label className="pf-bl" htmlFor="pfb-first">First name</label>
          <G h={16} />
          <input id="pfb-first" className="dk-input" defaultValue={FIRST} />
          <G h={16} />
          <label className="pf-bl" htmlFor="pfb-last">Last name</label>
          <G h={16} />
          <input id="pfb-last" className="dk-input" defaultValue={LAST} />
          <G h={16} />
          <label className="pf-bl" htmlFor="pfb-display">Display name</label>
          <G h={16} />
          <input id="pfb-display" className="dk-input" defaultValue="mina" />
          <G h={16} />
          <span className="pf-bhelp" onMouseEnter={() => ask("Visible to your team", "Display name", "Email")} onClick={() => ask("Visible to your team", "Display name", "Email")}>
            Visible to your team
          </span>
          <G h={16} />
          <label className="pf-bl" htmlFor="pfb-email">Email</label>
          <G h={16} />
          <input id="pfb-email" className="dk-input" defaultValue={ME.email} />
          <G h={16} />
          <span className="pf-bhelp" onMouseEnter={() => ask("Only admins can see this", "Email", "Phone")} onClick={() => ask("Only admins can see this", "Email", "Phone")}>
            Only admins can see this
          </span>
          <G h={16} />
          <label className="pf-bl" htmlFor="pfb-phone">Phone</label>
          <G h={16} />
          <input id="pfb-phone" className="dk-input" placeholder="+1 555 0100" />
          <G h={16} />
          <div>
            <button className="dk-btn dk-btn--primary">Save</button>
          </div>
        </form>
      </div>
      {note && <Note tone="bad">{note}</Note>}
      <SpacingToggle on={show} set={setShow} />
    </div>
  );
}

export function Good() {
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [dirty, setDirty] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const save = (e: FormEvent) => {
    e.preventDefault();
    setState("saving");
    timers.current.push(
      window.setTimeout(() => {
        setState("saved");
        setDirty(false);
      }, 800),
    );
  };
  const touch = () => {
    setDirty(true);
    if (state === "saved") setState("idle");
  };

  return (
    <div className={`pf-root ${show ? "pf-show" : ""}`}>
      <div className="pf-scroll">
        <form className="pf-form" onSubmit={save} onChange={touch}>
          <section className="pf-card" aria-labelledby="pfg-profile">
            <span className="pf-card__h" id="pfg-profile">Profile</span>
            <span className="pf-card__sub">How you appear in Halcyon Labs</span>
            <G h={14} />
            <div className="pf-row">
              <div className="pf-field">
                <label className="pf-label" htmlFor="pfg-first">First name</label>
                <G h={6} />
                <input id="pfg-first" className="dk-input" defaultValue={FIRST} autoComplete="given-name" />
              </div>
              <div className="pf-field">
                <label className="pf-label" htmlFor="pfg-last">Last name</label>
                <G h={6} />
                <input id="pfg-last" className="dk-input" defaultValue={LAST} autoComplete="family-name" />
              </div>
            </div>
            <G h={24} />
            <div className="pf-field">
              <label className="pf-label" htmlFor="pfg-display">Display name</label>
              <G h={6} />
              <input id="pfg-display" className="dk-input" defaultValue="mina" aria-describedby="pfg-display-help" />
              <G h={4} />
              <span className="pf-help" id="pfg-display-help">
                <Icon name="users" size={13} /> Visible to your team
              </span>
            </div>
          </section>
          <G h={16} />
          <section className="pf-card" aria-labelledby="pfg-contact">
            <span className="pf-card__h" id="pfg-contact">Contact</span>
            <span className="pf-card__sub">Private details for sign-in and alerts</span>
            <G h={14} />
            <div className="pf-field">
              <label className="pf-label" htmlFor="pfg-email">Email</label>
              <G h={6} />
              <input id="pfg-email" type="email" className="dk-input" defaultValue={ME.email} autoComplete="email" aria-describedby="pfg-email-help" />
              <G h={4} />
              <span className="pf-help" id="pfg-email-help">
                <Icon name="lock" size={13} /> Only admins can see this
              </span>
            </div>
            <G h={24} />
            <div className="pf-field">
              <label className="pf-label" htmlFor="pfg-phone">
                Phone <span className="dk-faint" style={{ fontWeight: 400 }}>(optional)</span>
              </label>
              <G h={6} />
              <input id="pfg-phone" type="tel" className="dk-input" placeholder="+1 555 0100" autoComplete="tel" />
            </div>
          </section>
          <G h={16} />
          <div className="pf-actions">
            {state === "saved" && (
              <span className="pf-saved" role="status">
                <Icon name="check" size={13} stroke={2.2} /> Saved
              </span>
            )}
            <button className="dk-btn dk-btn--primary" disabled={state === "saving" || (!dirty && state === "saved")} aria-busy={state === "saving"}>
              {state === "saving" ? (<><Spinner size={12} /> Saving</>) : "Save changes"}
            </button>
          </div>
        </form>
      </div>
      {show && <Note tone="good">4–6px inside a field, 24px between fields, cards between sections. Grouping reads before you read.</Note>}
      <SpacingToggle on={show} set={setShow} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "browser",
  height: 540,
  hint: "Which field does “Visible to your team” describe? Then turn on “Show spacing”.",
};
