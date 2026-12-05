import "./data-error-partial.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MRR = [612, 624, 641, 650, 662, 671, 683, 690, 702, 711, 707, 736.5];
const NEW_CUST = [312, 298, 341, 356, 330, 372, 389, 361, 402, 415, 388, 421];
const CHURN_BY_PLAN = [
  { plan: "Starter", v: 3.4 },
  { plan: "Team", v: 2.2 },
  { plan: "Business", v: 1.4 },
  { plan: "Enterprise", v: 0.6 },
];

function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/* ── tiny charts ─────────────────────────────────────────── */

function LineChart({ data }: { data: number[] }) {
  const min = Math.min(...data) * 0.97;
  const max = Math.max(...data) * 1.01;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 100, 40 - ((v - min) / (max - min)) * 40] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  return (
    <div className="dep-chartbox">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="dep-svg" aria-hidden>
        {[10, 20, 30].map((y) => (
          <line key={y} x1="0" x2="100" y1={y} y2={y} className="dep-grid" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={`${d} L100,40 L0,40 Z`} fill="rgb(70 85 230 / 0.08)" />
        <path d={d} fill="none" stroke="var(--dk-accent)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <div className="dep-xaxis">
        {MONTHS.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function ColumnChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  return (
    <div className="dep-chartbox">
      <div className="dep-cols" aria-hidden>
        {data.map((v, i) => (
          <span key={i} style={{ height: `${(v / max) * 100}%` }} className={i === data.length - 1 ? "is-last" : undefined} />
        ))}
      </div>
      <div className="dep-xaxis">
        {MONTHS.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function HBars() {
  const max = 3.6;
  return (
    <div className="dep-hbars">
      {CHURN_BY_PLAN.map((r) => (
        <div key={r.plan} className="dep-hbar">
          <span className="dep-hbar__label">{r.plan}</span>
          <span className="dep-hbar__track">
            <span style={{ width: `${(r.v / max) * 100}%` }} />
          </span>
          <span className="dep-hbar__val">{r.v.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

function Card({ title, children, wide, className }: { title: string; children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <section className={`dk-card dep-card ${wide ? "dep-card--wide" : ""} ${className ?? ""}`} aria-label={title}>
      <h4 className="dep-card__title">{title}</h4>
      {children}
    </section>
  );
}

function Kpi({ label, value, delta, up, bad }: { label: string; value: string; delta: string; up: boolean; bad?: boolean }) {
  return (
    <Card title={label}>
      <div className="dep-kpi__value">{value}</div>
      <div className={`dep-delta ${bad ? "is-bad" : "is-good"}`}>
        {up ? "▲" : "▼"} {delta} <span className="dk-faint">vs Nov</span>
      </div>
    </Card>
  );
}

function Shell({ status, children, right }: { status: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="dep-page">
      <header className="dep-head">
        <div className="dk-grow">
          <h3>Revenue overview</h3>
          <div className="dep-status">{status}</div>
        </div>
        {right}
        <button className="dk-btn">
          <Icon name="calendar" size={14} /> Dec 2026
        </button>
      </header>
      <div className="dep-body">{children}</div>
    </div>
  );
}

/* ─────────────────────────── BAD ─────────────────────────── */

function BadDash({ variant }: { variant: "A" | "B" }) {
  const later = useTimers();
  const [loading, setLoading] = useState(true);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    later(() => setLoading(false), 1500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading)
    return (
      <div className="dep-center">
        <span className="dep-spin" />
      </div>
    );

  if (variant === "A")
    return (
      <div className="dep-center dep-errpage">
        <Icon name="alert" size={28} />
        <h3>Something went wrong.</h3>
        <p className="dk-muted">Error 504</p>
        <button
          className="dk-btn"
          onClick={() => {
            setLoading(true);
            setTries((t) => t + 1);
            later(() => setLoading(false), 1500);
          }}
        >
          Try again
        </button>
        {tries > 0 && <Note tone="bad">One slow service took down MRR, customers and every chart with it.</Note>}
      </div>
    );

  return (
    <Shell status="Updated 9:44 AM">
      <div className="dep-kpis">
        <Kpi label="MRR" value="$736.5K" delta="4.2%" up />
        <Kpi label="Active customers" value="4,812" delta="1.8%" up />
        <Card title="Churn">
          <div className="dep-kpi__value">NaN%</div>
          <div className="dep-delta is-good">▼ NaN% <span className="dk-faint">vs Nov</span></div>
        </Card>
        <Kpi label="ARPA" value="$153" delta="2.3%" up />
      </div>
      <div className="dep-charts">
        <Card title="MRR, last 12 months">
          <LineChart data={MRR} />
        </Card>
        <Card title="New customers">
          <ColumnChart data={NEW_CUST} />
        </Card>
        <Card title="Churn by plan">
          <div className="dep-undef">
            <div className="dep-undef__plot">
              <span className="dep-undef__y">0%</span>
            </div>
            <div className="dep-undef__x">
              <span>undefined</span>
              <span>undefined</span>
              <span>undefined</span>
            </div>
          </div>
        </Card>
      </div>
    </Shell>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

type ChurnState = "loading" | "failed" | "retrying" | "ok";

function GoodDash() {
  const later = useTimers();
  const [ready, setReady] = useState({ mrr: false, cust: false, arpa: false, mrrChart: false, custChart: false });
  const [churn, setChurn] = useState<ChurnState>("loading");
  const [updated, setUpdated] = useState("9:44 AM");
  const [note, setNote] = useState(false);

  useEffect(() => {
    later(() => setReady((r) => ({ ...r, mrr: true, cust: true })), 450);
    later(() => setReady((r) => ({ ...r, arpa: true, mrrChart: true })), 700);
    later(() => setReady((r) => ({ ...r, custChart: true })), 900);
    later(() => setChurn("failed"), 2200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const retry = () => {
    setChurn("retrying");
    later(() => {
      setChurn("ok");
      setUpdated("9:45 AM");
      setNote(true);
      later(() => setNote(false), 2800);
    }, 1200);
  };

  const down = churn === "failed" || churn === "retrying";
  const status =
    churn === "loading" ? (
      <>Loading…</>
    ) : down ? (
      <>
        Updated {updated} · <span className="dep-warn"><span className="dep-warn__dot" />2 widgets unavailable</span>
      </>
    ) : (
      <>Updated {updated}</>
    );

  const skel = <span className="dep-skel" style={{ width: "60%", height: 22 }} />;
  const chartSkel = <span className="dep-skel" style={{ height: 96, width: "100%" }} />;

  const churnError = (compact: boolean) => (
    <div className="dep-err" role="alert">
      <div className="dep-err__head">
        <Icon name="alert" size={15} />
        <strong>Couldn't load churn{compact ? "" : " by plan"}</strong>
      </div>
      <p>The billing service didn't respond. Other metrics are up to date.</p>
      {compact && <p className="dep-err__last">Last known 2.1% · 9:42 AM</p>}
      <button className="dk-btn dep-err__btn" onClick={retry} disabled={churn === "retrying"}>
        {churn === "retrying" ? (
          <>
            <span className="dep-spin dep-spin--sm" /> Retrying
          </>
        ) : (
          <>
            <Icon name="refresh" size={13} /> Retry
          </>
        )}
      </button>
    </div>
  );

  return (
    <Shell status={status}>
      <div className="dep-kpis">
        {ready.mrr ? <Kpi label="MRR" value="$736.5K" delta="4.2%" up /> : <Card title="MRR">{skel}</Card>}
        {ready.cust ? <Kpi label="Active customers" value="4,812" delta="1.8%" up /> : <Card title="Active customers">{skel}</Card>}
        {churn === "ok" ? (
          <Kpi label="Churn" value="2.3%" delta="0.2 pts" up bad />
        ) : down ? (
          <Card title="Churn" className="dep-card--err">
            {churnError(true)}
          </Card>
        ) : (
          <Card title="Churn">{skel}</Card>
        )}
        {ready.arpa ? <Kpi label="ARPA" value="$153" delta="2.3%" up /> : <Card title="ARPA">{skel}</Card>}
      </div>
      <div className="dep-charts">
        <Card title="MRR, last 12 months">{ready.mrrChart ? <LineChart data={MRR} /> : chartSkel}</Card>
        <Card title="New customers">{ready.custChart ? <ColumnChart data={NEW_CUST} /> : chartSkel}</Card>
        <Card title="Churn by plan" className={down ? "dep-card--err" : undefined}>
          {churn === "ok" ? <HBars /> : down ? churnError(false) : chartSkel}
        </Card>
      </div>
      {note && <Note tone="good">Churn recovered in place. Nothing else reloaded.</Note>}
    </Shell>
  );
}

function BadDemo() {
  const [variant, setVariant] = useState<"A" | "B">("A");
  const [run, setRun] = useState(0);
  return (
    <div className="dep-root">
      <div className="dep-ctl">
        <span className="dep-ctl__label">Failure mode</span>
        <div className="dep-seg" role="group" aria-label="Bad variant">
          <button aria-pressed={variant === "A"} onClick={() => setVariant("A")}>
            A · Error page
          </button>
          <button aria-pressed={variant === "B"} onClick={() => setVariant("B")}>
            B · Silent garbage
          </button>
        </div>
        <button className="dep-ctl__btn" onClick={() => setRun((r) => r + 1)}>
          <Icon name="refresh" size={13} /> Reload
        </button>
      </div>
      <div className="dep-app">
        <BadDash key={`${variant}-${run}`} variant={variant} />
      </div>
    </div>
  );
}

function GoodDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="dep-root">
      <div className="dep-ctl">
        <span className="dep-ctl__label">Billing service</span>
        <span className="dk-badge dk-badge--danger">Timing out</span>
        <button className="dep-ctl__btn" onClick={() => setRun((r) => r + 1)}>
          <Icon name="refresh" size={13} /> Reload
        </button>
      </div>
      <div className="dep-app">
        <GoodDash key={run} />
      </div>
    </div>
  );
}

export function Bad() {
  return <BadDemo />;
}
export function Good() {
  return <GoodDemo />;
}

export const meta: DemoModule["meta"] = {
  hint: "Wait for the dashboard to load, try both Bad variants, then hit Retry on the Good churn card.",
  height: 500,
};
