import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { CommandPalette } from "./CommandPalette";
import { SCENARIOS, PRINCIPLES, RESEARCH_DOCS } from "../lib/data";
import "./Layout.css";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const MOD_K = IS_MAC ? "⌘K" : "Ctrl K";

function syncThemeColor(effective: "light" | "dark") {
  const color = effective === "dark" ? "#141720" : "#f8f6f1";
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = color;
  });
}

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(() => {
    const t = document.documentElement.dataset.theme;
    return t === "light" || t === "dark" ? t : null;
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)").matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const effective: "light" | "dark" = theme ?? (systemDark ? "dark" : "light");

  useEffect(() => {
    syncThemeColor(effective);
  }, [effective]);

  const toggle = () => {
    const next = effective === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("no-theme-transition");
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* ignore storage errors */
    }
    setTheme(next);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => root.classList.remove("no-theme-transition"));
    });
  };
  return { effective, toggle };
}

export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="mark">
      <rect x="3" y="5" width="12" height="22" rx="3" className="mark__bad" />
      <rect x="17" y="5" width="12" height="22" rx="3" className="mark__good" />
    </svg>
  );
}

export function Layout() {
  const { effective, toggle } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Demos own their keyboard (e.g. a ⌘K palette demo) while focused.
      if ((e.target as HTMLElement | null)?.closest?.(".dk")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !isTyping(e)) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>
        Skip to content
      </a>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="page site-header__inner">
          <Link to="/" className="wordmark" aria-label="Diptych home">
            <Mark />
            <span>Diptych</span>
          </Link>
          <nav className="site-nav" aria-label="Primary">
            <NavLink to="/" end>Patterns</NavLink>
            <NavLink to="/principles">Principles</NavLink>
            <NavLink to="/research">Research</NavLink>
          </nav>
          <div className="site-header__tools">
            <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)} aria-label="Search patterns">
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" /></svg>
              <span className="search-trigger__label">Search</span>
              <span className="kbd">{MOD_K}</span>
            </button>
            <button type="button" className="icon-btn" onClick={toggle} aria-label={`Switch to ${effective === "dark" ? "light" : "dark"} theme`}>
              {effective === "dark" ? (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 1.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.4 1.4M5 15l-1.4 1.4m12.8 0L15 15M5 5 3.6 3.6" /></svg>
              ) : (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z" /></svg>
              )}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="page site-footer__inner">
          <div className="site-footer__brand">
            <Mark size={28} />
            <p>
              <strong>Diptych</strong> is a field guide to interface design. Every pattern is shown twice —
              once wrong, once right — so the difference is something you feel, not just read.
            </p>
          </div>
          <dl className="site-footer__stats">
            <div><dt>Scenarios</dt><dd>{SCENARIOS.length}</dd></div>
            <div><dt>Principles</dt><dd>{PRINCIPLES.length}</dd></div>
            <div><dt>Research notes</dt><dd>{RESEARCH_DOCS.length}</dd></div>
          </dl>
        </div>
      </footer>
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </>
  );
}

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
}
