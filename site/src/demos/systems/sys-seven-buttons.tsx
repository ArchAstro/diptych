import { useState, type CSSProperties, type FocusEvent } from "react";
import "./sys-seven-buttons.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch, Meter } from "./sys-shared";

interface Spec {
  id: string;
  label: string;
  where: string;
  team: string;
  h: number;
  r: number;
  bg: string;
  ring: boolean;
  div?: boolean;
  upper?: boolean;
  shadow?: boolean;
  weight?: number;
  fs?: number;
}
const SPECS: Spec[] = [
  { id: "a", label: "Create issue", where: "Issues", team: "Core", h: 36, r: 6, bg: "#4655E6", ring: true },
  { id: "b", label: "Upgrade", where: "Billing", team: "Money", h: 40, r: 999, bg: "#2563EB", ring: true, fs: 14 },
  { id: "c", label: "Save", where: "Settings", team: "Platform", h: 32, r: 4, bg: "#4655E6", ring: false, upper: true, fs: 11.5 },
  { id: "d", label: "Continue", where: "Onboarding", team: "Growth", h: 38, r: 8, bg: "#3B4BDB", ring: false, shadow: true },
  { id: "e", label: "Send invite", where: "Invites", team: "Growth", h: 34, r: 6, bg: "#2563EB", ring: true, div: true },
  { id: "f", label: "Export", where: "Reports", team: "Data", h: 36, r: 8, bg: "#4655E6", ring: true, weight: 700 },
  { id: "g", label: "Add member", where: "Admin", team: "Platform", h: 40, r: 4, bg: "#4655E6", ring: false, fs: 13.5 },
];

function BadButton({ s, onFocus }: { s: Spec; onFocus: (e: FocusEvent<HTMLElement>, s: Spec) => void }) {
  const style: CSSProperties = {
    height: s.h,
    borderRadius: s.r,
    background: s.bg,
    fontSize: s.fs ?? 13,
    fontWeight: s.weight ?? (s.upper ? 700 : 500),
    letterSpacing: s.upper ? "0.06em" : undefined,
    textTransform: s.upper ? "uppercase" : undefined,
    boxShadow: s.shadow ? "0 4px 10px rgb(59 75 219 / 0.45)" : undefined,
    padding: s.r === 999 ? "0 20px" : `0 ${s.h / 3}px`,
  };
  if (s.div) {
    return (
      <div className="sysbt-bad" style={style}>
        {s.label}
      </div>
    );
  }
  return (
    <button className={`sysbt-bad ${s.ring ? "" : "sysbt-noring"}`} style={style} onFocus={(e) => onFocus(e, s)}>
      {s.label}
    </button>
  );
}

