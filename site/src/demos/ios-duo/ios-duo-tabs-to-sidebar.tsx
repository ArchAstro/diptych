import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

const TABS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "inbox", label: "Inbox", icon: "inbox" },
  { id: "docs", label: "Docs", icon: "file" },
  { id: "team", label: "Team", icon: "users" },
];

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Toggle Closed ↔ Open on the right: TabView(.sidebarAdaptable) promotes the strip to a floating glass sidebar.",
};

export function Bad() {
  const [tab, setTab] = useState("home");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Duo Open (951×669pt)</span>
        <span className="duo-warn-tag">Stretched phone bottom bar</span>
      </div>
      <div className="duo-canvas duo-canvas--col">
        <div className="duo-fold-v" />
        <span className="duo-fold-badge">FOLD</span>
        <div style={{ flex: 1, padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          <div className="duo-card"><h4>Active sprint</h4><p>Wide 7.6″ screen still uses a stretched single-phone bottom bar.</p></div>
          <div className="duo-card"><h4>Metrics</h4><p>Middle tabs sit right across the center hinge.</p></div>
        </div>
        <div className="duo-warn-box" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", padding: "10px 16px", borderTop: "1px solid #d1d5db", background: "#fff" }}>
          {TABS.map((t) => (
            <button key={t.id} type="button" style={{ border: 0, background: "transparent", fontSize: 11, fontWeight: tab === t.id ? 700 : 500, cursor: "pointer" }} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState("home");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={open ? "is-on" : ""} onClick={() => setOpen(true)}>Duo Open (Rw)</button>
          <button type="button" className={!open ? "is-on" : ""} onClick={() => setOpen(false)}>Duo Closed (Cw)</button>
        </div>
        <span className="duo-ok-tag">{open ? "Floating sidebar" : "Trailing strip"}</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: open ? "stretch" : "center" }}>
        {open ? (
          <>
            <div className="duo-fold-v" />
            <div className="duo-sidebar">
              <div style={{ fontSize: 10, fontWeight: 700, color: "#6b7280", padding: "2px 10px 6px", textTransform: "uppercase" }}>Relay</div>
              {TABS.map((t) => (
                <button key={t.id} type="button" className={`duo-sidebar__item ${tab === t.id ? "is-on" : ""}`} onClick={() => setTab(t.id)}>
                  <Icon name={t.icon} size={14} />{t.label}
                </button>
              ))}
            </div>
            <div style={{ flex: 1, padding: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
              <div className="duo-card"><h4>{TABS.find((t) => t.id === tab)?.label} · Overview</h4><p>Sidebar floats on the leading edge; cards split cleanly around the fold.</p></div>
              <div className="duo-card"><h4>Recent updates</h4><p>Identical Tab items adapt automatically via .sidebarAdaptable.</p></div>
            </div>
          </>
        ) : (
          <div className="duo-phone-shell" style={{ width: 248 }}>
            <div style={{ flex: 1, padding: 10 }}>
              <div className="duo-card"><h4>{TABS.find((t) => t.id === tab)?.label}</h4><p>Same 4 sections collapse into the trailing vertical strip when closed.</p></div>
            </div>
            <div className="duo-strip">
              <span className="duo-strip__time">9:41</span>
              <span className="duo-strip__spacer" />
              {TABS.map((t) => (
                <button key={t.id} type="button" className={`duo-strip__btn ${tab === t.id ? "is-on" : ""}`} aria-label={t.label} onClick={() => setTab(t.id)}>
                  <Icon name={t.icon} size={14} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
