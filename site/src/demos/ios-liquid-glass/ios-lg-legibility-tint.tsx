import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "iphone" as const,
  hint: "Compare readability over the bright sky highlight and notice where your eye lands first.",
};

export function Bad() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="lg-app lg-photo">
      <div className="lg-top">
        <button type="button" className="lg-icon-pill" style={{ background: "rgb(59 130 246 / 0.72)", color: "#fff", border: "1px solid rgb(255 255 255 / 0.3)" }} aria-label="Back"><Icon name="chevron-left" size={15} /></button>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" className="lg-pill" style={{ background: "rgb(168 85 247 / 0.75)", color: "#fff", border: 0 }}>Filter</button>
          <button type="button" className="lg-pill" style={{ background: "rgb(249 115 22 / 0.78)", color: "#fff", border: 0 }}>Share</button>
          <button type="button" className="lg-pill" style={{ background: "rgb(16 185 129 / 0.75)", color: "#fff", border: 0 }} onClick={() => setSaved((s) => !s)}>{saved ? "Saved" : "Save"}</button>
        </div>
      </div>
      <div style={{ padding: "12px 16px" }}>
        <div style={{ padding: "8px 12px", borderRadius: 12, background: "rgb(255 255 255 / 0.22)", backdropFilter: "blur(8px)", color: "rgb(255 255 255 / 0.82)", fontSize: 12 }}>
          Clear glass caption over bright sun — unreadable contrast
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="lg-app lg-photo">
      <div className="lg-scrim-top" />
      <div className="lg-top">
        <button type="button" className="lg-icon-pill lg-glass lg-glass--dark" aria-label="Back"><Icon name="chevron-left" size={15} /></button>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" className="lg-icon-pill lg-glass lg-glass--dark" aria-label="Filter"><Icon name="filter" size={14} /></button>
          <button type="button" className="lg-icon-pill lg-glass lg-glass--dark" aria-label="Share"><Icon name="share" size={14} /></button>
          <button type="button" className="lg-pill lg-glass--prominent" onClick={() => setSaved((s) => !s)}>
            {saved ? "Saved ✓" : "Save"}
          </button>
        </div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 26 }}>
        <div className="lg-card">
          <h4>Monterey Coast · RAW</h4>
          <p>Neutral glass for navigation + 1 prominent accent CTA + subtle top edge scrim keeps every icon ≥ 4.5:1.</p>
        </div>
      </div>
    </div>
  );
}
