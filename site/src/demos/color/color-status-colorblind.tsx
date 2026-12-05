import { useState, type ReactNode } from "react";
import "./color-status-colorblind.css";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { deltaE, simulate, type Cvd } from "./color-shared";
import { CVD_OPTIONS, DemoStrip, Glyph, Meter, Seg, StripToggle, useCvd } from "./color-shared-ui";

type St = "Failed" | "Building" | "Queued" | "Ready" | "Canceled";
const ROWS: { id: string; msg: string; branch: string; who: string; ago: string; st: St }[] = [
  { id: "d81", msg: "Fix invoice currency symbol", branch: "main", who: "tomas", ago: "2m", st: "Building" },
  { id: "d80", msg: "Rate-limit API tokens", branch: "infra/limits", who: "mina", ago: "9m", st: "Failed" },
  { id: "d79", msg: "Onboarding invite step", branch: "main", who: "priya", ago: "14m", st: "Ready" },
  { id: "d78", msg: "Hero copy v3", branch: "atlas/hero", who: "ada", ago: "21m", st: "Queued" },
  { id: "d77", msg: "Proration preview", branch: "billing/prorate", who: "sam", ago: "38m", st: "Failed" },
  { id: "d76", msg: "Audit log CSV export", branch: "main", who: "sam", ago: "1h", st: "Ready" },
  { id: "d75", msg: "Press kit page", branch: "atlas/press", who: "leo", ago: "2h", st: "Canceled" },
  { id: "d74", msg: "SSO enforcement toggle", branch: "main", who: "mina", ago: "3h", st: "Ready" },
];

const DOT: Record<St, string> = { Failed: "#ef4444", Building: "#f59e0b", Queued: "#9ca3af", Ready: "#22c55e", Canceled: "#f87171" };

function Table({ status, onPick, only }: { status: (s: St) => ReactNode; onPick?: (s: St) => void; only?: St }) {
  return (
    <table className="dk-table scb-table">
      <thead>
        <tr>
          <th style={{ width: 1 }}>Status</th>
          <th>Commit</th>
          <th className="scb-hide-sm">Branch</th>
          <th className="dk-num">Age</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.filter((r) => !only || r.st === only).map((r) => (
          <tr key={r.id} onClick={() => onPick?.(r.st)}>
            <td>{status(r.st)}</td>
            <td>
              <span className="dk-row">
                <Avatar id={r.who} size={18} />
                <span className="dk-truncate">{r.msg}</span>
              </span>
            </td>
            <td className="scb-hide-sm">
              <span className="dk-mono dk-tiny scb-branch">{r.branch}</span>
            </td>
            <td className="dk-num dk-faint">{r.ago}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Head({ children }: { children?: ReactNode }) {
  return (
    <div className="scb-head">
      <h2>Deployments</h2>
      <span className="dk-faint dk-small">relay-web · production</span>
      <span className="dk-grow" />
      {children}
    </div>
  );
}

/* ─────────────── Bad ─────────────── */
export function Bad() {
  const [mode, setMode] = useState<Cvd>("none");
  const [picked, setPicked] = useState<St | null>(null);
  const cvd = useCvd();
  const d = deltaE(simulate(DOT.Failed, mode), simulate(DOT.Ready, mode));
  return (
    <div className="scb-root">
      {cvd.defs}
      <div className="scb-main" style={cvd.style(mode)}>
        <Head />
        <Table
          onPick={setPicked}
          status={(s) => <span className="scb-dot" style={{ background: DOT[s] }} title={s} />}
        />
      </div>
      {picked && mode !== "none" && <Note tone="bad">That dot was “{picked}”. Hue was the only thing telling you.</Note>}
      <DemoStrip>
        <Seg label="Simulate" value={mode} onChange={setMode} options={CVD_OPTIONS} />
        <Meter tone={d < 12 ? "bad" : "neutral"}>Failed vs Ready ΔE {d.toFixed(0)}</Meter>
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good ─────────────── */
const GLYPH: Record<St, "fail" | "build" | "queue" | "ready" | "cancel"> = {
  Failed: "fail",
  Building: "build",
  Queued: "queue",
  Ready: "ready",
  Canceled: "cancel",
};
export function Good() {
  const [mode, setMode] = useState<Cvd>("none");
  const [blueOrange, setBlueOrange] = useState(false);
  const [filter, setFilter] = useState<"all" | "Failed">("all");
  const cvd = useCvd();
  const failed = ROWS.filter((r) => r.st === "Failed").length;
  const fg = blueOrange ? { Failed: "#cc4e00", Ready: "#0d74ce" } : { Failed: "#ce2c31", Ready: "#218358" };
  const d = deltaE(simulate(fg.Failed, mode), simulate(fg.Ready, mode));
  return (
    <div className="scb-root">
      {cvd.defs}
      <div className={`scb-main ${blueOrange ? "scb-bo" : ""}`} style={cvd.style(mode)}>
        <Head>
          <div className="scb-filter" role="group" aria-label="Filter">
            <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              All
            </button>
            <button aria-pressed={filter === "Failed"} onClick={() => setFilter("Failed")}>
              <Glyph name="fail" size={12} /> Failed {failed}
            </button>
          </div>
        </Head>
        <Table
            only={filter === "Failed" ? "Failed" : undefined}
            status={(s) => (
              <span className={`scb-pill scb-pill--${s.toLowerCase()}`}>
                <Glyph name={GLYPH[s]} size={13} />
                {s}
              </span>
            )}
          />
      </div>
      {mode !== "none" && <Note tone="good">Colors converge, but ✕ Failed and ✓ Ready still read by shape and word.</Note>}
      <DemoStrip>
        <Seg label="Simulate" value={mode} onChange={setMode} options={CVD_OPTIONS} />
        <StripToggle on={blueOrange} onChange={setBlueOrange}>
          Blue / orange
        </StripToggle>
        <Meter tone="neutral">Failed vs Ready ΔE {d.toFixed(0)} + icon + word</Meter>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch Simulate to Deuteranopia and try to find the failed deploys, then click a dot.",
  height: 450,
};
