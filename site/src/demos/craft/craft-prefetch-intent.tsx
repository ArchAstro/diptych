import { useEffect, useRef, useState } from "react";
import "./craft-prefetch-intent.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbSeg, CbStrip, fmtMs, now, useLater } from "./craft-shared-b";

const NETS = [80, 350, 2000] as const;
type Net = (typeof NETS)[number];
const DWELL = 65;
const TTL = 30_000;

interface Inv {
  id: string;
  who: string;
  amount: string;
  status: "Open" | "Paid" | "Overdue" | "Draft";
  due: string;
}
const INVOICES: Inv[] = [
  { id: "INV-1042", who: "Northwind Traders", amount: "$4,280.00", status: "Open", due: "Dec 20" },
  { id: "INV-1041", who: "Acme Robotics", amount: "$1,120.00", status: "Paid", due: "Dec 12" },
  { id: "INV-1040", who: "Globex Studio", amount: "$860.00", status: "Overdue", due: "Nov 30" },
  { id: "INV-1039", who: "Initech", amount: "$2,400.00", status: "Paid", due: "Nov 28" },
  { id: "INV-1038", who: "Umbrella Health", amount: "$3,150.00", status: "Open", due: "Dec 22" },
  { id: "INV-1037", who: "Stark Freight", amount: "$540.00", status: "Draft", due: "—" },
];
const STATUS_TONE: Record<Inv["status"], string> = { Open: "accent", Paid: "success", Overdue: "danger", Draft: "" };

interface Trace {
  row: string;
  origin: number;
  hover?: number;
  fetchStart?: number;
  fetchEnd?: number;
  trigger?: string;
  click?: number;
  content?: number;
  fromCache?: boolean;
}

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

