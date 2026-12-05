import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

const ITEMS = [
  { id: 1, title: "Q4 Launch Checklist", meta: "Updated 4m ago · 6 tasks left" },
  { id: 2, title: "iOS 27 Duo Review", meta: "Nadia commented · 12m ago" },
  { id: 3, title: "Billing Webhook Spec", meta: "Approved by Tomás · 1h ago" },
  { id: 4, title: "Design Token Audit", meta: "14 tokens updated · 2h ago" },
];

export const meta = {
  frame: "iphone" as const,
  hint: "Scroll the feed in both phones to compare legibility beneath floating chrome.",
};

export function Bad() {
  const [tab, setTab] = useState("inbox");
  return (
    <div className="lg-app lg-app--busy">
      <div className="lg-top">
        <span className="lg-title">Workspace</span>
        <button type="button" className="lg-pill lg-glass lg-glass--dark">New</button>
      </div>
      <div className="lg-scroll">
        {ITEMS.map((it) => (
          <div key={it.id} className="lg-card lg-card--bad-glass">
            <h4>{it.title}</h4>
            <p>{it.meta}</p>
            <span className="lg-pill lg-glass--dark" style={{ height: 22, fontSize: 10, marginTop: 6 }}>Glass badge</span>
          </div>
        ))}
      </div>
      <div className="lg-bottom">
        <div className="lg-tab-capsule lg-glass lg-glass--dark">
          {["inbox", "docs", "team"].map((k) => (
            <button key={k} type="button" className="lg-tab-btn" style={{ color: tab === k ? "#fff" : "rgb(255 255 255 / 0.65)" }} onClick={() => setTab(k)}>
              <Icon name={k === "inbox" ? "inbox" : k === "docs" ? "file" : "users"} size={15} />
              {k}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [tab, setTab] = useState("inbox");
  return (
    <div className="lg-app">
      <div className="lg-top">
        <span className="lg-title">Workspace</span>
        <button type="button" className="lg-pill lg-glass--prominent">
          <Icon name="plus" size={13} /> New
        </button>
      </div>
      <div className="lg-scroll">
        {ITEMS.map((it) => (
          <div key={it.id} className="lg-card">
            <h4>{it.title}</h4>
            <p>{it.meta}</p>
          </div>
        ))}
      </div>
      <div className="lg-bottom">
        <div className="lg-tab-capsule lg-glass">
          {["inbox", "docs", "team"].map((k) => (
            <button key={k} type="button" className={`lg-tab-btn ${tab === k ? "is-on" : ""}`} onClick={() => setTab(k)}>
              <Icon name={k === "inbox" ? "inbox" : k === "docs" ? "file" : "users"} size={15} />
              {k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
        <button type="button" className="lg-search-orb lg-glass" aria-label="Search">
          <Icon name="search" size={16} />
        </button>
      </div>
    </div>
  );
}
