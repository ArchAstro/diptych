import { useState } from "react";
import "./_shared.css";

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Switch between Flat, Book, and Table postures to watch system sheets and alerts displace off the fold.",
};

export function Bad() {
  const [pose, setPose] = useState<"book" | "table">("book");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={pose === "book" ? "is-on" : ""} onClick={() => setPose("book")}>Book</button>
          <button type="button" className={pose === "table" ? "is-on" : ""} onClick={() => setPose("table")}>Table</button>
        </div>
        <span className="duo-warn-tag">Custom centered modal</span>
      </div>
      <div className="duo-canvas" style={{ alignItems: "center", justifyContent: "center", background: "#d1d5db" }}>
        {pose === "book" ? <div className="duo-fold-v" /> : <div className="duo-fold-h" />}
        <div className="duo-card duo-warn-box" style={{ width: 250, textAlign: "center", boxShadow: "0 12px 28px rgb(0 0 0 / 0.2)" }}>
          <h4>Delete workspace?</h4>
          <p style={{ margin: "6px 0 10px" }}>Custom modal sits dead-center across the active hinge.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button type="button" style={{ padding: "5px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 11 }}>Cancel</button>
            <button type="button" style={{ padding: "5px 12px", borderRadius: 8, border: 0, background: "#dc2626", color: "#fff", fontSize: 11, fontWeight: 600 }}>Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [pose, setPose] = useState<"flat" | "book" | "table">("book");
  const [kind, setKind] = useState<"sheet" | "alert">("sheet");
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          {(["flat", "book", "table"] as const).map((p) => (
            <button key={p} type="button" className={pose === p ? "is-on" : ""} onClick={() => setPose(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
          ))}
        </div>
        <div className="duo-seg">
          <button type="button" className={kind === "sheet" ? "is-on" : ""} onClick={() => setKind("sheet")}>Sheet</button>
          <button type="button" className={kind === "alert" ? "is-on" : ""} onClick={() => setKind("alert")}>Alert</button>
        </div>
      </div>
      <div className="duo-canvas" style={{ background: "#e5e7eb" }}>
        {pose === "book" && <div className="duo-fold-v" />}
        {pose === "table" && <div className="duo-fold-h" />}
        <div
          className="duo-card"
          style={{
            position: "absolute",
            width: pose === "table" ? "calc(100% - 28px)" : pose === "book" ? "calc(50% - 24px)" : 260,
            left: pose === "book" ? "calc(50% + 14px)" : pose === "table" ? 14 : "50%",
            top: pose === "table" ? (kind === "alert" ? 14 : "calc(50% + 14px)") : "50%",
            transform: pose === "flat" ? "translate(-50%, -50%)" : pose === "book" ? "translateY(-50%)" : "none",
            boxShadow: "0 12px 28px rgb(0 0 0 / 0.16)",
            transition: "all 220ms cubic-bezier(0.23,1,0.32,1)",
          }}
        >
          <span className="duo-ok-tag">
            {pose === "flat"
              ? "Flat → centered"
              : pose === "book"
                ? "Book → trailing half"
                : kind === "sheet"
                  ? "Table sheet → bottom touch half"
                  : "Table alert → top view half"}
          </span>
          <h4 style={{ marginTop: 6 }}>{kind === "sheet" ? "Share document" : "Delete workspace?"}</h4>
          <p style={{ marginTop: 4 }}>System presentation automatically displaces off the active fold.</p>
        </div>
      </div>
    </div>
  );
}
