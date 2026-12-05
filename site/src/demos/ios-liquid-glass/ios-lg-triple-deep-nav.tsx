import { useState } from "react";
import { Icon } from "../kit/Icon";
import "../ios-duo/_shared.css";

interface Domain {
  id: string;
  label: string;
  icon: string;
  subs: { id: string; label: string; count: string; rows: { id: string; title: string; meta: string; amount: string }[] }[];
}

const DOMAINS: Domain[] = [
  {
    id: "payments",
    label: "Payments",
    icon: "credit-card",
    subs: [
      {
        id: "txns",
        label: "Transactions",
        count: "142",
        rows: [
          { id: "ch_91", title: "Acme Studio · Annual", meta: "Succeeded · 4m ago", amount: "$2,400" },
          { id: "ch_90", title: "Northstar Labs", meta: "Succeeded · 18m ago", amount: "$640" },
        ],
      },
      {
        id: "disputes",
        label: "Disputes",
        count: "2",
        rows: [
          { id: "dp_14", title: "Evidence due in 2d", meta: "Needs response · Visa ••4242", amount: "$390" },
          { id: "dp_13", title: "Under review", meta: "Submitted · Mastercard ••8819", amount: "$120" },
        ],
      },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    icon: "file",
    subs: [
      {
        id: "invoices",
        label: "Invoices",
        count: "18",
        rows: [
          { id: "INV-204", title: "Halcyon Design · Oct", meta: "Open · Due Nov 12", amount: "$4,800" },
          { id: "INV-203", title: "Kestrel Systems · Oct", meta: "Paid · Oct 28", amount: "$1,950" },
        ],
      },
      {
        id: "subs",
        label: "Subscriptions",
        count: "64",
        rows: [
          { id: "sub_88", title: "Enterprise · 40 seats", meta: "Active · Renews Dec 1", amount: "$3,200/mo" },
          { id: "sub_87", title: "Pro · 12 seats", meta: "Past due · Retry 1/3", amount: "$480/mo" },
        ],
      },
    ],
  },
  {
    id: "devs",
    label: "Developers",
    icon: "code",
    subs: [
      {
        id: "webhooks",
        label: "Webhooks",
        count: "4",
        rows: [
          { id: "we_01", title: "api.relay.app/stripe", meta: "99.98% delivered · 142ms", amount: "Live" },
          { id: "we_02", title: "staging.relay.app/hook", meta: "2 failing retries", amount: "Warn" },
        ],
      },
      {
        id: "keys",
        label: "API Keys",
        count: "3",
        rows: [
          { id: "rk_live", title: "Production Billing", meta: "Restricted · Last used 1m ago", amount: "Active" },
        ],
      },
    ],
  },
];

export const meta = {
  frame: "duo" as const,
  height: 400,
  hint: "Toggle Open (Duo/iPad) vs Compact (iPhone) and click L1 sections + L2 sub-pages to compare stacked glass bars vs a unified TabSection sidebar.",
};

export function Bad() {
  const [domId, setDomId] = useState("billing");
  const dom = DOMAINS.find((d) => d.id === domId)!;
  const [subId, setSubId] = useState(dom.subs[0].id);
  const sub = dom.subs.find((s) => s.id === subId) ?? dom.subs[0];

  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>3 stacked glass chrome layers</span>
        <span className="duo-warn-tag">Glass on glass on glass</span>
      </div>
      <div className="duo-canvas duo-canvas--col" style={{ padding: 10, gap: 6, background: "linear-gradient(150deg,#e0e7ff,#f3e8ff,#dbeafe)" }}>
        {/* Layer 1: top glass sub-nav strip */}
        <div className="duo-warn-box" style={{ display: "flex", gap: 6, padding: "5px 8px", borderRadius: 999, background: "rgb(255 255 255 / 0.55)", backdropFilter: "blur(12px)", overflowX: "auto" }}>
          {dom.subs.map((s) => (
            <button key={s.id} type="button" style={{ border: 0, borderRadius: 999, padding: "4px 10px", fontSize: 10.5, fontWeight: 600, background: sub.id === s.id ? "#111" : "transparent", color: sub.id === s.id ? "#fff" : "#374151", cursor: "pointer" }} onClick={() => setSubId(s.id)}>
              {s.label}
            </button>
          ))}
          <span style={{ fontSize: 10, color: "#6b7280", alignSelf: "center" }}>+4 hidden →</span>
        </div>
        {/* Layer 2: second floating glass filter strip */}
        <div className="duo-warn-box" style={{ display: "flex", gap: 6, padding: "4px 8px", borderRadius: 999, background: "rgb(255 255 255 / 0.45)", backdropFilter: "blur(10px)", fontSize: 10 }}>
          <span>Status: All ▾</span>
          <span>Date: 30d ▾</span>
          <span>Currency: USD ▾</span>
        </div>
        {/* Squeezed L3 content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, overflow: "hidden" }}>
          {sub.rows.map((r) => (
            <div key={r.id} className="duo-card" style={{ background: "rgb(255 255 255 / 0.55)", backdropFilter: "blur(8px)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><h4>{r.title}</h4><p>{r.meta}</p></div>
              <strong style={{ fontSize: 11 }}>{r.amount}</strong>
            </div>
          ))}
        </div>
        {/* Layer 3: bottom glass domain tabs */}
        <div className="duo-warn-box" style={{ display: "flex", justifyContent: "space-around", padding: "6px 8px", borderRadius: 999, background: "rgb(255 255 255 / 0.65)", backdropFilter: "blur(12px)" }}>
          {DOMAINS.map((d) => (
            <button key={d.id} type="button" style={{ border: 0, background: "transparent", fontSize: 10.5, fontWeight: domId === d.id ? 700 : 500, color: domId === d.id ? "#1d4ed8" : "#374151", cursor: "pointer" }} onClick={() => { setDomId(d.id); setSubId(d.subs[0].id); }}>
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [size, setSize] = useState<"wide" | "compact">("wide");
  const [openSec, setOpenSec] = useState<Record<string, boolean>>({ payments: true, billing: true, devs: true });
  const [domId, setDomId] = useState("billing");
  const [subId, setSubId] = useState("invoices");
  const [compactDepth, setCompactDepth] = useState<"hub" | "list">("hub");

  const dom = DOMAINS.find((d) => d.id === domId)!;
  const sub = dom.subs.find((s) => s.id === subId) ?? dom.subs[0];

  const selectSub = (dId: string, sId: string) => {
    setDomId(dId);
    setSubId(sId);
    setCompactDepth("list");
  };

  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={size === "wide" ? "is-on" : ""} onClick={() => setSize("wide")}>Open (TabSection Sidebar)</button>
          <button type="button" className={size === "compact" ? "is-on" : ""} onClick={() => setSize("compact")}>Compact (Drill-down)</button>
        </div>
        <span className="duo-ok-tag">1 glass layer · opaque content</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: size === "wide" ? "stretch" : "center" }}>
        {size === "wide" ? (
          <>
            {/* Single Liquid Glass sidebar hosting L1 TabSections + L2 sub-items */}
            <aside className="duo-sidebar" style={{ width: 168, overflowY: "auto" }}>
              {DOMAINS.map((d) => {
                const isOpen = !!openSec[d.id];
                return (
                  <div key={d.id} style={{ marginBottom: 4 }}>
                    <button
                      type="button"
                      onClick={() => setOpenSec((prev) => ({ ...prev, [d.id]: !prev[d.id] }))}
                      style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", border: 0, background: "transparent", padding: "4px 8px", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#6b7280", cursor: "pointer" }}
                    >
                      <span>{d.label}</span>
                      <span>{isOpen ? "▾" : "▸"}</span>
                    </button>
                    {isOpen && d.subs.map((s) => {
                      const active = d.id === domId && s.id === sub.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className={`duo-sidebar__item ${active ? "is-on" : ""}`}
                          style={{ width: "100%", justifyContent: "space-between", padding: "5px 8px", fontSize: 11 }}
                          onClick={() => selectSub(d.id, s.id)}
                        >
                          <span>{s.label}</span>
                          <span style={{ fontSize: 10, opacity: 0.65 }}>{s.count}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </aside>
            {/* Opaque L3 Main Content */}
            <main style={{ flex: 1, padding: 12, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600 }}>{dom.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{sub.label}</div>
                </div>
                <span className="duo-ok-tag">L3 Opaque Content</span>
              </div>
              {sub.rows.map((r) => (
                <div key={r.id} className="duo-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><h4>{r.title}</h4><p>{r.meta}</p></div>
                  <strong style={{ fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{r.amount}</strong>
                </div>
              ))}
            </main>
          </>
        ) : (
          <div className="duo-phone-shell" style={{ width: 232, flexDirection: "column" }}>
            <div style={{ padding: "8px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #e5e7eb", background: "#fff" }}>
              {compactDepth === "list" ? (
                <button type="button" style={{ border: 0, background: "transparent", color: "#2563eb", fontSize: 11, fontWeight: 600, cursor: "pointer", padding: 0 }} onClick={() => setCompactDepth("hub")}>
                  ‹ {dom.label}
                </button>
              ) : (
                <strong style={{ fontSize: 12 }}>{dom.label}</strong>
              )}
              <span style={{ fontSize: 10, color: "#6b7280" }}>{compactDepth === "hub" ? "L2 Hub" : "L3 Content"}</span>
            </div>
            <div style={{ flex: 1, padding: 8, display: "flex", flexDirection: "column", gap: 6, overflowY: "auto" }}>
              {compactDepth === "hub" ? (
                dom.subs.map((s) => (
                  <button key={s.id} type="button" className="duo-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", textAlign: "left" }} onClick={() => selectSub(dom.id, s.id)}>
                    <div><h4>{s.label}</h4><p>{s.count} items</p></div>
                    <Icon name="chevron-right" size={14} />
                  </button>
                ))
              ) : (
                sub.rows.map((r) => (
                  <div key={r.id} className="duo-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><h4>{r.title}</h4><p>{r.meta}</p></div>
                    <strong style={{ fontSize: 11 }}>{r.amount}</strong>
                  </div>
                ))
              )}
            </div>
            <div style={{ margin: 6, padding: "5px 8px", borderRadius: 999, background: "rgb(255 255 255 / 0.85)", border: "1px solid #d1d5db", display: "flex", justifyContent: "space-around" }}>
              {DOMAINS.map((d) => (
                <button key={d.id} type="button" style={{ border: 0, background: "transparent", fontSize: 10, fontWeight: domId === d.id ? 700 : 500, color: domId === d.id ? "#1d4ed8" : "#4b5563", cursor: "pointer" }} onClick={() => { setDomId(d.id); setSubId(d.subs[0].id); setCompactDepth("hub"); }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
