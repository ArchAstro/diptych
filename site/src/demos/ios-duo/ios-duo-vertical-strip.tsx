import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Toggle Normal iPhone vs Duo Closed: native chrome shifts automatically to the right-edge vertical strip.",
};

export function Bad() {
  const [tab, setTab] = useState("inbox");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Duo Closed (466×678pt)</span>
        <span className="duo-warn-tag">Custom horizontal UITabBar</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: "center" }}>
        <div className="duo-phone-shell" style={{ flexDirection: "column" }}>
          <div style={{ padding: "8px 12px", background: "#fff", borderBottom: "1px solid #e5e7eb", fontWeight: 700, fontSize: 12, display: "flex", justifyContent: "space-between" }}>
            <span>‹ Back</span><span>Inbox</span><span>+</span>
          </div>
          <div style={{ flex: 1, padding: 8, display: "flex", flexDirection: "column", gap: 6, overflow: "hidden" }}>
            <div className="duo-card"><h4>Release checklist</h4><p>Top + bottom custom bars eat 150pt of the shorter 5.4″ outer screen.</p></div>
            <div className="duo-card"><h4>Duo layout review</h4><p>Content is squeezed into a cramped letterbox.</p></div>
          </div>
          <div className="duo-warn-box" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", padding: "6px 4px", borderTop: "1px solid #d1d5db", fontSize: 9.5, textAlign: "center" }}>
            {["inbox", "docs", "team", "more"].map((k) => (
              <button key={k} type="button" style={{ border: 0, background: "transparent", fontWeight: tab === k ? 700 : 500, cursor: "pointer" }} onClick={() => setTab(k)}>{k}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [mode, setMode] = useState<"duo" | "iphone">("duo");
  const [tab, setTab] = useState("inbox");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={mode === "duo" ? "is-on" : ""} onClick={() => setMode("duo")}>Duo Closed (5.4″)</button>
          <button type="button" className={mode === "iphone" ? "is-on" : ""} onClick={() => setMode("iphone")}>Normal iPhone</button>
        </div>
        <span className="duo-ok-tag">{mode === "duo" ? "Vertical strip" : "Horizontal bars"}</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: "center" }}>
        {mode === "duo" ? (
          <div className="duo-phone-shell" style={{ width: 248 }}>
            <div style={{ flex: 1, padding: 10, display: "flex", flexDirection: "column", gap: 7, overflow: "hidden" }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>Inbox</div>
              <div className="duo-card"><h4>Release checklist</h4><p>Full vertical reading height reclaimed on the 5.4″ outer screen.</p></div>
              <div className="duo-card"><h4>Duo layout review</h4><p>Back, primary Compose, and tabs sit in one right-thumb column.</p></div>
              <div className="duo-card"><h4>API migration</h4><p>Zero custom tab bar code needed.</p></div>
            </div>
            <div className="duo-strip">
              <span className="duo-strip__time">9:41</span>
              <button type="button" className="duo-strip__btn" aria-label="Back"><Icon name="chevron-left" size={14} /></button>
              <button type="button" className="duo-strip__btn duo-strip__btn--primary" aria-label="Compose"><Icon name="plus" size={14} /></button>
              <span className="duo-strip__spacer" />
              {[["inbox", "inbox"], ["docs", "file"], ["team", "users"]].map(([k, ic]) => (
                <button key={k} type="button" className={`duo-strip__btn ${tab === k ? "is-on" : ""}`} aria-label={k} onClick={() => setTab(k)}>
                  <Icon name={ic} size={14} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="duo-phone-shell" style={{ flexDirection: "column", width: 210 }}>
            <div style={{ padding: "8px 12px", fontWeight: 700, fontSize: 12, display: "flex", justifyContent: "space-between" }}>
              <span>Inbox</span><span style={{ color: "#2563eb" }}>+ New</span>
            </div>
            <div style={{ flex: 1, padding: "0 8px", display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="duo-card"><h4>Release checklist</h4><p>Same TabView renders floating horizontal tabs on a normal iPhone.</p></div>
              <div className="duo-card"><h4>Duo layout review</h4><p>Standard 393×852pt tall aspect.</p></div>
            </div>
            <div style={{ margin: 8, padding: "6px 10px", borderRadius: 999, background: "#fff", border: "1px solid #d1d5db", display: "flex", justifyContent: "space-around", fontSize: 10 }}>
              {["inbox", "docs", "team"].map((k) => (
                <button key={k} type="button" style={{ border: 0, background: "transparent", fontWeight: tab === k ? 700 : 500, color: tab === k ? "#2563eb" : "#374151", cursor: "pointer" }} onClick={() => setTab(k)}>{k}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
