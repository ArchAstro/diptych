import { useState } from "react";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Switch Flat → Book → Table: ArrangementView(.overlay) separates the glass card off the map when folded.",
};

export function Bad() {
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Book Posture (vertical fold)</span>
        <span className="duo-warn-tag">Floating card crosses fold</span>
      </div>
      <div className="duo-canvas" style={{ background: "radial-gradient(circle at 50% 45%, #bfdbfe, #93c5fd 40%, #dbeafe)" }}>
        <div className="duo-fold-v" />
        <div className="duo-card duo-warn-box" style={{ position: "absolute", left: "50%", bottom: 18, transform: "translateX(-50%)", width: 280 }}>
          <h4>Nearby Coffee · 12 places</h4>
          <p>Fixed centered card straddles the vertical hinge and hides the center map pin.</p>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [pose, setPose] = useState<"flat" | "book" | "table">("book");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          {(["flat", "book", "table"] as const).map((p) => (
            <button key={p} type="button" className={pose === p ? "is-on" : ""} onClick={() => setPose(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
          ))}
        </div>
        <span className="duo-ok-tag">ArrangementView(.overlay)</span>
      </div>
      <div className={`duo-canvas ${pose === "table" ? "duo-canvas--col" : ""}`} style={{ background: "radial-gradient(circle at 60% 45%, #bfdbfe, #93c5fd 45%, #dbeafe)" }}>
        {pose === "book" && <div className="duo-fold-v" />}
        {pose === "table" && <div className="duo-fold-h" />}
        {pose === "flat" ? (
          <div className="duo-card" style={{ position: "absolute", left: 12, top: 12, bottom: 12, width: 190, background: "rgb(255 255 255 / 0.84)", backdropFilter: "blur(12px)" }}>
            <span className="duo-ok-tag">Flat → glass overlay</span>
            <h4 style={{ marginTop: 6 }}>Nearby Coffee</h4>
            <p>Panel floats cleanly at the leading edge over the full map.</p>
          </div>
        ) : pose === "book" ? (
          <>
            <div style={{ width: "50%", padding: "10px 14px 10px 10px" }}>
              <div className="duo-card" style={{ height: "100%" }}>
                <span className="duo-ok-tag">Book → leading half</span>
                <h4 style={{ marginTop: 6 }}>Nearby Coffee</h4>
                <p>Separates side-by-side so nothing touches the fold.</p>
              </div>
            </div>
            <div style={{ width: "50%", padding: "10px 10px 10px 14px", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, color: "#1e3a8a" }}>
              Map owns trailing half
            </div>
          </>
        ) : (
          <>
            <div style={{ flex: 1, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, color: "#1e3a8a" }}>
              Map in top viewing half
            </div>
            <div style={{ flex: 1, padding: "14px 10px 10px" }}>
              <div className="duo-card" style={{ height: "100%" }}>
                <span className="duo-ok-tag">Table → bottom touch half</span>
                <h4 style={{ marginTop: 6 }}>Nearby Coffee</h4>
                <p>Search + results move to the bottom touch deck automatically.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
