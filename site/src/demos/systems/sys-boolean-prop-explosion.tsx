import { useState } from "react";
import "./sys-boolean-prop-explosion.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DSeg, DSwitch, Meter } from "./sys-shared";

const FLAGS = [
  "primary",
  "secondary",
  "danger",
  "ghost",
  "outline",
  "small",
  "large",
  "iconLeft",
  "iconRight",
  "iconOnly",
  "loading",
  "disabled",
  "fullWidth",
  "rounded",
] as const;
type Flag = (typeof FLAGS)[number];

function conflicts(on: Set<Flag>): string[] {
  const out: string[] = [];
  const emph = (["primary", "secondary", "ghost", "outline"] as Flag[]).filter((f) => on.has(f));
  if (emph.length > 1) out.push(`${emph.join(" + ")}: which emphasis wins?`);
  if (on.has("danger") && (on.has("secondary") || on.has("ghost"))) out.push("danger + " + (on.has("ghost") ? "ghost" : "secondary") + ": undefined colors");
  if (on.has("small") && on.has("large")) out.push("small + large: both sizes applied");
  if (on.has("iconOnly") && (on.has("iconLeft") || on.has("iconRight"))) out.push("iconOnly + iconLeft/Right: two icons");
  if (on.has("iconOnly")) out.push("iconOnly still renders the label, no aria-label prop");
  if (on.has("loading") && on.has("disabled")) out.push("loading + disabled: two dimmed states");
  return out;
}

export function Bad() {
  const [on, setOn] = useState<Set<Flag>>(new Set(["primary", "iconLeft"]));
  const toggle = (f: Flag) =>
    setOn((s) => {
      const n = new Set(s);
      if (n.has(f)) n.delete(f);
      else n.add(f);
      return n;
    });
  const issues = conflicts(on);
  const cls = FLAGS.filter((f) => on.has(f)).map((f) => `sysbp-x-${f}`).join(" ");
  const props = FLAGS.filter((f) => on.has(f));
  return (
    <div className="sysbp-root">
      <div className="sysbp-in">
      <aside className="sysbp-panel" aria-label="Button props">
        <div className="sysbp-ptitle">
          <span>Props</span>
          <span className="sysbp-faint">ButtonProps · 14 booleans</span>
        </div>
        <div className="sysbp-checks">
          {FLAGS.map((f) => (
            <label key={f} className="sysbp-check">
              <input type="checkbox" checked={on.has(f)} onChange={() => toggle(f)} />
              <code>{f}</code>
            </label>
          ))}
        </div>
        <Meter tone="bad">16,384 combinations · 15,900 invalid</Meter>
      </aside>
      <section className="sysbp-preview">
        <div className={`sysbp-stage ${issues.length ? "is-broken" : ""}`}>
          <button className={`sysbp-x ${cls}`}>
            {on.has("loading") && <span className="sysbp-x-spin" aria-hidden />}
            {(on.has("iconLeft") || on.has("iconOnly")) && <Icon name="trash" size={15} />}
            <span>Delete project</span>
            {on.has("iconRight") && <Icon name="chevron-down" size={15} />}
          </button>
          {issues.length > 0 && (
            <ul className="sysbp-warn" role="alert">
              {issues.map((m) => (
                <li key={m}>
                  <Icon name="alert" size={12} stroke={2} /> {m}
                </li>
              ))}
            </ul>
          )}
        </div>
        <pre className="sysbp-code">
          {"<Button"}
          {props.map((p) => ` ${p}`).join("")}
          {">Delete project</Button>"}
        </pre>
        <p className="sysbp-foot">Precedence lives in CSS source order. Nobody has seen most of these combinations.</p>
      </section>
      </div>
    </div>
  );
}

type Variant = "solid" | "outline" | "ghost";
type Tone = "neutral" | "accent" | "danger";
type Size = "sm" | "md" | "lg";
type Slot = "none" | "leading" | "trailing" | "icon-only";

