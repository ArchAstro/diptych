import { useState } from "react";
import { Icon } from "../kit/Icon";
import "./_shared.css";

const THREADS = [
  { id: 1, title: "Fold displacement spec", from: "Nadia", body: "In Book posture, NavigationSplitView snaps to 50/50 columns with the divider directly on the fold." },
  { id: 2, title: "Liquid Glass audit", from: "Tomás", body: "Keep cards opaque; float only navigation and primary actions in glass." },
  { id: 3, title: "Split View safe areas", from: "Maya", body: "Remember that the leading app places its vertical strip on the left edge." },
];

export const meta = {
  frame: "duo" as const,
  height: 370,
  hint: "Select threads and toggle Book ↔ Closed: NavigationSplitView snaps cleanly to 50/50 on the fold.",
};

export function Bad() {
  const [sel, setSel] = useState(1);
  const cur = THREADS.find((t) => t.id === sel)!;
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <span>Book Posture (vertical fold)</span>
        <span className="duo-warn-tag">32% list → detail crosses fold</span>
      </div>
      <div className="duo-canvas">
        <div className="duo-fold-v" />
        <span className="duo-fold-badge">FOLD</span>
        <div style={{ width: "33%", borderRight: "1px solid #d1d5db", padding: 8, background: "#fff", display: "flex", flexDirection: "column", gap: 6 }}>
          {THREADS.map((t) => (
            <button key={t.id} type="button" className="duo-card" style={{ textAlign: "left", cursor: "pointer", borderColor: sel === t.id ? "#2563eb" : "#e5e7eb" }} onClick={() => setSel(t.id)}>
              <h4>{t.title}</h4>
            </button>
          ))}
        </div>
        <div style={{ flex: 1, padding: 14 }}>
          <div className="duo-card duo-warn-box" style={{ height: "100%" }}>
            <h4>{cur.title}</h4>
            <p style={{ marginTop: 6 }}>{cur.body}</p>
            <p style={{ marginTop: 10, color: "#b91c1c", fontWeight: 600 }}>✕ Title and body text are bent across the center fold because the sidebar width is fixed at 33%.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Good() {
  const [book, setBook] = useState(true);
  const [sel, setSel] = useState(1);
  const cur = THREADS.find((t) => t.id === sel)!;
  return (
    <div className="duo-stage">
      <div className="duo-controls">
        <div className="duo-seg">
          <button type="button" className={book ? "is-on" : ""} onClick={() => setBook(true)}>Book (50/50)</button>
          <button type="button" className={!book ? "is-on" : ""} onClick={() => setBook(false)}>Closed (Stack)</button>
        </div>
        <span className="duo-ok-tag">{book ? "Divider = fold" : "Push stack"}</span>
      </div>
      <div className="duo-canvas" style={{ justifyContent: book ? "stretch" : "center" }}>
        {book ? (
          <>
            <div className="duo-fold-v" />
            <div style={{ width: "50%", padding: "10px 14px 10px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, padding: "0 4px" }}>Inbox · Search sits here</div>
              {THREADS.map((t) => (
                <button key={t.id} type="button" className="duo-card" style={{ textAlign: "left", cursor: "pointer", borderColor: sel === t.id ? "#2563eb" : "#e5e7eb", background: sel === t.id ? "#eff6ff" : "#fff" }} onClick={() => setSel(t.id)}>
                  <h4>{t.title}</h4>
                  <p>{t.from}</p>
                </button>
              ))}
            </div>
            <div style={{ width: "50%", padding: "10px 4px 10px 14px", display: "flex" }}>
              <div className="duo-card" style={{ flex: 1 }}>
                <span className="duo-ok-tag">Trailing half</span>
                <h4 style={{ marginTop: 6 }}>{cur.title}</h4>
                <p style={{ marginTop: 4 }}>{cur.body}</p>
              </div>
              <div className="duo-strip">
                <button type="button" className="duo-strip__btn duo-strip__btn--primary" aria-label="Reply"><Icon name="send" size={14} /></button>
                <button type="button" className="duo-strip__btn" aria-label="Archive"><Icon name="archive" size={14} /></button>
              </div>
            </div>
          </>
        ) : (
          <div className="duo-phone-shell" style={{ width: 248 }}>
            <div style={{ flex: 1, padding: 10 }}>
              <div className="duo-card"><h4>{cur.title}</h4><p style={{ marginTop: 4 }}>{cur.body}</p></div>
            </div>
            <div className="duo-strip">
              <button type="button" className="duo-strip__btn" aria-label="Back" onClick={() => setBook(true)}><Icon name="chevron-left" size={14} /></button>
              <button type="button" className="duo-strip__btn duo-strip__btn--primary" aria-label="Reply"><Icon name="send" size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
