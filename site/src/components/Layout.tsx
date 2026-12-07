import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { CommandPalette } from "./CommandPalette";
import { Rail } from "./Rail";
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

const SunIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 1.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.4 1.4M5 15l-1.4 1.4m12.8 0L15 15M5 5 3.6 3.6" /></svg>
);
const MoonIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z" /></svg>
);
const SearchIcon = () => (
  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" /></svg>
);

const SECTIONS = [
  { to: "/library", label: "Library", match: /^\/(library|p\/)/ },
  { to: "/guides", label: "Guides", match: /^\/guides/ },
  { to: "/skills", label: "Skills", match: /^\/skills/ },
];

export function Layout() {
  const { effective, toggle } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname, key: locationKey } = useLocation();
  // Any navigation (a result, Back, Forward) closes search: it must not sit over a different page.
  useEffect(() => setPaletteOpen(false), [locationKey]);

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
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const themeLabel = `Switch to ${effective === "dark" ? "light" : "dark"} theme`;
  const current = (m: RegExp) => (m.test(pathname) ? ("page" as const) : undefined);

  return (
    <div className="shell">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>
        Skip to content
      </a>
      <Rail
        sections={SECTIONS.map((s) => ({ to: s.to, label: s.label, current: current(s.match) }))}
        search={
          <button type="button" className="rail__search search-trigger" onClick={() => setPaletteOpen(true)}>
            <SearchIcon />
            <span>Search</span>
            <span className="kbd">{MOD_K}</span>
          </button>
        }
        foot={
          <button type="button" className="ctl rail__theme" onClick={toggle} aria-label={themeLabel}>
            {effective === "dark" ? <SunIcon /> : <MoonIcon />}
            {effective === "dark" ? "Light" : "Dark"}
          </button>
        }
      />
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="Diptych home">
          <Mark size={20} />
          <span>Diptych</span>
        </Link>
        <button type="button" className="topbar__btn" onClick={toggle} aria-label={themeLabel}>
          {effective === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Primary">
        {SECTIONS.map((s) => (
          <Link key={s.to} to={s.to} aria-current={current(s.match)}>{s.label}</Link>
        ))}
        <button type="button" onClick={() => setPaletteOpen(true)}>Search</button>
      </nav>
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </div>
  );
}

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
}