export function Bad() {
  const [inspect, setInspect] = useState(false);
  const [lost, setLost] = useState<Spec | null>(null);
  const onFocus = (e: FocusEvent<HTMLElement>, s: Spec) => {
    setLost(!s.ring && e.currentTarget.matches(":focus-visible") ? s : null);
  };
  return (
    <div className="sysbt-root" onBlur={() => setLost(null)}>
      <div className="sysbt-main">
        <div className="sysbt-head">
          <h2>Primary button, as shipped</h2>
          <Meter tone="bad">7 implementations · 5 teams</Meter>
        </div>
        <div className={`sysbt-line ${inspect ? "is-inspect" : ""}`}>
          {SPECS.map((s) => (
            <div key={s.id} className="sysbt-cell">
              <div className="sysbt-slot">
                <span className="sysbt-wrap">
                  <BadButton s={s} onFocus={onFocus} />
                  {inspect && (
                    <>
                      <span className="sysbt-h sysbt-h--bad" style={{ height: s.h }}>
                        <b>{s.h}</b>
                      </span>
                      <span className="sysbt-flags">
                        <i>r{s.r === 999 ? "∞" : s.r}</i>
                        {s.bg !== "#4655E6" && <i>{s.bg}</i>}
                        {!s.ring && <i>no focus ring</i>}
                        {s.div && <i>&lt;div onClick&gt;</i>}
                      </span>
                    </>
                  )}
                </span>
              </div>
              <span className="sysbt-cap">
                {s.where} <span>· {s.team}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="sysbt-ctx">
          <div className="sysbt-ctx__t">Billing · Change plan</div>
          <p className="sysbt-ctx__p">Move Halcyon Labs to Business? You'll be charged $240 today, prorated.</p>
          <div className="sysbt-ctx__f">
            <button className="sysbt-bad-sec">Cancel</button>
            <BadButton s={SPECS[1]} onFocus={onFocus} />
            <BadButton s={SPECS[2]} onFocus={onFocus} />
          </div>
          <span className="sysbt-ctx__n">Three teams' buttons in one footer: 34 · 40 · 32px tall</span>
        </div>
      </div>
      {lost && <Note tone="bad">Focus is on “{lost.label}”. Can you see where? This copy set outline: none.</Note>}
      <DemoStrip>
        <DSwitch on={inspect} onChange={setInspect}>
          Inspect
        </DSwitch>
        <span className="sysbt-tip">
          <kbd>Tab</kbd> through the row: three lose focus, one is skipped
        </span>
      </DemoStrip>
    </div>
  );
}

type V = "solid" | "outline" | "ghost";
type Sz = "sm" | "md" | "lg";
function DSButton({ variant = "solid", size = "md", tone = "accent", children }: { variant?: V; size?: Sz; tone?: "accent" | "danger"; children: React.ReactNode }) {
  return (
    <button className="sysbt-ds" data-variant={variant} data-size={size} data-tone={tone}>
      {children}
    </button>
  );
}

export function Good() {
  const [inspect, setInspect] = useState(false);
  return (
    <div className="sysbt-root sysbt-good">
      <div className="sysbt-main">
        <div className="sysbt-head">
          <h2>Primary button, as shipped</h2>
          <Meter tone="good" icon={<Icon name="check" size={12} stroke={2.4} />}>
            7/7 instances from @ds/button
          </Meter>
        </div>
        <div className={`sysbt-line ${inspect ? "is-inspect" : ""}`}>
          {SPECS.map((s) => (
            <div key={s.id} className="sysbt-cell">
              <div className="sysbt-slot">
                <span className="sysbt-wrap">
                  <DSButton>{s.label}</DSButton>
                  {inspect && (
                    <>
                      <span className="sysbt-h sysbt-h--good" style={{ height: 32 }}>
                        <b>32</b>
                      </span>
                      <span className="sysbt-flags sysbt-flags--good">
                        <i>size=md</i>
                        <i>focus ✓</i>
                      </span>
                    </>
                  )}
                </span>
              </div>
              <span className="sysbt-cap">
                {s.where} <span>· {s.team}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="sysbt-matrix" role="table" aria-label="Button variants by size">
          <div role="row" className="sysbt-mrow sysbt-mhead">
            <span role="columnheader" />
            {(["sm", "md", "lg"] as Sz[]).map((z) => (
              <span role="columnheader" key={z}>
                size="{z}" <em>{z === "sm" ? 28 : z === "md" ? 32 : 40}px</em>
              </span>
            ))}
          </div>
          {(
            [
              ["solid", "accent"],
              ["outline", "accent"],
              ["ghost", "accent"],
              ["solid", "danger"],
            ] as [V, "accent" | "danger"][]
          ).map(([v, t]) => (
            <div role="row" className="sysbt-mrow" key={v + t}>
              <span role="rowheader" className="sysbt-mlabel">
                {v}
                {t === "danger" && <em> · tone=danger</em>}
              </span>
              {(["sm", "md", "lg"] as Sz[]).map((z) => (
                <span role="cell" key={z}>
                  <DSButton variant={v} size={z} tone={t}>
                    {t === "danger" ? "Delete" : "Save"}
                  </DSButton>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <DemoStrip>
        <DSwitch on={inspect} onChange={setInspect}>
          Inspect
        </DSwitch>
        <span className="sysbt-tip">
          <kbd>Tab</kbd> through: every instance shares one focus ring
        </span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on Inspect, then Tab through the row of buttons in each.",
  height: 500,
};
