import { useEffect, useRef, useState } from "react";
import "./type-tabular-numerals.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, StripButton, StripLabel } from "./typ-shared";

interface Row {
  name: string;
  region: string;
  rps: number;
  p95: number;
  cost: number;
}

const SEED: Row[] = [
  { name: "api-gateway", region: "us-east-1", rps: 1111, p95: 48, cost: 104 },
  { name: "billing-worker", region: "us-east-1", rps: 188, p95: 211, cost: 12.5 },
  { name: "search-indexer", region: "eu-west-1", rps: 972, p95: 117, cost: 41.7 },
  { name: "notifications", region: "us-west-2", rps: 1418, p95: 61, cost: 8.25 },
  { name: "auth", region: "eu-west-1", rps: 811, p95: 19, cost: 23 },
  { name: "exports", region: "us-west-2", rps: 97, p95: 904, cost: 6.1 },
];

// Deterministic jitter so every visit shows the same dance.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function step(rows: Row[], r: () => number): Row[] {
  return rows.map((row, i) => {
    const base = SEED[i];
    // mean-reverting walk around the seed so values keep crossing digit widths (988 ↔ 1,111)
    const rps = Math.max(40, Math.round(row.rps + (base.rps - row.rps) * 0.3 + (r() - 0.5) * base.rps * 0.3));
    const p95 = Math.max(9, Math.round(row.p95 + (base.p95 - row.p95) * 0.3 + (r() - 0.5) * base.p95 * 0.35));
    const cost = Math.max(1, Math.round((row.cost + (base.cost - row.cost) * 0.3 + (r() - 0.5) * base.cost * 0.1) * 100) / 100);
    return { ...row, rps, p95, cost };
  });
}

function useTicker() {
  const [state, setState] = useState({ rows: SEED, prev: SEED });
  const [paused, setPaused] = useState(false);
  const r = useRef(rng(7));
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setState((s) => ({ prev: s.rows, rows: step(s.rows, r.current) }));
    }, 500);
    return () => window.clearInterval(id);
  }, [paused]);
  return { ...state, paused, setPaused };
}

function Controls({ paused, setPaused }: { paused: boolean; setPaused: (v: boolean) => void }) {
  return (
    <DemoStrip>
      <StripLabel>Live feed · ticks every 500ms</StripLabel>
      <span className="dk-grow" />
      <StripButton onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</StripButton>
    </DemoStrip>
  );
}

function Header() {
  return (
    <div className="ttn-head">
      <h3>Deployments</h3>
      <span className="ttn-live">
        <span className="ttn-live__dot" /> Live
      </span>
      <span className="dk-grow" />
      <span className="dk-faint dk-small">Production · last 1m</span>
    </div>
  );
}

const nf = new Intl.NumberFormat("en-US");

export function Bad() {
  const { rows, prev, paused, setPaused } = useTicker();
  return (
    <div className="ttn-root">
      <Controls paused={paused} setPaused={setPaused} />
      <div className="ttn-body">
        <Header />
        <table className="dk-table ttn-table ttn-bad">
          <thead>
            <tr>
              <th>Service</th>
              <th>Requests/s</th>
              <th>p95 latency</th>
              <th>Cost / hr</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.name}>
                <td>
                  <div className="ttn-svc">{row.name}</div>
                </td>
                <td>
                  {nf.format(row.rps)}
                  <Icon name={row.rps >= prev[i].rps ? "chevron-up" : "chevron-down"} size={12} className="ttn-trend" />
                </td>
                <td>{row.p95}ms</td>
                <td>${String(row.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Num({ text }: { text: string }) {
  // Re-key on change so the flash restarts; digits change in place, nothing moves sideways.
  return (
    <span key={text} className="ttn-flash">
      {text}
    </span>
  );
}

export function Good() {
  const { rows, prev, paused, setPaused } = useTicker();
  return (
    <div className="ttn-root">
      <Controls paused={paused} setPaused={setPaused} />
      <div className="ttn-body">
        <Header />
        <table className="dk-table ttn-table ttn-good">
          <colgroup>
            <col />
            <col className="ttn-col" />
            <col className="ttn-col" />
            <col className="ttn-col" />
          </colgroup>
          <thead>
            <tr>
              <th>Service</th>
              <th className="ttn-r">Requests/s</th>
              <th className="ttn-r">p95</th>
              <th className="ttn-r">Cost / hr</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const up = row.rps >= prev[i].rps;
              const rps = nf.format(row.rps);
              const p95 = nf.format(row.p95);
              const cost = `$${row.cost.toFixed(2)}`;
              return (
                <tr key={row.name}>
                  <td>
                    <div className="ttn-svc">{row.name}</div>
                    <div className="ttn-region">{row.region}</div>
                  </td>
                  <td className="ttn-r">
                    <Num key={rps} text={rps} />
                    <Icon name={up ? "chevron-up" : "chevron-down"} size={12} className={`ttn-trend ${up ? "is-up" : "is-down"}`} />
                  </td>
                  <td className="ttn-r">
                    <Num key={p95} text={p95} />
                    <span className="ttn-unit">ms</span>
                  </td>
                  <td className="ttn-r">
                    <Num key={cost} text={cost} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Watch the right edges of the number columns for a few seconds, then Pause and compare the costs down the column.",
  height: 420,
};
