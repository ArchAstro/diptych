import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./styles/tokens.css";
import "./styles/base.css";
import "./demos/kit/kit.css";
import { App } from "./App";

// If a new GitHub Pages deploy replaced hashed chunk filenames while a tab was open,
// reload once to pick up the fresh index.html + chunk manifest instead of hanging on 404.
window.addEventListener("vite:preloadError", () => {
  const key = "diptych:chunk-reload";
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last > 15_000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
