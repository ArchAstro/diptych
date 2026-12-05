import { useEffect, useRef, useState, type ReactNode } from "react";
import "./visual-dark-mode.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { VisControls } from "./vis-shared";

type Theme = "light" | "dark";
const CARDS = [ISSUES[0], ISSUES[1], ISSUES[2]];

/** Fake product screenshot attached to an issue. Colors are meaningful (a chart), so inverting it breaks it. */
function Shot() {
  return (
    <div className="vdm-shot" aria-label="Attached screenshot: invoice PDF" role="img">
      <div className="vdm-shot__bar" />
      <div className="vdm-shot__row">
        <span className="vdm-shot__logo" />
        <span className="vdm-shot__line" />
      </div>
      <div className="vdm-shot__total">€ 1,240.00</div>
      <div className="vdm-shot__chips">
        <span style={{ background: "#ef4444" }} />
        <span style={{ background: "#22c55e" }} />
        <span style={{ background: "#f59e0b" }} />
      </div>
    </div>
  );
}

function App({
  theme,
  menuOpen,
  setMenuOpen,
  skeleton,
  switcher,
}: {
  theme: Theme;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  skeleton?: boolean;
  switcher: ReactNode;
}) {
  return (
    <div className="vdm-app" data-theme={theme}>
      <aside className="vdm-side">
        <div className="vdm-ws">
          <span className="vdm-ws__logo">H</span> Halcyon Labs
        </div>
        <button className="vdm-nav">
          <Icon name="inbox" size={15} /> Inbox <span className="vdm-count">4</span>
        </button>
        <button className="vdm-nav is-active">
          <Icon name="user" size={15} /> My issues
        </button>
        <button className="vdm-nav">
          <Icon name="layers" size={15} /> Projects
        </button>
        <div className="vdm-side__foot">{switcher}</div>
      </aside>
      <main className="vdm-main">
        <header className="vdm-head">
          <h2>My issues</h2>
          <button className="vdm-primary">
            <Icon name="plus" size={14} stroke={2} /> New issue
          </button>
        </header>
        <div className="vdm-cards">
          {skeleton
            ? [0, 1, 2].map((i) => (
                <div key={i} className="vdm-card vdm-card--sk">
                  <span className="vdm-sk" style={{ width: "40%" }} />
                  <span className="vdm-sk" style={{ width: "80%" }} />
                </div>
              ))
            : CARDS.map((is, i) => (
                <article key={is.key} className="vdm-card">
                  <div className="vdm-card__top">
                    <StatusDot status={is.status} />
                    <a href="#" className="vdm-key" onClick={(e) => e.preventDefault()}>
                      {is.key}
                    </a>
                    <span className="vdm-card__sub">{is.status}</span>
                    {i === 0 && (
                      <div className="vdm-menu-wrap">
                        <button
                          className="vdm-more"
                          aria-label="Issue actions"
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          onClick={() => setMenuOpen(!menuOpen)}
                        >
                          <Icon name="more-h" size={16} stroke={2.4} />
                        </button>
                        {menuOpen && (
                          <div className="vdm-pop" role="menu">
                            <button role="menuitem" className="vdm-pop__item">
                              <Icon name="user" size={14} /> Assign to…
                            </button>
                            <button role="menuitem" className="vdm-pop__item">
                              <Icon name="board" size={14} /> Change status
                            </button>
                            <button role="menuitem" className="vdm-pop__item">
                              <Icon name="link" size={14} /> Copy link
                            </button>
                            <div className="vdm-pop__sep" />
                            <button role="menuitem" className="vdm-pop__item vdm-pop__item--danger">
                              <Icon name="trash" size={14} /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="vdm-card__title">{is.title}</div>
                  <div className="vdm-card__meta">
                    <Avatar id={is.assignee} size={16} /> {is.priority} · {is.estimate} pts
                  </div>
                  {i === 0 && <Shot />}
                </article>
              ))}
        </div>
      </main>
    </div>
  );
}

function useReload(ms: number) {
  const [phase, setPhase] = useState<"idle" | "loading">("idle");
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const reload = () => {
    setPhase("loading");
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setPhase("idle"), ms);
  };
  return { loading: phase === "loading", reload };
}

export function Bad() {
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(true);
  const { loading, reload } = useReload(450);
  const [flashed, setFlashed] = useState(false);
  // The theme lives in JS state that only applies after the first paint: reload flashes light.
  const theme: Theme = loading ? "light" : dark ? "dark" : "light";
  return (
    <div className="vdm-root vdm-bad">
      <App
        theme={theme}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        switcher={
          <label className="vdm-bad-switch">
            <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Dark mode
          </label>
        }
      />
      {flashed && !loading && dark && <Note tone="bad">White flash: the dark theme was applied after the page had already painted.</Note>}
      <VisControls>
        <button
          className="vis-toggle"
          onClick={() => {
            setFlashed(true);
            reload();
          }}
        >
          <Icon name="refresh" size={13} /> Reload
        </button>
      </VisControls>
    </div>
  );
}

type Pref = "system" | "light" | "dark";
function useSystemDark() {
  const [d, setD] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const on = () => setD(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return d;
}

export function Good() {
  const [pref, setPref] = useState<Pref>("dark");
  const sysDark = useSystemDark();
  const [menuOpen, setMenuOpen] = useState(true);
  const { loading, reload } = useReload(380);
  const [reloaded, setReloaded] = useState(false);
  // Resolved before first paint (in a real app: a blocking inline script reads the stored pref).
  const theme: Theme = pref === "system" ? (sysDark ? "dark" : "light") : pref;
  const opts: { id: Pref; label: string; icon: string }[] = [
    { id: "system", label: "System", icon: "settings" },
    { id: "light", label: "Light", icon: "sun" },
    { id: "dark", label: "Dark", icon: "moon" },
  ];
  return (
    <div className="vdm-root vdm-good">
      <App
        theme={theme}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        skeleton={loading}
        switcher={
          <div className="vdm-seg" role="radiogroup" aria-label="Theme">
            {opts.map((o) => (
              <button
                key={o.id}
                role="radio"
                aria-checked={pref === o.id}
                className="vdm-seg__opt"
                title={o.id === "system" ? `System (${sysDark ? "dark" : "light"})` : o.label}
                onClick={() => setPref(o.id)}
              >
                <Icon name={o.icon} size={13} />
                <span className="vdm-sr">{o.label}</span>
              </button>
            ))}
          </div>
        }
      />
      {reloaded && !loading && <Note tone="good">No flash: the saved theme is resolved before the first paint.</Note>}
      <VisControls>
        <button
          className="vis-toggle"
          onClick={() => {
            setReloaded(true);
            reload();
          }}
        >
          <Icon name="refresh" size={13} /> Reload
        </button>
      </VisControls>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find the edge of the open menu and read the card text in each. Then hit Reload.",
  height: 480,
};
