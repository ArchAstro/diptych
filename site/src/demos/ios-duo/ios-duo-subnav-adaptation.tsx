import { useState } from "react";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Switch between Settings (separate pages → drill-down) and Pull Requests (filters of one list → segmented).",
};

export function Bad() {
  const [scope, setScope] = useState("General");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Settings · Custom glass scope bar</span>
        <span className="duo-warn-tag">Non-standard scope chrome</span>
      </div>
      <div className="duo-canvas duo-canvas--col" style={{ padding: 12, gap: 8 }}>
        <div className="duo-warn-box" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, overflowX: "auto" }}>
          {["General", "Account", "Billing", "Security", "API Keys", "Team"].map((s) => (
            <button key={s} type="button" style={{ border: 0, borderRadius: 999, padding: "4px 10px", fontSize: 10.5, background: scope === s ? "#111" : "transparent", color: scope === s ? "#fff" : "#374151", whiteSpace: "nowrap", cursor: "pointer" }} onClick={() => setScope(s)}>{s}</button>
          ))}
        </div>
        <div className="duo-card" style={{ flex: 1 }}>
          <h4>{scope}</h4>
          <p>6 separate settings pages crammed into a custom glass scope bar don't adapt to 3-column Duo split view or narrow outer screens.</p>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [ex, setEx] = useState<"settings" | "prs">("settings");
  const [page, setPage] = useState("Security");
  const [filter, setFilter] = useState("Needs you");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={ex === "settings" ? "is-on" : ""} onClick={() => setEx("settings")}>Settings (Drill-down)</button>
          <button type="button" className={ex === "prs" ? "is-on" : ""} onClick={() => setEx("prs")}>PRs (Segmented)</button>
        </div>
        <span className="duo-ok-tag">{ex === "settings" ? "3-col SplitView" : "Segmented filter"}</span>
      </div>
      <div className="duo-canvas">
        <div className="duo-fold-v" />
        {ex === "settings" ? (
          <>
            <div style={{ width: "50%", display: "grid", gridTemplateColumns: "104px 1fr", gap: 6, padding: "10px 14px 10px 10px" }}>
              <div className="duo-card" style={{ padding: 6, display: "flex", flexDirection: "column", gap: 3 }}>
                {["General", "Security", "Billing", "API Keys"].map((p) => (
                  <button key={p} type="button" style={{ border: 0, textAlign: "left", padding: "5px 7px", borderRadius: 7, fontSize: 10.5, fontWeight: 600, background: page === p ? "#eff6ff" : "transparent", color: page === p ? "#1d4ed8" : "#374151", cursor: "pointer" }} onClick={() => setPage(p)}>{p}</button>
                ))}
              </div>
              <div className="duo-card">
                <h4>{page}</h4>
                <p>Separate pages use NavigationSplitView drill-down (pages | list | detail).</p>
              </div>
            </div>
            <div style={{ width: "50%", padding: "10px 10px 10px 14px" }}>
              <div className="duo-card" style={{ height: "100%" }}>
                <span className="duo-ok-tag">Detail column</span>
                <h4 style={{ marginTop: 6 }}>{page} policy</h4>
                <p>System sidebar toggle lets detail expand full-width when needed.</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div style={{ width: "50%", padding: "10px 14px 10px 10px", display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="duo-seg" style={{ alignSelf: "flex-start" }}>
                {["Needs you", "Mine", "All"].map((f) => (
                  <button key={f} type="button" className={filter === f ? "is-on" : ""} onClick={() => setFilter(f)}>{f}</button>
                ))}
              </div>
              <div className="duo-card"><h4>#418 Duo fold displacement</h4><p>Filter: {filter} · 1 shared list</p></div>
              <div className="duo-card"><h4>#415 Liquid Glass tokens</h4><p>Filter: {filter} · 2 approvals</p></div>
            </div>
            <div style={{ width: "50%", padding: "10px 10px 10px 14px" }}>
              <div className="duo-card" style={{ height: "100%" }}>
                <span className="duo-ok-tag">PR Diff</span>
                <h4 style={{ marginTop: 6 }}>#418 Duo fold displacement</h4>
                <p>Filters of one list use a native segmented control, falling back to a menu when narrow.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