export function Good() {
  const [variant, setVariant] = useState<Variant>("solid");
  const [tone, setTone] = useState<Tone>("accent");
  const [size, setSize] = useState<Size>("md");
  const [loading, setLoading] = useState(false);
  const [slot, setSlot] = useState<Slot>("none");
  const [aria, setAria] = useState("");
  const iconOnly = slot === "icon-only";
  const blocked = iconOnly && !aria.trim();
  const label = tone === "danger" ? "Delete project" : "Save changes";
  const icon = tone === "danger" ? "trash" : "check";

  const attrs = [`variant="${variant}"`, `tone="${tone}"`, `size="${size}"`];
  if (loading) attrs.push("loading");
  if (slot === "leading") attrs.push(`iconStart={<${icon === "trash" ? "Trash" : "Check"} />}`);
  if (slot === "trailing") attrs.push("iconEnd={<ChevronDown />}");
  if (iconOnly) attrs.push(`icon={<${icon === "trash" ? "Trash" : "Check"} />}`, `aria-label="${aria}"`);

  return (
    <div className="sysbp-root sysbp-good">
      <div className="sysbp-in">
      <aside className="sysbp-panel" aria-label="Button props">
        <div className="sysbp-ptitle">
          <span>Props</span>
          <span className="sysbp-faint">3 enums · 1 flag · 1 slot</span>
        </div>
        <div className="sysbp-fields">
          <span className="sysbp-lbl">variant</span>
          <DSeg label="variant" value={variant} onChange={setVariant} options={["solid", "outline", "ghost"] as const} />
          <span className="sysbp-lbl">tone</span>
          <DSeg label="tone" value={tone} onChange={setTone} options={["neutral", "accent", "danger"] as const} />
          <span className="sysbp-lbl">size</span>
          <DSeg label="size" value={size} onChange={setSize} options={["sm", "md", "lg"] as const} />
          <span className="sysbp-lbl">icon</span>
          <DSeg
            label="icon slot"
            value={slot}
            onChange={setSlot}
            options={[
              { value: "none", label: "none" },
              { value: "leading", label: "start" },
              { value: "trailing", label: "end" },
              { value: "icon-only", label: "only" },
            ]}
          />
          <span className="sysbp-lbl">loading</span>
          <DSwitch on={loading} onChange={setLoading}>
            {loading ? "true" : "false"}
          </DSwitch>
          {iconOnly && (
            <>
              <span className="sysbp-lbl">
                aria-label<em>*</em>
              </span>
              <input
                className={`dk-input sysbp-aria ${blocked ? "is-req" : ""}`}
                placeholder="Required for icon-only"
                value={aria}
                onChange={(e) => setAria(e.target.value)}
                aria-invalid={blocked}
                autoFocus
              />
            </>
          )}
        </div>
        <Meter tone="good" icon={<Icon name="check" size={12} stroke={2.4} />}>
          27 combinations · 27 valid
        </Meter>
      </aside>
      <section className="sysbp-preview">
        <div className="sysbp-stage">
          {blocked ? (
            <div className="sysbp-tserr" role="alert">
              <b>TS2322</b> Property <code>'aria-label'</code> is missing. Icon-only buttons need an accessible name.
            </div>
          ) : (
            <button
              className="sysbp-ds"
              data-variant={variant}
              data-tone={tone}
              data-size={size}
              data-icon-only={iconOnly || undefined}
              aria-busy={loading || undefined}
              aria-label={iconOnly ? aria : undefined}
              title={iconOnly ? aria : undefined}
            >
              <span className="sysbp-ds__in">
                {(slot === "leading" || iconOnly) && <Icon name={icon} size={size === "lg" ? 17 : 15} stroke={1.8} />}
                {!iconOnly && <span>{label}</span>}
                {slot === "trailing" && <Icon name="chevron-down" size={size === "lg" ? 17 : 15} stroke={1.8} />}
              </span>
              {loading && <span className="sysbp-ds__spin" aria-hidden />}
            </button>
          )}
        </div>
        <pre className="sysbp-code">
          {"<Button " + attrs.join(" ") + (iconOnly ? " />" : `>${label}</Button>`)}
        </pre>
        <p className="sysbp-foot">Emphasis, meaning and size are separate questions, so every answer combines.</p>
      </section>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Left: tick ghost, outline, small and large. Right: try any combination, then pick icon “only”.",
  height: 440,
};
