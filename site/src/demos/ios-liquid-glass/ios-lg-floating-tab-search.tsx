import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

const FEED = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Release note #${42 - i}`,
  body: "Scroll down to watch the floating tab capsule minimize and reclaim vertical space.",
}));

export const meta = {
  frame: "iphone" as const,
  hint: "Scroll down inside both feeds (or tap the minimized pill) to see tabBarMinimizeBehavior.",
};

export function Bad() {
  const [tab, setTab] = useState("home");
  return (
    <div className="lg-app">
      <div className="lg-top"><span className="lg-title">Activity</span></div>
      <div className="lg-scroll">
        {FEED.map((f) => (
          <div key={f.id} className="lg-card"><h4>{f.title}</h4><p>{f.body}</p></div>
        ))}
      </div>
      <div className="lg-bar-opaque">
        {[["home", "home", "Home"], ["inbox", "inbox", "Inbox"], ["search", "search", "Search"], ["users", "users", "Team"], ["settings", "settings", "More"]].map(([k, ic, lbl]) => (
          <button key={k} type="button" className={`lg-tab-btn ${tab === k ? "is-on" : ""}`} onClick={() => setTab(k)}>
            <Icon name={ic} size={15} />{lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Good() {
  const [tab, setTab] = useState("home");
  const [mini, setMini] = useState(false);
  const [searching, setSearching] = useState(false);

  return (
    <div className="lg-app">
      <div className="lg-top">
        <span className="lg-title">{searching ? "Search" : "Activity"}</span>
        {searching && (
          <button type="button" className="lg-pill lg-glass" onClick={() => setSearching(false)}>Done</button>
        )}
      </div>
      <div
        className="lg-scroll"
        onScroll={(e) => setMini(e.currentTarget.scrollTop > 36)}
      >
        {searching ? (
          <div className="lg-card">
            <h4>Quick search</h4>
            <p>Detached Tab(role: .search) expands directly into search without crowding primary tabs.</p>
          </div>
        ) : (
          FEED.map((f) => (
            <div key={f.id} className="lg-card"><h4>{f.title}</h4><p>{f.body}</p></div>
          ))
        )}
      </div>
      <div className="lg-bottom">
        <div
          className={`lg-tab-capsule lg-glass ${mini ? "is-mini" : ""}`}
          onClick={() => mini && setMini(false)}
        >
          {mini ? (
            <button type="button" className="lg-tab-btn is-on" style={{ flexDirection: "row", gap: 6 }}>
              <Icon name={tab === "home" ? "home" : tab === "inbox" ? "inbox" : "users"} size={14} />
              <span>{tab[0].toUpperCase() + tab.slice(1)}</span>
            </button>
          ) : (
            [["home", "home", "Home"], ["inbox", "inbox", "Inbox"], ["users", "users", "Team"], ["settings", "settings", "Settings"]].map(([k, ic, lbl]) => (
              <button key={k} type="button" className={`lg-tab-btn ${tab === k ? "is-on" : ""}`} onClick={() => { setTab(k); setSearching(false); }}>
                <Icon name={ic} size={15} />{lbl}
              </button>
            ))
          )}
        </div>
        <button
          type="button"
          className={`lg-search-orb ${searching ? "lg-glass--prominent" : "lg-glass"}`}
          aria-label="Search"
          onClick={() => setSearching((s) => !s)}
        >
          <Icon name="search" size={16} />
        </button>
      </div>
    </div>
  );
}
