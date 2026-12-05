// Local helpers for the visual demos. Not a demo itself (no Bad/Good exports).
import type { ReactNode } from "react";
import "./vis-shared.css";

/** Demo-level control (squint, slow motion, overlays). Styled as a lab control, not product UI. */
export function VisToggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" className="vis-toggle" aria-pressed={on} onClick={() => onChange(!on)}>
      <span className="vis-toggle__track" aria-hidden>
        <span className="vis-toggle__thumb" />
      </span>
      {children}
    </button>
  );
}

/** Floating strip of demo controls pinned to the bottom-left of the frame. */
export function VisControls({ children }: { children: ReactNode }) {
  return <div className="vis-controls">{children}</div>;
}

export function VisSpinner({ size = 14 }: { size?: number }) {
  return <span className="vis-spin" style={{ width: size, height: size }} aria-hidden />;
}
