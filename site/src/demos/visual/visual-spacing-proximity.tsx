import { createContext, useContext, useState, type ReactNode } from "react";
import "./visual-spacing-proximity.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { VisControls, VisToggle } from "./vis-shared";

const OverlayCtx = createContext(false);
const SCALE = [4, 8, 16, 24, 32, 48, 64];

/** Explicit spacer so the overlay can show every gap and its value. */
function Gap({ px, kind }: { px: number; kind?: string }) {
  const show = useContext(OverlayCtx);
  const offScale = !SCALE.includes(px);
  return (
    <div className={`vsp-gap${show ? " is-shown" : ""}${offScale ? " is-off" : ""}`} style={{ height: px }} aria-hidden>
      {show && (
        <span className="vsp-gap__tag">
          {px}
          {kind ? ` · ${kind}` : ""}
        </span>
      )}
    </div>
  );
}

function Field({ label, children, labelGap, id }: { label: string; children: ReactNode; labelGap: number; id: string }) {
  return (
    <div className="vsp-field">
      <label className="vsp-label" htmlFor={id}>
        {label}
      </label>
      <Gap px={labelGap} kind={labelGap === 8 ? "space-2" : undefined} />
      {children}
    </div>
  );
}

function useOverlay() {
  const [on, setOn] = useState(false);
  return {
    on,
    controls: (
      <VisControls>
        <VisToggle on={on} onChange={setOn}>
          Show spacing
        </VisToggle>
      </VisControls>
    ),
  };
}

export function Bad() {
  const { on, controls } = useOverlay();
  return (
    <OverlayCtx.Provider value={on}>
      <div className="vsp-root vsp-bad">
        <div className="vsp-scroll">
          <form className="vsp-form" onSubmit={(e) => e.preventDefault()}>
            <h2 className="vsp-h">Profile</h2>
            <Gap px={16} />
            <Field label="Full name" labelGap={16} id="b-name">
              <input id="b-name" className="dk-input" defaultValue={ME.name} />
            </Field>
            <Gap px={16} />
            <Field label="Email" labelGap={16} id="b-email">
              <input id="b-email" className="dk-input" defaultValue={ME.email} />
            </Field>
            <Gap px={13} />
            <Field label="Job title" labelGap={16} id="b-title">
              <input id="b-title" className="dk-input" defaultValue="Design lead" />
            </Field>
            <Gap px={16} />
            <h2 className="vsp-h">Notifications</h2>
            <Gap px={16} />
            <Field label="Email digest" labelGap={16} id="b-digest">
              <select id="b-digest" className="dk-input" defaultValue="daily">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="off">Off</option>
              </select>
            </Field>
            <Gap px={22} />
            <Field label="Mentions" labelGap={16} id="b-mentions">
              <label className="vsp-check">
                <input id="b-mentions" type="checkbox" defaultChecked /> Notify me when someone @mentions me
              </label>
            </Field>
            <Gap px={16} />
            <h2 className="vsp-h">Danger zone</h2>
            <Gap px={16} />
            <Field label="Delete account" labelGap={16} id="b-del">
              <button id="b-del" type="button" className="dk-btn">
                Delete account
              </button>
            </Field>
            <Gap px={16} />
          </form>
        </div>
        {on && <Note tone="bad">Label→field and field→next label are both 16px, so labels belong to nothing. 13 and 22 are off-scale.</Note>}
        {controls}
      </div>
    </OverlayCtx.Provider>
  );
}

export function Good() {
  const { on, controls } = useOverlay();
  const [confirm, setConfirm] = useState(false);
  return (
    <OverlayCtx.Provider value={on}>
      <div className="vsp-root vsp-good">
        <div className="vsp-scroll">
          <form className="vsp-form" onSubmit={(e) => e.preventDefault()}>
            <section aria-labelledby="g-h1">
              <h2 className="vsp-h" id="g-h1">
                Profile
              </h2>
              <Gap px={16} kind="space-3" />
              <Field label="Full name" labelGap={8} id="g-name">
                <input id="g-name" className="dk-input" defaultValue={ME.name} />
              </Field>
              <Gap px={24} kind="space-4" />
              <Field label="Email" labelGap={8} id="g-email">
                <input id="g-email" className="dk-input" defaultValue={ME.email} />
              </Field>
              <Gap px={24} kind="space-4" />
              <Field label="Job title" labelGap={8} id="g-title">
                <input id="g-title" className="dk-input" defaultValue="Design lead" />
              </Field>
            </section>
            <Gap px={32} kind="space-5" />
            <hr className="vsp-rule" />
            <Gap px={32} kind="space-5" />
            <section aria-labelledby="g-h2">
              <h2 className="vsp-h" id="g-h2">
                Notifications
              </h2>
              <Gap px={16} kind="space-3" />
              <Field label="Email digest" labelGap={8} id="g-digest">
                <select id="g-digest" className="dk-input" defaultValue="daily">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="off">Off</option>
                </select>
              </Field>
              <Gap px={24} kind="space-4" />
              <Field label="Mentions" labelGap={8} id="g-mentions">
                <label className="vsp-check">
                  <input id="g-mentions" type="checkbox" defaultChecked /> Notify me when someone @mentions me
                </label>
              </Field>
            </section>
            <Gap px={48} kind="space-6" />
            <hr className="vsp-rule" />
            <Gap px={32} kind="space-5" />
            <section aria-labelledby="g-h3" className="vsp-danger">
              <h2 className="vsp-h vsp-h--danger" id="g-h3">
                <Icon name="alert" size={14} stroke={2} /> Danger zone
              </h2>
              <Gap px={16} kind="space-3" />
              <div className="vsp-danger__row">
                <div>
                  <div className="vsp-label">Delete account</div>
                  <Gap px={4} kind="space-1" />
                  <div className="dk-hint">Removes you from Halcyon Labs and erases your drafts.</div>
                </div>
                <button type="button" className="dk-btn vsp-danger__btn" onClick={() => setConfirm(true)}>
                  Delete…
                </button>
              </div>
            </section>
            <Gap px={64} />
          </form>
        </div>
        {confirm && (
          <div className="dk-backdrop" onClick={() => setConfirm(false)}>
            <div className="dk-dialog" role="alertdialog" aria-label="Delete account" onClick={(e) => e.stopPropagation()}>
              <h3>Delete your account?</h3>
              <p className="dk-muted">This can’t be undone. Your issues stay in the workspace.</p>
              <div className="dk-row" style={{ justifyContent: "flex-end" }}>
                <button className="dk-btn" autoFocus onClick={() => setConfirm(false)}>
                  Cancel
                </button>
                <button className="dk-btn dk-btn--danger" onClick={() => setConfirm(false)}>
                  Delete account
                </button>
              </div>
            </div>
          </div>
        )}
        {on && <Note tone="good">8 binds a label to its field, 24 separates fields, 48–64 separates groups. Every value is on the 4/8 scale.</Note>}
        {controls}
      </div>
    </OverlayCtx.Provider>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Glance at “Email digest”: which heading does it belong to? Then turn on Show spacing.",
  height: 520,
};
