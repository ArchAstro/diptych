import { useState, type CSSProperties } from "react";
import "./sys-one-off-values-lint.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch, Meter } from "./sys-shared";

/** One settings page, rendered from a style table so Bad and Good differ only in values. */
interface Look {
  page: CSSProperties;
  title: CSSProperties;
  card: CSSProperties;
  label: CSSProperties;
  row2: CSSProperties;
  input: CSSProperties;
  hint: CSSProperties;
  toggles: CSSProperties;
  btn: CSSProperties;
  divider: CSSProperties;
}
type Lint = Record<keyof Look, string>;

function Page({ look, lint }: { look: Look; lint: Lint }) {
  const [digest, setDigest] = useState(true);
  const [mentions, setMentions] = useState(true);
  return (
    <div className="sysln-page" style={look.page} data-lint={lint.page}>
      <h2 className="sysln-title" style={look.title} data-lint={lint.title}>
        Profile
      </h2>
      <div className="sysln-card" style={look.card} data-lint={lint.card}>
        <div className="sysln-row">
          <span className="sysln-label" style={look.label} data-lint={lint.label}>
            Full name
          </span>
          <span className="sysln-field" data-lint={lint.input}>
            <input className="sysln-input" style={look.input} defaultValue="Mina Park" aria-label="Full name" />
          </span>
        </div>
        <div className="sysln-row" style={look.row2} data-lint={lint.row2}>
          <span className="sysln-label" style={look.label}>
            Email
          </span>
          <span className="sysln-field">
            <input className="sysln-input" style={{ ...look.input }} defaultValue="mina@halcyon.test" aria-label="Email" />
            <span className="sysln-hint" style={look.hint} data-lint={lint.hint}>
              Used for sign-in and notifications.
            </span>
          </span>
        </div>
        <hr className="sysln-div" style={look.divider} data-lint={lint.divider} />
        <div className="sysln-toggles" style={look.toggles} data-lint={lint.toggles}>
          <label className="sysln-tg">
            <span>Daily digest</span>
            <input type="checkbox" role="switch" checked={digest} onChange={() => setDigest((v) => !v)} />
          </label>
          <label className="sysln-tg">
            <span>@mentions</span>
            <input type="checkbox" role="switch" checked={mentions} onChange={() => setMentions((v) => !v)} />
          </label>
        </div>
      </div>
      <div className="sysln-foot">
        <button className="sysln-btn sysln-btn--sec" style={look.btn}>
          Cancel
        </button>
        <button className="sysln-btn" style={look.btn} data-lint={lint.btn}>
          Save
        </button>
      </div>
    </div>
  );
}

const BAD: Look = {
  page: { padding: 13 },
  title: { fontSize: 15.5, marginBottom: 9 },
  card: { padding: "14px 15px", gap: 7 },
  label: { color: "#6B7281" },
  row2: { paddingLeft: 3, marginTop: 4 },
  input: { height: 35, borderRadius: 6 },
  hint: { color: "#6b7280", fontSize: 11.5 },
  toggles: { gap: 9, paddingTop: 1 },
  btn: { borderRadius: 5, height: 31 },
  divider: { background: "#E5E7EA" },
};
const BAD_LINT: Lint = {
  page: "padding: 13px",
  title: "font-size: 15.5px",
  card: "gap: 7px",
  label: "#6B7281 ≠ #6B7280",
  row2: "padding-left: 3px",
  input: "height: 35px",
  hint: "font-size: 11.5px",
  toggles: "gap: 9px",
  btn: "radius: 5px",
  divider: "#E5E7EA",
};

const GOOD: Look = {
  page: { padding: "var(--space-inset-md)" },
  title: { fontSize: "var(--font-size-title)", marginBottom: "var(--space-stack-sm)" },
  card: { padding: "var(--space-inset-md)", gap: "var(--space-stack-sm)" },
  label: { color: "var(--color-text-muted)" },
  row2: {},
  input: { height: "var(--control-height-md)", borderRadius: "var(--radius-md)" },
  hint: { color: "var(--color-text-subtle)", fontSize: "var(--font-size-sm)" },
  toggles: { gap: "var(--space-stack-sm)" },
  btn: { borderRadius: "var(--radius-md)", height: "var(--control-height-sm)" },
  divider: { background: "var(--color-border-default)" },
};
const GOOD_LINT: Lint = {
  page: "space.inset.md",
  title: "font.size.title",
  card: "space.stack.sm",
  label: "color.text.muted",
  row2: "space.stack.sm",
  input: "control.height.md",
  hint: "color.text.subtle",
  toggles: "space.stack.sm",
  btn: "radius.md",
  divider: "color.border.default",
};

