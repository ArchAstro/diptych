import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Compare Table posture: keep video unobstructed in the top half and place stable touch controls in the bottom half.",
};

export function Bad() {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Table Posture (horizontal fold)</span>
        <span className="duo-warn-tag">Play button sits on crease</span>
      </div>
      <div className="duo-canvas duo-canvas--col" style={{ background: "linear-gradient(160deg,#0f172a,#1e3a8a,#0f172a)", color: "#fff", alignItems: "center", justifyContent: "center" }}>
        <div className="duo-fold-h" />
        <span className="duo-fold-badge duo-fold-badge--h">FOLD ↔</span>
        <button
          type="button"
          className="duo-warn-box"
          style={{ width: 56, height: 56, borderRadius: "50%", border: 0, color: "#b91c1c", display: "grid", placeItems: "center", cursor: "pointer", zIndex: 18 }}
          onClick={() => setPlaying((p) => !p)}
          aria-label="Play or pause"
        >
          <Icon name={playing ? "pause" : "play"} size={22} />
        </button>
        <p style={{ marginTop: 10, fontSize: 11, opacity: 0.85 }}>Video + play button straddle the horizontal hinge</p>
      </div>
    </div>
  );
}

export function Good() {
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(42);
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Table Posture (horizontal fold)</span>
        <span className="duo-ok-tag">Top = view · Bottom = touch</span>
      </div>
      <div className="duo-canvas duo-canvas--col">
        <div className="duo-fold-h" />
        <span className="duo-fold-badge duo-fold-badge--h">FOLD ↔</span>
        <div style={{ flex: 1, margin: "8px 10px 10px", borderRadius: 14, background: "linear-gradient(135deg,#0f172a,#1d4ed8,#0284c7)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <strong style={{ fontSize: 13 }}>Keynote Demo · 01:{String(pos).padStart(2, "0")}</strong>
          <span style={{ fontSize: 10.5, opacity: 0.8 }}>Angled top viewing surface — zero UI obstruction</span>
        </div>
        <div style={{ flex: 1, margin: "10px 10px 8px", padding: 12, borderRadius: 16, background: "#fff", border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <button type="button" className="duo-strip__btn" aria-label="Rewind" onClick={() => setPos((p) => Math.max(0, p - 10))}><Icon name="chevron-left" size={16} /></button>
            <button type="button" className="duo-strip__btn duo-strip__btn--primary" style={{ width: 42, height: 42 }} aria-label="Play or pause" onClick={() => setPlaying((p) => !p)}>
              <Icon name={playing ? "pause" : "play"} size={18} />
            </button>
            <button type="button" className="duo-strip__btn" aria-label="Forward" onClick={() => setPos((p) => Math.min(59, p + 10))}><Icon name="chevron-right" size={16} /></button>
          </div>
          <input type="range" min={0} max={59} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Playback timeline" />
        </div>
      </div>
    </div>
  );
}
