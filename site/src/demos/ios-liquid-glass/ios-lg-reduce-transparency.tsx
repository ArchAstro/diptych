import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

export const meta = {
  frame: "iphone" as const,
  hint: "Toggle Reduce Transparency in both phones to see how Liquid Glass degrades.",
};

export function Bad() {
  const [rt, setRt] = useState(true);
  return (
    <div className="lg-app lg-app--busy">
      <div className="lg-top">
        <span className="lg-title">Photos</span>
        <button type="button" className="lg-pill lg-glass lg-glass--dark" onClick={() => setRt((v) => !v)}>
          Reduce Transp: {rt ? "ON" : "OFF"}
        </button>
      </div>
      <div className="lg-scroll">
        <div className="lg-card"><h4>Busy background text</h4><p>Hardcoded frosted blur ignores Reduce Transparency, so text keeps bleeding through the bottom bar.</p></div>
      </div>
      <div className="lg-bottom">
        <div className="lg-tab-capsule lg-glass lg-glass--dark">
          <span style={{ fontSize: 11, fontWeight: 600 }}>Library</span>
          <span style={{ fontSize: 11, opacity: 0.7 }}>Albums</span>
          <span style={{ fontSize: 11, opacity: 0.7 }}>Shared</span>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [rt, setRt] = useState(true);
  return (
    <div className="lg-app lg-app--busy">
      <div className="lg-top">
        <span className="lg-title">Photos</span>
        <button type="button" className={`lg-pill ${rt ? "lg-glass--opaque" : "lg-glass lg-glass--dark"}`} onClick={() => setRt((v) => !v)}>
          Reduce Transp: {rt ? "ON" : "OFF"}
        </button>
      </div>
      <div className="lg-scroll">
        <div className="lg-card"><h4>Clean high-contrast fallback</h4><p>When Reduce Transparency is ON, glass swaps to an opaque surface + 1px hairline border with zero bleed-through.</p></div>
      </div>
      <div className="lg-bottom">
        <div className={`lg-tab-capsule ${rt ? "lg-glass--opaque" : "lg-glass lg-glass--dark"}`}>
          <span style={{ fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="image" size={13} />Library</span>
          <span style={{ fontSize: 11, opacity: 0.85 }}>Albums</span>
          <span style={{ fontSize: 11, opacity: 0.85 }}>Shared</span>
        </div>
      </div>
    </div>
  );
}
