import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Toggle Leading vs Trailing Split View: the leading app's vertical strip sits on the LEFT edge!",
};

export function Bad() {
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Duo Split View (50 / 50)</span>
        <span className="duo-warn-tag">Hardcoded right padding</span>
      </div>
      <div className="duo-canvas">
        <div className="duo-fold-v" />
        {/* Leading app: system puts strip on LEFT, but app hardcoded right padding! */}
        <div style={{ width: "50%", position: "relative", padding: "10px 56px 10px 8px" }}>
          <div className="duo-strip" style={{ position: "absolute", left: 0, top: 0, bottom: 0, margin: 6 }}>
            <span className="duo-strip__btn"><Icon name="chevron-left" size={14} /></span>
            <span className="duo-strip__spacer" />
            <span className="duo-strip__btn is-on"><Icon name="inbox" size={14} /></span>
          </div>
          <div className="duo-card duo-warn-box" style={{ height: "100%" }}>
            <h4>Leading App</h4>
            <p>✕ Left strip overlaps title because padding-right was hardcoded!</p>
          </div>
        </div>
        <div style={{ width: "50%", padding: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280", fontSize: 11 }}>
          Second app (trailing)
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [side, setSide] = useState<"leading" | "trailing">("leading");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={side === "leading" ? "is-on" : ""} onClick={() => setSide("leading")}>Leading (left strip)</button>
          <button type="button" className={side === "trailing" ? "is-on" : ""} onClick={() => setSide("trailing")}>Trailing (right strip)</button>
        </div>
        <span className="duo-ok-tag">Asymmetric safeAreaInsets</span>
      </div>
      <div className="duo-canvas">
        <div className="duo-fold-v" />
        {side === "leading" ? (
          <>
            <div style={{ width: "50%", display: "flex", paddingRight: 10 }}>
              <div className="duo-strip">
                <span className="duo-strip__btn"><Icon name="chevron-left" size={14} /></span>
                <span className="duo-strip__spacer" />
                <span className="duo-strip__btn is-on"><Icon name="inbox" size={14} /></span>
              </div>
              <div style={{ flex: 1, padding: "10px 6px 10px 2px" }}>
                <div className="duo-card" style={{ height: "100%" }}>
                  <span className="duo-ok-tag">Inset from left strip</span>
                  <h4 style={{ marginTop: 6 }}>Relay (Leading)</h4>
                  <p>Reads asymmetric safeAreaInsets — zero overlap with left strip.</p>
                </div>
              </div>
            </div>
            <div style={{ width: "50%", display: "flex", paddingLeft: 10, opacity: 0.65 }}>
              <div style={{ flex: 1, padding: 10 }}><div className="duo-card" style={{ height: "100%" }}><h4>Notes (Trailing)</h4><p>Drag tasks across the fold.</p></div></div>
              <div className="duo-strip"><span className="duo-strip__btn"><Icon name="plus" size={14} /></span></div>
            </div>
          </>
        ) : (
          <>
            <div style={{ width: "50%", display: "flex", paddingRight: 10, opacity: 0.65 }}>
              <div className="duo-strip"><span className="duo-strip__btn"><Icon name="file" size={14} /></span></div>
              <div style={{ flex: 1, padding: 10 }}><div className="duo-card" style={{ height: "100%" }}><h4>Notes (Leading)</h4><p>Left strip on outer edge.</p></div></div>
            </div>
            <div style={{ width: "50%", display: "flex", paddingLeft: 10 }}>
              <div style={{ flex: 1, padding: "10px 2px 10px 6px" }}>
                <div className="duo-card" style={{ height: "100%" }}>
                  <span className="duo-ok-tag">Inset from right strip</span>
                  <h4 style={{ marginTop: 6 }}>Relay (Trailing)</h4>
                  <p>Same view seamlessly flips inset to the right edge.</p>
                </div>
              </div>
              <div className="duo-strip">
                <span className="duo-strip__btn"><Icon name="chevron-left" size={14} /></span>
                <span className="duo-strip__spacer" />
                <span className="duo-strip__btn is-on"><Icon name="inbox" size={14} /></span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
