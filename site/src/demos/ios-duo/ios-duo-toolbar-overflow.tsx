import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Tap ••• or toggle Tab Compression on the right to see priority-based vertical strip overflow.",
};

export function Bad() {
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Duo Strip · 6 actions + 4 tabs</span>
        <span className="duo-warn-tag">Unprioritized & clipped</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: "center" }}>
        <div className="duo-phone-shell" style={{ width: 256 }}>
          <div style={{ flex: 1, padding: 10 }}>
            <div className="duo-card"><h4>Markup Editor</h4><p>No visibilityPriority or titles: Done is pushed out, and overflow items have no labels.</p></div>
          </div>
          <div className="duo-strip duo-warn-box" style={{ gap: 2, overflow: "hidden" }}>
            {["edit", "filter", "share", "download", "copy", "trash", "home", "inbox", "file", "settings"].map((ic) => (
              <span key={ic} className="duo-strip__btn" style={{ width: 26, height: 26 }}><Icon name={ic} size={12} /></span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [compress, setCompress] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={!compress ? "is-on" : ""} onClick={() => setCompress(false)}>Balanced</button>
          <button type="button" className={compress ? "is-on" : ""} onClick={() => setCompress(true)}>Prefer tools</button>
        </div>
        <span className="duo-ok-tag">Pinned + titled •••</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: "center" }}>
        <div className="duo-phone-shell" style={{ width: 256, position: "relative" }}>
          <div style={{ flex: 1, padding: 10 }}>
            <div className="duo-card">
              <h4>Markup Editor</h4>
              <p>{compress ? "Tabs collapsed to 1 switcher (.prefersToolbarItems) so 4 tools stay visible." : "Done pinned at top; low-priority items overflow into titled ••• menu."}</p>
            </div>
            {moreOpen && (
              <div className="duo-card" style={{ marginTop: 8, boxShadow: "0 8px 20px rgb(0 0 0 / 0.14)" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#6b7280", marginBottom: 4 }}>OVERFLOW (TITLED)</div>
                <div style={{ fontSize: 11.5, padding: "3px 0" }}>Export PDF</div>
                <div style={{ fontSize: 11.5, padding: "3px 0" }}>Duplicate</div>
                <div style={{ fontSize: 11.5, padding: "3px 0", color: "#dc2626" }}>Delete</div>
              </div>
            )}
          </div>
          <div className="duo-strip">
            <button type="button" className="duo-strip__btn duo-strip__btn--primary" aria-label="Done"><Icon name="check" size={14} /></button>
            <button type="button" className="duo-strip__btn" aria-label="Undo"><Icon name="undo" size={14} /></button>
            <button type="button" className="duo-strip__btn" aria-label="Markup"><Icon name="edit" size={14} /></button>
            {compress && <button type="button" className="duo-strip__btn" aria-label="Share"><Icon name="share" size={14} /></button>}
            <button type="button" className={`duo-strip__btn ${moreOpen ? "is-on" : ""}`} aria-label="More actions" onClick={() => setMoreOpen((o) => !o)}><Icon name="more" size={14} /></button>
            <span className="duo-strip__spacer" />
            {compress ? (
              <button type="button" className="duo-strip__btn is-on" aria-label="Switch tab"><Icon name="layers" size={14} /></button>
            ) : (
              <>
                <button type="button" className="duo-strip__btn is-on" aria-label="Home"><Icon name="home" size={14} /></button>
                <button type="button" className="duo-strip__btn" aria-label="Docs"><Icon name="file" size={14} /></button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