export function Bad() {
  const [overlay, setOverlay] = useState(false);
  return (
    <div className={`sysln-root ${overlay ? "is-lint" : ""}`}>
      <div className="sysln-main">
        <Page look={BAD} lint={BAD_LINT} />
        <div className="sysln-editor">
          <div className="sysln-ed__bar">
            <Icon name="file" size={12} /> settings.css
            <span className="sysln-ed__ok">
              <Icon name="check" size={11} stroke={2.4} /> 0 problems · no token rules configured
            </span>
          </div>
          <pre className="sysln-ed__code">
            <span className="sysln-ln">14</span>.settings-card {"{"} padding: <mark>14px 15px</mark>; gap: <mark>7px</mark>; {"}"}
            {"\n"}
            <span className="sysln-ln">15</span>.field-label {"{"} color: <mark>#6B7281</mark>; {"}"}
          </pre>
        </div>
      </div>
      {overlay && <Note tone="bad">41 off-system values on one page. 10 shown, 31 more in settings.css.</Note>}
      <DemoStrip>
        <DSwitch on={overlay} onChange={setOverlay}>
          Lint overlay
        </DSwitch>
        <Meter tone={overlay ? "bad" : "neutral"}>{overlay ? "41 off-system values" : "Looks fine?"}</Meter>
      </DemoStrip>
    </div>
  );
}

const SCALE = [0, 4, 8, 12, 16, 20, 24, 32];
const TOKEN_FOR: Record<number, string> = { 4: "--space-inset-xs", 8: "--space-inset-sm", 12: "--space-inset-md", 16: "--space-inset-lg", 20: "--space-inset-xl", 24: "--space-inset-2xl", 32: "--space-inset-3xl", 0: "--space-0" };

function lintValue(v: string): { ok: true } | { ok: false; px: number; fix: string } {
  const s = v.trim();
  if (/^var\(--space-[a-z0-9-]+\)$/.test(s)) return { ok: true };
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec(s);
  const n = m ? Number(m[1]) : NaN;
  if (Number.isFinite(n)) {
    const near = SCALE.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
    return { ok: false, px: near, fix: `var(${TOKEN_FOR[near]})` };
  }
  return { ok: false, px: 12, fix: "var(--space-inset-md)" };
}

export function Good() {
  const [overlay, setOverlay] = useState(false);
  const [val, setVal] = useState("13px");
  const res = lintValue(val);
  return (
    <div className={`sysln-root sysln-good ${overlay ? "is-lint" : ""}`}>
      <div className="sysln-main">
        <Page look={GOOD} lint={GOOD_LINT} />
        <div className="sysln-editor">
          <div className="sysln-ed__bar">
            <Icon name="file" size={12} /> settings.css
            {res.ok ? (
              <span className="sysln-ed__ok">
                <Icon name="check" size={11} stroke={2.4} /> 0 problems · commit allowed
              </span>
            ) : (
              <span className="sysln-ed__err">
                <Icon name="x" size={11} stroke={2.4} /> 1 error · commit blocked
              </span>
            )}
          </div>
          <div className="sysln-ed__code">
            <span className="sysln-ln">14</span>.settings-card {"{"} padding:{" "}
            <input
              className={`sysln-ed__in ${res.ok ? "" : "is-err"}`}
              value={val}
              onChange={(e) => setVal(e.target.value)}
              aria-label="padding value"
              spellCheck={false}
              size={Math.max(4, val.length)}
            />
            ; {"}"}
          </div>
          {!res.ok && (
            <div className="sysln-ed__msg" role="alert">
              <code>primer/spacing</code> {val.trim() || "value"} is off-scale. Use <code>{res.fix}</code> ({res.px}px).
              <button className="sysln-fix" onClick={() => setVal(res.fix)}>
                Quick fix
              </button>
            </div>
          )}
        </div>
      </div>
      <DemoStrip>
        <DSwitch on={overlay} onChange={setOverlay}>
          Lint overlay
        </DSwitch>
        <Meter tone="good" icon={<Icon name="check" size={12} stroke={2.4} />}>
          0 off-system values
        </Meter>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Flip Lint overlay in both. On the right, apply the Quick fix, then type another px value.",
  height: 470,
};