function Timeline({ trace, tone }: { trace: Trace | null; tone: "bad" | "good" }) {
  const t = now();
  const ttc = trace?.click != null && trace.content != null ? trace.content - trace.click : null;
  if (!trace) {
    return (
      <div className="cpi-tl">
        <div className="cpi-tl__head">
          <span>Network timeline</span>
          <span className="dk-grow" />
          <span className="cpi-ttc">
            Time to content <b>–</b>
          </span>
        </div>
        <div className="cpi-tl__empty">Hover an invoice, then click it.</div>
      </div>
    );
  }
  const rel = (abs: number) => abs - trace.origin;
  const end = trace.content ?? t;
  const scale = Math.max(600, rel(end) * 1.08, trace.fetchEnd ? rel(trace.fetchEnd) * 1.08 : 0);
  const pct = (abs: number) => `${Math.max(0, Math.min(100, (rel(abs) / scale) * 100))}%`;
  const width = (a: number, b: number) => `${Math.max(0.6, Math.min(100, ((b - a) / scale) * 100))}%`;
  const prefetched = trace.fetchEnd != null && (trace.click == null || trace.fetchEnd <= trace.click);
  const markers: { at: number; label: string; kind: string }[] = [];
  if (trace.hover != null) markers.push({ at: trace.hover, label: tone === "bad" ? "hover (ignored)" : "hover", kind: "hover" });
  if (trace.click != null) markers.push({ at: trace.click, label: "click", kind: "click" });
  if (trace.content != null) markers.push({ at: trace.content, label: "content", kind: "content" });
  return (
    <div className="cpi-tl" aria-label="Network timeline">
      <div className="cpi-tl__head">
        <span>
          Network · <span className="dk-mono">{trace.row}</span>
        </span>
        {tone === "good" && prefetched && <span className="cpi-ok">prefetched ✓ {trace.trigger ? `on ${trace.trigger}` : ""}</span>}
        <span className="dk-grow" />
        <span className={`cpi-ttc ${ttc != null ? (ttc > 100 ? "is-slow" : "is-fast") : ""}`}>
          Time to content <b>{ttc != null ? fmtMs(ttc) : "–"}</b>
        </span>
      </div>
      <div className="cpi-tl__track">
        {trace.fetchStart != null && (
          <span
            className={`cpi-req ${trace.fetchEnd != null ? "is-done" : ""} cpi-req--${tone}`}
            style={{ left: pct(trace.fetchStart), width: width(trace.fetchStart, trace.fetchEnd ?? t) }}
          >
            <span className="cpi-req__lab">
              GET /invoices/{trace.row} {trace.fetchEnd != null ? fmtMs(trace.fetchEnd - trace.fetchStart) : "…"}
            </span>
          </span>
        )}
        {trace.fromCache && trace.click != null && (
          <span className="cpi-cache" style={{ left: pct(trace.click) }}>
            cache hit
          </span>
        )}
        {markers.map((m, i) => (
          <span key={m.kind} className={`cpi-mk cpi-mk--${m.kind}`} style={{ left: pct(m.at) }}>
            <span className="cpi-mk__lab" data-row={i % 3}>
              {m.label} <span className="dk-faint">{fmtMs(rel(m.at))}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Detail({ inv, loading, onBack }: { inv: Inv; loading: boolean; onBack: () => void }) {
  return (
    <div className="cpi-detail">
      <button className="dk-btn dk-btn--ghost cpi-back" onClick={onBack}>
        <Icon name="arrow-left" size={14} /> Invoices
      </button>
      {loading ? (
        <div className="cpi-skel" aria-busy="true" aria-label="Loading invoice">
          <span style={{ width: 140, height: 18 }} />
          <span style={{ width: 220 }} />
          <span style={{ width: "100%", height: 64, marginTop: 10 }} />
          <span style={{ width: "70%" }} />
        </div>
      ) : (
        <div className="cpi-dbody">
          <div className="cpi-dtitle">
            <h2>{inv.id}</h2>
            <span className={`dk-badge dk-badge--${STATUS_TONE[inv.status]}`}>{inv.status}</span>
          </div>
          <div className="dk-muted">
            {inv.who} · Due {inv.due}
          </div>
          <div className="cpi-dgrid">
            <div>
              <span className="dk-faint dk-small">Amount</span>
              <b>{inv.amount}</b>
            </div>
            <div>
              <span className="dk-faint dk-small">Project</span>
              <b>Billing v2</b>
            </div>
            <div>
              <span className="dk-faint dk-small">Owner</span>
              <b>Tomás Reyes</b>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="cpi-head">
      <span className="dk-faint">Billing v2</span>
      <Icon name="chevron-right" size={12} className="dk-faint" />
      <b>Invoices</b>
    </header>
  );
}

function StatusBadge({ s }: { s: Inv["status"] }) {
  return <span className={`dk-badge dk-badge--${STATUS_TONE[s]}`}>{s}</span>;
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [net, setNet] = useState<Net>(350);
  const [open, setOpen] = useState<Inv | null>(null);
  const [loading, setLoading] = useState(false);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [note, setNote] = useState(false);
  const { later } = useLater();
  useTicker(!!trace && trace.content == null && (trace.click != null || loading));

  const hover = (id: string) => {
    if (open) return;
    const t = now();
    setTrace({ row: id, origin: t, hover: t });
  };
  const click = (inv: Inv) => {
    const t = now();
    setTrace((tr) => ({ ...(tr && tr.row === inv.id ? { ...tr, origin: Math.max(tr.origin, t - 1500) } : { row: inv.id, origin: t }), click: t, fetchStart: t }));
    setOpen(inv);
    setLoading(true);
    later(() => {
      const done = now();
      setLoading(false);
      setTrace((tr) => (tr ? { ...tr, fetchEnd: done } : tr));
      requestAnimationFrame(() => {
        setTrace((tr) => (tr ? { ...tr, content: now() } : tr));
        setNote(true);
        later(() => setNote(false), 2000);
      });
    }, net);
  };

  return (
    <div className="cpi-root">
      <Header />
      <div className="cpi-body">
        {open ? (
          <Detail inv={open} loading={loading} onBack={() => setOpen(null)} />
        ) : (
          <div className="cpi-table" role="table" aria-label="Invoices">
            {INVOICES.map((inv) => (
              <div key={inv.id} className="cpi-row cpi-row--bad" onClick={() => click(inv)} onPointerEnter={() => hover(inv.id)}>
                <span className="dk-mono cpi-id">{inv.id}</span>
                <span className="dk-truncate">{inv.who}</span>
                <StatusBadge s={inv.status} />
                <span className="dk-num">{inv.amount}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <Timeline trace={trace} tone="bad" />
      <CbStrip chip={<CbChip tone="bad" rule="div onClick → fetch on click" />}>
        <CbSeg label="Network" value={net} options={NETS.map((n) => ({ value: n, label: n >= 1000 ? `${n / 1000}s` : `${n}ms` }))} onChange={setNet} />
      </CbStrip>
      {note && <Note tone="bad">Skeleton on every open: the request only started at the click.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ─────────────────────────── */

export function Good() {
  const [net, setNet] = useState<Net>(350);
  const [open, setOpen] = useState<Inv | null>(null);
  const [loading, setLoading] = useState(false);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [cached, setCached] = useState<Record<string, number>>({});
  const [note, setNote] = useState(false);
  const { later, cancel } = useLater();
  const dwell = useRef<number | undefined>(undefined);
  const inflight = useRef<{ id: string; timer: number; waiters: (() => void)[] } | null>(null);
  const cacheRef = useRef<Record<string, number>>({});
  const traceRef = useRef<Trace | null>(null);
  traceRef.current = trace;
  const netRef = useRef(net);
  netRef.current = net;
  useTicker(!!trace && trace.content == null && (trace.fetchStart != null || trace.click != null));

  const isFresh = (id: string) => {
    const at = cacheRef.current[id];
    return at != null && now() - at < TTL;
  };
  const patch = (id: string, p: Partial<Trace>) => setTrace((tr) => (tr && tr.row === id ? { ...tr, ...p } : tr));

  /** Fetch into the cache. One request in flight at a time: a new intent cancels the old one. */
  const fetchInto = (id: string, trigger: string, then?: () => void) => {
    if (isFresh(id)) return then?.();
    if (inflight.current?.id === id) {
      if (then) inflight.current.waiters.push(then);
      return;
    }
    if (inflight.current) cancel(inflight.current.timer);
    const start = now();
    patch(id, { fetchStart: start, trigger });
    const timer = later(() => {
      const end = now();
      cacheRef.current = { ...cacheRef.current, [id]: end };
      setCached(cacheRef.current);
      patch(id, { fetchEnd: end });
      const waiters = inflight.current?.waiters ?? [];
      inflight.current = null;
      waiters.forEach((w) => w());
    }, netRef.current);
    inflight.current = { id, timer, waiters: then ? [then] : [] };
  };

  const intent = (id: string) => {
    if (open) return;
    const t = now();
    if (traceRef.current?.row !== id || traceRef.current.click != null) {
      const fresh = isFresh(id);
      setTrace({ row: id, origin: t, hover: t, ...(fresh ? { fetchStart: t, fetchEnd: t, trigger: "earlier hover" } : {}) });
    }
  };
  const onEnter = (id: string) => {
    intent(id);
    cancel(dwell.current);
    dwell.current = later(() => fetchInto(id, `${DWELL}ms hover`), DWELL);
  };
  const onLeave = () => cancel(dwell.current);
  const onFocus = (id: string) => {
    intent(id);
    fetchInto(id, "focus");
  };
  const onPointerDown = (id: string) => fetchInto(id, "pointerdown");

  const show = (inv: Inv, clickAt: number) => {
    setLoading(false);
    requestAnimationFrame(() => {
      const c = now();
      patch(inv.id, { content: c });
      if (c - clickAt < 100) {
        setNote(true);
        later(() => setNote(false), 1800);
      }
    });
  };
  const click = (inv: Inv) => {
    const t = now();
    const hit = isFresh(inv.id);
    setTrace((tr) => ({ ...(tr && tr.row === inv.id ? { ...tr, origin: Math.max(tr.origin, t - 1500) } : { row: inv.id, origin: t }), click: t, fromCache: hit }));
    setOpen(inv);
    if (hit) return show(inv, t);
    setLoading(true);
    fetchInto(inv.id, "click", () => show(inv, t));
  };

  return (
    <div className="cpi-root">
      <Header />
      <div className="cpi-body">
        {open ? (
          <Detail inv={open} loading={loading} onBack={() => setOpen(null)} />
        ) : (
          <div className="cpi-table" role="table" aria-label="Invoices">
            {INVOICES.map((inv) => (
              <div
                key={inv.id}
                role="row"
                className="cpi-row cpi-row--good"
                onPointerEnter={() => onEnter(inv.id)}
                onPointerLeave={onLeave}
                onPointerDown={() => onPointerDown(inv.id)}
              >
                <a
                  href={`/invoices/${inv.id}`}
                  className="dk-mono cpi-id cpi-link"
                  onFocus={() => onFocus(inv.id)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // real link: new tab still works
                    e.preventDefault();
                    click(inv);
                  }}
                >
                  {inv.id}
                </a>
                <span className="dk-truncate">{inv.who}</span>
                <StatusBadge s={inv.status} />
                <span className="dk-num">{inv.amount}</span>
                {cached[inv.id] != null && (
                  <span className="cpi-tag" aria-hidden>
                    prefetched ✓
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Timeline trace={trace} tone="good" />
      <CbStrip chip={<CbChip tone="good" rule="<a> + prefetch on intent" source="Vercel WIG" />}>
        <CbSeg label="Network" value={net} options={NETS.map((n) => ({ value: n, label: n >= 1000 ? `${n / 1000}s` : `${n}ms` }))} onChange={setNet} />
        <CbButton
          onClick={() => {
            cacheRef.current = {};
            setCached({});
          }}
        >
          Clear cache
        </CbButton>
      </CbStrip>
      {note && <Note tone="good">Rendered from the prefetch cache. No skeleton.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Point at an invoice for a moment, then click it. Compare the timelines and “time to content”.",
  height: 480,
};
