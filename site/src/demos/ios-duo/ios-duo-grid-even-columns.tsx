import "./_shared.css";

const CARDS = ["Roadmap", "Design Kit", "iOS 27", "Billing", "Metrics", "Growth", "Mobile", "Security"];

export const meta = {
  frame: "duo" as const,
  height: 360,
  hint: "Even columns (2 or 4) put the gutter on the fold even when flat; odd columns slice every middle card.",
};

export function Bad() {
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>3-column grid (odd)</span>
        <span className="duo-warn-tag">Middle column straddles fold</span>
      </div>
      <div className="duo-canvas" style={{ padding: 12 }}>
        <div className="duo-fold-v" />
        <span className="duo-fold-badge">FOLD</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, width: "100%" }}>
          {CARDS.slice(0, 6).map((c, idx) => (
            <div key={c} className={`duo-card ${idx % 3 === 1 ? "duo-warn-box" : ""}`}>
              <h4>{c}</h4>
              <p>{idx % 3 === 1 ? "✕ Bent across hinge" : "Safe half"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Good() {
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>4-column grid (even) + hinge gutter</span>
        <span className="duo-ok-tag">0 tiles cross fold</span>
      </div>
      <div className="duo-canvas" style={{ padding: 12 }}>
        <div className="duo-fold-v" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, width: "100%" }}>
          {[CARDS.slice(0, 4), CARDS.slice(4, 8)].map((half, hi) => (
            <div key={hi} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {half.map((c) => (
                <div key={c} className="duo-card">
                  <h4>{c}</h4>
                  <p>Clean half</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
