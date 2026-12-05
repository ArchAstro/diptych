import "./_shared.css";

export const meta = {
  frame: "iphone" as const,
  hint: "Inspect the bottom corners: mismatched sharp rectangles pinch against the 41px display radius.",
};

export function Bad() {
  return (
    <div className="lg-app" style={{ justifyContent: "flex-end", padding: 4 }}>
      <div style={{ background: "#fff", borderRadius: 8, padding: 12, border: "1px solid #d1d5db", boxShadow: "0 8px 24px rgb(0 0 0 / 0.1)" }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Share prototype</div>
        <p style={{ margin: "0 0 12px", fontSize: 11.5, color: "#6b7280" }}>8px sheet inside 41px screen bezel + 8px button inside 12px padding = pinched corners.</p>
        <button type="button" style={{ width: "100%", height: 42, borderRadius: 8, border: 0, background: "#2563eb", color: "#fff", fontWeight: 600, fontSize: 13 }}>
          Copy link
        </button>
      </div>
    </div>
  );
}

export function Good() {
  return (
    <div className="lg-app" style={{ justifyContent: "flex-end", padding: 10 }}>
      <div className="lg-glass" style={{ borderRadius: 31, padding: 12 }}>
        <div style={{ padding: "4px 6px 12px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Share prototype</div>
          <p style={{ margin: 0, fontSize: 11.5, color: "#4b5563" }}>41px display − 10px inset = 31px sheet; 31px − 12px pad = 19px (or capsule) button.</p>
        </div>
        <button type="button" className="lg-glass--prominent" style={{ width: "100%", height: 44, borderRadius: 999, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
          Copy link
        </button>
      </div>
    </div>
  );
}
