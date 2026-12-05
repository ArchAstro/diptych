import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "iphone" as const,
  hint: "Tap More (•••) in both toolbars to compare fragmented bubbles vs a unified GlassEffectContainer.",
};

export function Bad() {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg-app">
      <div className="lg-top"><span className="lg-title">Editor</span></div>
      <div className="lg-scroll">
        <div className="lg-card"><h4>Release Draft</h4><p>Five isolated glass bubbles cast competing shadows and fragment related formatting tools.</p></div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 26, display: "flex", justifyContent: "space-between" }}>
        {["edit", "link", "image", "code"].map((ic) => (
          <button key={ic} type="button" className="lg-icon-pill lg-glass" aria-label={ic}><Icon name={ic} size={15} /></button>
        ))}
        <button type="button" className="lg-icon-pill lg-glass" aria-label="More" onClick={() => setOpen((o) => !o)}><Icon name="more" size={15} /></button>
      </div>
      {open && (
        <div style={{ position: "absolute", right: 14, bottom: 72, padding: 10, borderRadius: 6, background: "#fff", border: "1px solid #d1d5db", fontSize: 12, boxShadow: "0 10px 20px rgb(0 0 0 / 0.15)" }}>
          Detached rectangle menu
        </div>
      )}
    </div>
  );
}

export function Good() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="lg-app">
      <div className="lg-top"><span className="lg-title">Editor</span></div>
      <div className="lg-scroll">
        <div className="lg-card"><h4>Release Draft</h4><p>Sibling tools share one GlassEffectContainer capsule that smoothly expands in place.</p></div>
      </div>
      <div className="lg-bottom" style={{ justifyContent: "center" }}>
        <div className="lg-glass" style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: 5, borderRadius: 999, transition: "all 220ms cubic-bezier(0.23,1,0.32,1)" }}>
          {["edit", "link", "image"].map((ic) => (
            <button key={ic} type="button" className="lg-icon-pill" style={{ border: 0, background: "transparent" }} aria-label={ic}><Icon name={ic} size={15} /></button>
          ))}
          {expanded && (
            <>
              <button type="button" className="lg-icon-pill" style={{ border: 0, background: "transparent" }} aria-label="Code"><Icon name="code" size={15} /></button>
              <button type="button" className="lg-icon-pill" style={{ border: 0, background: "transparent" }} aria-label="Comment"><Icon name="comment" size={15} /></button>
            </>
          )}
          <button type="button" className="lg-icon-pill" style={{ border: 0, background: expanded ? "rgb(37 99 235 / 0.14)" : "transparent", color: expanded ? "#1d4ed8" : "inherit" }} aria-label="More tools" onClick={() => setExpanded((e) => !e)}>
            <Icon name={expanded ? "x" : "more"} size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
