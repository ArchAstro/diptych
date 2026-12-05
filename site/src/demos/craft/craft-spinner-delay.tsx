import { useEffect, useRef, useState } from "react";
import "./craft-spinner-delay.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbSeg, CbSpinner, CbStrip, fmtMs, now, useLater } from "./craft-shared-b";

const LATENCIES = [50, 150, 600, 2000] as const;
type Latency = (typeof LATENCIES)[number];
const SHOW_DELAY = 200;
const MIN_VISIBLE = 400;
const SAVED_FOR = 1200;
const FLASH = 200;

interface Run {
  id: number;
  latency: number;
  t0: number;
  reqEnd?: number;
  indOn?: number;
  indOff?: number;
  savedOn?: number;
  savedOff?: number;
}

const LINES = [
  { item: "Relay Business · 24 seats", qty: 1, amount: 3360 },
  { item: "SSO add-on", qty: 1, amount: 480 },
  { item: "Priority support (Q1)", qty: 1, amount: 440 },
];

function useTicker(active: boolean) {
  const [, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const loop = () => {
      setT((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

function Invoice({ footer }: { footer: React.ReactNode }) {
  return (
    <div className="csd-doc">
      <div className="csd-doc__head">
        <div>
          <div className="csd-doc__title">
            INV-1042 <span className="dk-badge">Draft</span>
          </div>
          <div className="dk-faint dk-small">Bill to Northwind Traders · Due Dec 20</div>
        </div>
      </div>
      <table className="csd-lines">
        <tbody>
          {LINES.map((l) => (
            <tr key={l.item}>
              <td>{l.item}</td>
              <td className="dk-num dk-faint">×{l.qty}</td>
              <td className="dk-num">${l.amount.toLocaleString("en-US")}.00</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="csd-doc__foot">
        {footer}
        <span className="dk-grow" />
        <span className="csd-total">
          <span className="dk-faint">Total</span> <b>$4,280.00</b>
        </span>
      </div>
    </div>
  );
}

function Log({ runs, tone, t }: { runs: Run[]; tone: "bad" | "good"; t: number }) {
  const scale = Math.max(900, ...runs.map((r) => (r.reqEnd ?? t - r.t0) + (tone === "good" ? SAVED_FOR + 300 : 200)));
  const pct = (ms: number) => `${Math.min(100, (ms / scale) * 100)}%`;
  const flashes = runs.filter((r) => r.indOn != null && r.indOff != null && r.indOff - r.indOn < FLASH).length;
  return (
    <div className="csd-log" aria-label="Save timeline">
      <div className="csd-log__head">
        <span>Last saves</span>
        <span className="csd-legend">
          <i className="csd-k csd-k--req" /> request <i className={`csd-k csd-k--ind-${tone}`} /> spinner visible
          {tone === "good" && (
            <>
              <i className="csd-k csd-k--saved" /> “Saved”
            </>
          )}
        </span>
        <span className="dk-grow" />
        <span className={`csd-flash ${flashes ? "is-bad" : ""}`}>
          Flashes &lt;{FLASH}ms: <b>{flashes}</b>
        </span>
      </div>
      <div className="csd-log__rows">
        {runs.length === 0 && <div className="csd-empty">Click “Save draft”. Each save is drawn here to scale.</div>}
        {runs.map((r) => {
          const live = t - r.t0;
          const reqW = r.reqEnd ?? live;
          const indStart = r.indOn;
          const indEnd = r.indOff ?? (r.indOn != null ? live : undefined);
          const visible = indStart != null && indEnd != null ? indEnd - indStart : 0;
          let verdict: string;
          if (r.indOn == null && r.savedOn != null) verdict = "no spinner → Saved";
          else if (r.indOn == null) verdict = "…";
          else if (r.indOff == null) verdict = `spinner ${fmtMs(visible)}…`;
          else verdict = `spinner ${fmtMs(visible)}${visible < FLASH ? " · flash" : ""}`;
          const bad = r.indOff != null && visible < FLASH;
          return (
            <div key={r.id} className="csd-row">
              <span className="csd-row__lab dk-mono">{fmtMs(r.latency)}</span>
              <span className="csd-track">
                <span className="csd-bar csd-bar--req" style={{ width: pct(reqW) }} />
                {indStart != null && indEnd != null && (
                  <span className={`csd-bar csd-bar--ind-${tone}`} style={{ left: pct(indStart), width: pct(Math.max(2, indEnd - indStart)) }} />
                )}
                {r.savedOn != null && (
                  <span
                    className="csd-bar csd-bar--saved"
                    style={{ left: pct(r.savedOn), width: pct((r.savedOff ?? Math.min(live, r.savedOn + SAVED_FOR)) - r.savedOn) }}
                  />
                )}
              </span>
              <span className={`csd-row__verdict ${bad ? "is-bad" : ""}`}>{verdict}</span>
            </div>
          );
        })}
      </div>
      {runs.length > 0 && <div className="csd-axis dk-mono">
        <span>0</span>
        <span>{fmtMs(scale)}</span>
      </div>}
    </div>
  );
}

function useAutoRunner(click: () => void) {
  const left = useRef(0);
  const clickRef = useRef(click);
  clickRef.current = click;
  return {
    start: (n: number) => {
      left.current = n - 1;
      clickRef.current();
    },
    next: (later: (fn: () => void, ms: number) => void) => {
      if (left.current <= 0) return;
      left.current -= 1;
      later(() => clickRef.current(), 260);
    },
    running: () => left.current > 0,
  };
}

function Controls({ latency, setLatency, onRun, busy, chip }: { latency: Latency; setLatency: (l: Latency) => void; onRun: () => void; busy: boolean; chip: React.ReactNode }) {
  return (
    <CbStrip chip={chip}>
      <CbSeg label="Network" value={latency} options={LATENCIES.map((l) => ({ value: l, label: l >= 1000 ? `${l / 1000}s` : `${l}ms` }))} onChange={setLatency} />
      <CbButton onClick={onRun} disabled={busy}>
        Click 5×
      </CbButton>
    </CbStrip>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [latency, setLatency] = useState<Latency>(150);
  const [runs, setRuns] = useState<Run[]>([]);
  const [busy, setBusy] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [note, setNote] = useState(false);
  const { later } = useLater();
  const seq = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  useTicker(busy || runs.some((r) => r.reqEnd == null));

  const save = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    const id = ++seq.current;
    const t0 = now();
    const lat = latencyRef.current;
    setBusy(true);
    setPressed(true);
    later(() => setPressed(false), 120);
    setRuns((rs) => [...rs.slice(-4), { id, latency: lat, t0, indOn: 0 }]);
    later(() => {
      const d = now() - t0;
      busyRef.current = false;
      setBusy(false);
      setRuns((rs) => rs.map((r) => (r.id === id ? { ...r, reqEnd: d, indOff: d } : r)));
      if (d < FLASH) {
        setNote(true);
        later(() => setNote(false), 1800);
      }
      auto.next(later);
    }, lat);
  };
  const busyRef = useRef(false);
  const latencyRef = useRef(latency);
  latencyRef.current = latency;
  const auto = useAutoRunner(save);

  return (
    <div className="csd-root">
      <Invoice
        footer={
          <>
            <button ref={btn} className={`dk-btn csd-save-bad ${pressed ? "is-pressed" : ""}`} onClick={save} aria-label="Save draft">
              {busy ? <CbSpinner size={16} /> : "Save draft"}
            </button>
            <button className="dk-btn dk-btn--primary">
              <Icon name="send" size={14} /> Send invoice
            </button>
          </>
        }
      />
      <Log runs={runs} tone="bad" t={now()} />
      <Controls latency={latency} setLatency={setLatency} onRun={() => auto.start(5)} busy={busy} chip={<CbChip tone="bad" rule="spinner on click, label swapped" />} />
      {note && <Note tone="bad">Spinner flashed for under {FLASH}ms, and “Send invoice” jumped sideways.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ─────────────────────────── */

type Phase = "idle" | "saving" | "saved";

export function Good() {
  const [latency, setLatency] = useState<Latency>(150);
  const [runs, setRuns] = useState<Run[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [inflight, setInflight] = useState(false);
  const [pressed, setPressed] = useState(false);
  const { later, cancel } = useLater();
  const seq = useRef(0);
  const inflightRef = useRef(false);
  const savedTimer = useRef<number | undefined>(undefined);
  const latencyRef = useRef(latency);
  latencyRef.current = latency;
  const anyLive = inflight || phase !== "idle";
  useTicker(anyLive);

  const patch = (id: number, p: Partial<Run>) => setRuns((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const save = () => {
    if (inflightRef.current) return; // in flight: ignore (request carries an idempotency key anyway)
    inflightRef.current = true;
    setInflight(true);
    setPressed(true);
    later(() => setPressed(false), 120);
    const id = ++seq.current;
    const t0 = now();
    const lat = latencyRef.current;
    setRuns((rs) => [...rs.slice(-4), { id, latency: lat, t0 }]);
    let shownAt: number | null = null;
    const showTimer = later(() => {
      shownAt = now();
      cancel(savedTimer.current);
      setPhase("saving");
      patch(id, { indOn: shownAt - t0 });
    }, SHOW_DELAY);
    later(() => {
      const reqEnd = now() - t0;
      cancel(showTimer);
      patch(id, { reqEnd });
      const finish = () => {
        const t = now() - t0;
        inflightRef.current = false;
        setInflight(false);
        setPhase("saved");
        patch(id, shownAt != null ? { indOff: t, savedOn: t } : { savedOn: t });
        cancel(savedTimer.current);
        savedTimer.current = later(() => {
          setPhase("idle");
          patch(id, { savedOff: now() - t0 });
        }, SAVED_FOR);
        auto.next(later);
      };
      if (shownAt == null) finish();
      else later(finish, Math.max(0, MIN_VISIBLE - (now() - shownAt)));
    }, lat);
  };
  const auto = useAutoRunner(save);

  return (
    <div className="csd-root">
      <Invoice
        footer={
          <>
            <button
              className={`dk-btn csd-save ${pressed ? "is-pressed" : ""}`}
              onClick={save}
              aria-busy={inflight}
              aria-live="polite"
              data-phase={phase}
            >
              <span className="csd-stack">
                <span className="csd-lab" data-on={phase === "idle"}>
                  Save draft
                </span>
                <span className="csd-lab" data-on={phase === "saving"}>
                  <CbSpinner size={12} /> Saving…
                </span>
                <span className="csd-lab" data-on={phase === "saved"}>
                  <Icon name="check" size={13} stroke={2.2} /> Saved
                </span>
              </span>
            </button>
            <button className="dk-btn dk-btn--primary">
              <Icon name="send" size={14} /> Send invoice
            </button>
          </>
        }
      />
      <Log runs={runs} tone="good" t={now()} />
      <Controls
        latency={latency}
        setLatency={setLatency}
        onRun={() => auto.start(5)}
        busy={inflight}
        chip={<CbChip tone="good" rule={`delay ${SHOW_DELAY}ms · min ${MIN_VISIBLE}ms`} source="Vercel WIG" />}
      />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click “Save draft” at 50ms and 150ms, then at 2s. Watch the button and the timeline.",
  height: 440,
};
