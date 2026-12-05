import { useEffect } from "react";
import { Link } from "react-router-dom";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const MOD_K = IS_MAC ? "⌘K" : "Ctrl K";

export function NotFound() {
  useEffect(() => {
    document.title = "Page not found — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);

  return (
    <div className="page" style={{ paddingBlock: "var(--space-10)" }}>
      <p className="eyebrow">404</p>
      <h1 style={{ fontSize: "var(--step-5)", marginTop: "var(--space-4)" }}>This page doesn’t exist.</h1>
      <p style={{ marginTop: "var(--space-4)", color: "var(--ink-2)", maxWidth: "48ch" }}>
        The pattern may have been renamed. Search with <span className="kbd">{MOD_K}</span> or head back to the index.
      </p>
      <p style={{ marginTop: "var(--space-6)" }}>
        <Link className="btn btn--primary" to="/">Browse all patterns</Link>
      </p>
    </div>
  );
}
