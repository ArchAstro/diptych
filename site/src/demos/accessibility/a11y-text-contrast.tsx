import "./a11y-text-contrast.css";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { LabBar, Seg, apca, contrast } from "./_shared";

type View = "normal" | "glare" | "blur";
const VIEW_OPTS: { value: View; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "glare", label: "Sunlight glare" },
  { value: "blur", label: "Low vision" },
];
const VIEW_FILTER: Record<View, string> = {
  normal: "none",
  glare: "contrast(0.6) brightness(1.18)",
  blur: "blur(1.1px) contrast(0.85)",
};

interface Palette {
  ink: string;
  label: string;
  placeholder: string;
  helper: string;
  border: string;
  secondary: string;
  helperSize: number;
}

const BG = "#ffffff";

const BAD: Palette = { ink: "#16181d", label: "#aaaaaa", placeholder: "#aaaaaa", helper: "#bbbbbb", border: "#e5e5e5", secondary: "#b3b3b3", helperSize: 12 };
const GOOD: Palette = { ink: "#16181d", label: "#16181d", placeholder: "#6b7079", helper: "#5c6270", border: "#8a909b", secondary: "#5c6270", helperSize: 13 };

function Meter({ fg, what, min, showApca }: { fg: string; what: string; min: number; showApca?: boolean }) {
  const r = contrast(fg, BG);
  const pass = r >= min;
  return (
    <span className={`tc-meter ${pass ? "tc-meter--pass" : "tc-meter--fail"}`} aria-label={`${what}: ${r.toFixed(1)} to 1, ${pass ? "passes" : "fails"}`}>
      <span className="tc-meter__what">{what}</span>
      <b>{r.toFixed(1)}:1</b>
      <span className="tc-meter__verdict">{pass ? "PASS" : "FAIL"}</span>
      {showApca && <span className="tc-meter__apca">Lc {Math.abs(apca(fg, BG)).toFixed(0)}</span>}
    </span>
  );
}

function Row({ children, meters }: { children: ReactNode; meters: ReactNode }) {
  return (
    <div className="tc-row">
      <div className="tc-subject">{children}</div>
      <div className="tc-meters">{meters}</div>
    </div>
  );
}

function Toggle({ label, defaultOn }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="a11y-switch" onClick={() => setOn(!on)}>
      <span className="a11y-switch__track" aria-hidden="true">
        <span className="a11y-switch__thumb" />
      </span>
    </button>
  );
}

function Demo({ p, good }: { p: Palette; good: boolean }) {
  const [view, setView] = useState<View>("normal");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const vars = {
    "--tc-filter": VIEW_FILTER[view],
    "--tc-placeholder": p.placeholder,
    "--tc-border": p.border,
  } as CSSProperties;
  const typed = email.length > 0 || pw.length > 0;

  return (
    <div className={`tc-root ${good ? "tc-good" : "tc-bad"}`} style={vars}>
      <LabBar label="Simulate">
        <Seg label="Viewing conditions" value={view} options={VIEW_OPTS} onChange={setView} />
      </LabBar>
      <div className="tc-scroll">
        <form className="tc-card" onSubmit={(e) => e.preventDefault()}>
          <Row meters={null}>
            <h3 className="tc-title" style={{ color: p.ink }}>
              Sign in to Relay
            </h3>
          </Row>
          {good ? (
            <>
              <Row meters={<><Meter fg={p.label} what="label" min={4.5} showApca /><Meter fg={p.border} what="border" min={3} /></>}>
                <label className="dk-field">
                  <span className="dk-label" style={{ color: p.label }}>
                    Work email
                  </span>
                  <input className="dk-input tc-input" type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
              </Row>
              <Row meters={<Meter fg={p.placeholder} what="placeholder" min={4.5} showApca />}>
                <label className="dk-field">
                  <span className="dk-label" style={{ color: p.label }}>
                    Password
                  </span>
                  <input className="dk-input tc-input" type="password" placeholder="At least 8 characters" aria-describedby="tc-good-help" value={pw} onChange={(e) => setPw(e.target.value)} />
                </label>
              </Row>
              <Row meters={<Meter fg={p.helper} what="helper" min={4.5} showApca />}>
                <p id="tc-good-help" style={{ color: p.helper, fontSize: p.helperSize }}>
                  Use 8 or more characters, including a number.
                </p>
              </Row>
            </>
          ) : (
            <>
              <Row meters={<><Meter fg={p.placeholder} what="label" min={4.5} /><Meter fg={p.border} what="border" min={3} /></>}>
                <input className="dk-input tc-input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Row>
              <Row meters={null}>
                <input className="dk-input tc-input" type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
              </Row>
              <Row meters={<Meter fg={p.helper} what="helper" min={4.5} />}>
                <p style={{ color: p.helper, fontSize: p.helperSize }}>Use 8 or more characters, including a number.</p>
              </Row>
            </>
          )}
          <Row meters={null}>
            <button type="submit" className="dk-btn dk-btn--primary tc-submit">
              Sign in
            </button>
          </Row>
        </form>

        <div className="tc-card">
          <Row meters={null}>
            <h3 className="tc-title tc-title--sm" style={{ color: p.ink }}>
              Notifications
            </h3>
          </Row>
          {[
            ["Email notifications", "Mentions, assignments and replies", true],
            ["Desktop alerts", "Only while Relay is in the background", false],
          ].map(([title, sub, on], i) => (
            <Row key={String(title)} meters={i === 0 ? <Meter fg={p.secondary} what="secondary" min={4.5} showApca={good} /> : null}>
              <div className="tc-setting">
                <div className="dk-grow">
                  <div style={{ color: p.ink, fontWeight: 500 }}>{title}</div>
                  <div style={{ color: p.secondary, fontSize: p.helperSize }}>{sub}</div>
                </div>
                <Toggle label={String(title)} defaultOn={Boolean(on)} />
              </div>
            </Row>
          ))}
        </div>
      </div>
      {!good && typed && (
        <div className="tc-note-wrap">
          <Note tone="bad">The label vanished as you typed. Which field was this again?</Note>
        </div>
      )}
    </div>
  );
}

export function Bad() {
  return <Demo p={BAD} good={false} />;
}

export function Good() {
  return <Demo p={GOOD} good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Type in the email field, then switch to Sunlight glare.",
  height: 540,
};
