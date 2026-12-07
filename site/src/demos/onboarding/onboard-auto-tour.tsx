import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import "./onboard-auto-tour.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME, WORKSPACES } from "../kit/data";
import type { DemoModule } from "../registry";

/* ───────────── geometry: target rect relative to the demo root ───────────── */

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function relRect(root: HTMLElement, el: Element): Box {
  const r = root.getBoundingClientRect();
  const s = r.width / root.offsetWidth || 1;
  const e = el.getBoundingClientRect();
  return { x: (e.left - r.left) / s, y: (e.top - r.top) / s, w: e.width / s, h: e.height / s };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

type Placement = "right" | "bottom" | "bottom-end";

/** Positions a spotlight hole and a card next to `[data-obat=target]` inside root. */
function usePlacement(
  rootRef: RefObject<HTMLDivElement | null>,
  holeRef: RefObject<HTMLDivElement | null>,
  cardRef: RefObject<HTMLDivElement | null>,
  target: string | null,
  placement: Placement,
  pad: number,
) {
  const place = useCallback(() => {
    const root = rootRef.current;
    const hole = holeRef.current;
    const card = cardRef.current;
    if (!root || !hole || !card || !target) return;
    const el = root.querySelector(`[data-obat="${target}"]`);
    if (!el) return;
    const b = relRect(root, el);
    const W = root.offsetWidth;
    const H = root.offsetHeight;
    const hx = b.x - pad;
    const hy = b.y - pad;
    hole.style.width = `${b.w + pad * 2}px`;
    hole.style.height = `${b.h + pad * 2}px`;
    hole.style.transform = `translate(${hx}px, ${hy}px)`;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    let left: number;
    let top: number;
    if (placement === "right") {
      left = b.x + b.w + pad + 12;
      top = clamp(b.y - 4, 8, H - ch - 8);
    } else if (placement === "bottom-end") {
      top = b.y + b.h + pad + 10;
      left = clamp(b.x + b.w - cw, 8, W - cw - 8);
    } else {
      top = b.y + b.h + pad + 10;
      left = clamp(b.x + b.w / 2 - cw / 2, 8, W - cw - 8);
    }
    if (left + cw > W - 8) {
      // Not enough room to the right: drop below instead.
      left = clamp(b.x, 8, W - cw - 8);
      top = clamp(b.y + b.h + pad + 10, 8, H - ch - 8);
    }
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }, [rootRef, holeRef, cardRef, target, placement, pad]);

  useLayoutEffect(() => {
    place();
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !target) return;
    const ro = new ResizeObserver(() => place());
    ro.observe(root);
    return () => ro.disconnect();
  }, [rootRef, target, place]);
}

function useTimeouts() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    ids.current.push(t);
    return t;
  }, []);
}

/* ───────────── shared chrome ───────────── */

const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "inbox", label: "Inbox", icon: "inbox" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "reports", label: "Reports", icon: "grid" },
] as const;

function Sidebar({ active, onNav }: { active: string; onNav: (id: string) => void }) {
  const ws = WORKSPACES[0];
  return (
    <aside className="obat-side" data-obat="sidebar" aria-label="Sidebar">
      <div className="obat-ws">
        <span className="obat-ws__mark" style={{ background: `oklch(0.55 0.17 ${ws.hue})` }} aria-hidden>
          {ws.initials}
        </span>
        <span className="dk-truncate">{ws.name}</span>
      </div>
      <nav className="obat-nav" aria-label="Main">
        {NAV.map((n) => (
          <button
            key={n.id}
            className="dk-navitem obat-navitem"
            data-obat={n.id}
            aria-current={active === n.id ? "page" : undefined}
            onClick={() => onNav(n.id)}
          >
            <Icon name={n.icon} size={15} />
            <span className="dk-truncate">{n.label}</span>
          </button>
        ))}
      </nav>
      <span className="dk-grow" />
      <button
        className="dk-navitem obat-navitem"
        data-obat="settings"
        aria-current={active === "settings" ? "page" : undefined}
        onClick={() => onNav("settings")}
      >
        <Icon name="settings" size={15} />
        <span className="dk-truncate">Settings</span>
      </button>
    </aside>
  );
}

function Header({
  title,
  help,
  onSearch,
}: {
  title: string;
  help: ReactNode;
  onSearch: () => void;
}) {
  return (
    <header className="obat-head">
      <h3 className="obat-title">{title}</h3>
      <span className="dk-grow" />
      <button className="obat-search" data-obat="search" aria-label="Search" onClick={onSearch}>
        <Icon name="search" size={14} />
        <span className="obat-search__label">Search</span>
        <kbd className="obat-kbd">/</kbd>
      </button>
      <button className="dk-btn dk-btn--ghost dk-btn--icon obat-ibtn" data-obat="filters" aria-label="Filters">
        <Icon name="filter" size={15} />
      </button>
      {help}
      <Avatar p={ME} size={24} />
    </header>
  );
}

const pageTitle = (id: string) => (id === "home" ? "Home" : id[0].toUpperCase() + id.slice(1));

/* ─────────────────────────── Bad ─────────────────────────── */

const BAD_STEPS: { target: string; text: string; body: string; placement: Placement }[] = [
  { target: "sidebar", text: "This is your sidebar", body: "Everything in Relay starts here.", placement: "right" },
  { target: "projects", text: "These are your Projects", body: "Projects group related issues together.", placement: "right" },
  { target: "inbox", text: "This is your Inbox", body: "Mentions and assignments land here.", placement: "right" },
  { target: "search", text: "This is Search", body: "Find any issue, project or person.", placement: "bottom-end" },
  { target: "filters", text: "These are Filters", body: "Narrow any list down to what matters.", placement: "bottom-end" },
  { target: "reports", text: "These are Reports", body: "See how your team is tracking.", placement: "right" },
  { target: "settings", text: "These are Settings", body: "Manage your workspace and profile.", placement: "right" },
];

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const [page, setPage] = useState("home");
  const [helpOpen, setHelpOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const noteT = useRef<number | undefined>(undefined);

  const flash = (msg: string, ms = 3600) => {
    setNote(msg);
    window.clearTimeout(noteT.current);
    noteT.current = later(() => setNote(null), ms);
  };

  // Two seconds after load, the tour starts by itself.
  useEffect(() => {
    const t = window.setTimeout(() => setStep(0), 2000);
    return () => window.clearTimeout(t);
  }, []);

  const s = step == null ? null : BAD_STEPS[step];
  usePlacement(rootRef, holeRef, cardRef, s?.target ?? null, s?.placement ?? "right", 4);

  const next = () => {
    if (step == null) return;
    if (step === BAD_STEPS.length - 1) {
      setStep(null);
      flash("Seven steps later: the same empty dashboard, and nothing done yet.");
    } else setStep(step + 1);
  };

  return (
    <div className="obat" ref={rootRef}>
      <Sidebar active={page} onNav={setPage} />
      <div className="obat-main">
        <Header
          title={pageTitle(page)}
          onSearch={() => undefined}
          help={
            <div className="obat-helpwrap">
              <button className="dk-btn dk-btn--ghost dk-btn--icon obat-ibtn" aria-label="Help" onClick={() => setHelpOpen((o) => !o)}>
                <span className="obat-q" aria-hidden>?</span>
              </button>
              {helpOpen && (
                <div className="dk-menu obat-menu" role="menu">
                  <button className="dk-menu__item" role="menuitem" onClick={() => setHelpOpen(false)}>
                    <Icon name="file" size={14} /> Documentation
                  </button>
                  <button className="dk-menu__item" role="menuitem" onClick={() => setHelpOpen(false)}>
                    <Icon name="message" size={14} /> Contact support
                  </button>
                </div>
              )}
            </div>
          }
        />
        <div className="obat-body">
          <h2 className="obat-h2">Welcome to Relay, {ME.name.split(" ")[0]}</h2>
          <div className="obat-widgets">
            <div className="dk-card obat-widget">
              <span className="obat-widget__k">My issues</span>
              <span className="obat-widget__v">0</span>
              <span className="dk-faint dk-small">No issues yet</span>
            </div>
            <div className="dk-card obat-widget">
              <span className="obat-widget__k">Cycle progress</span>
              <span className="obat-widget__v">0%</span>
              <span className="dk-faint dk-small">No active cycle</span>
            </div>
            <div className="dk-card obat-widget">
              <span className="obat-widget__k">Activity</span>
              <span className="obat-widget__v">0</span>
              <span className="dk-faint dk-small">Nothing here yet</span>
            </div>
          </div>
        </div>
      </div>

      {s && step != null && (
        <>
          <div
            className="obat-block"
            onClick={() => flash(`Clicked under the tour: nothing happened. The page it describes is locked.`)}
          />
          <div ref={holeRef} className="obat-hole obat-hole--bad" aria-hidden />
          <div ref={cardRef} key={step} className="obat-bcard" role="dialog" aria-label="Tour">
            <button className="obat-bcard__x" aria-label="Close" onClick={() => {
              setStep(null);
              flash("Tour closed and marked as done for good. There is no way to start it again.", 4200);
            }}>
              <Icon name="x" size={11} />
            </button>
            <b className="obat-bcard__t">
              {s.text} ({step + 1}/{BAD_STEPS.length})
            </b>
            <p className="obat-bcard__b">{s.body}</p>
            <div className="obat-bcard__foot">
              <button className="dk-btn dk-btn--primary obat-bnext" onClick={next}>
                {step === BAD_STEPS.length - 1 ? "Finish" : "Next"}
              </button>
            </div>
          </div>
        </>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const GOOD_STEPS: { target: string; title: string; body: string; placement: Placement }[] = [
  {
    target: "firstrun",
    title: "Start with a project",
    body: "Projects hold your team's issues. Try it now: Create project works while the tour is open.",
    placement: "bottom",
  },
  { target: "search", title: "Find anything", body: "Search issues, projects and people. Press / from any page.", placement: "bottom-end" },
  { target: "help", title: "Help lives here", body: "Replay this tour, read the docs or reach support from this menu.", placement: "bottom-end" },
];

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const [page, setPage] = useState("home");
  const [helpOpen, setHelpOpen] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [toured, setToured] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [project, setProject] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const noteT = useRef<number | undefined>(undefined);

  const flash = (msg: string) => {
    setNote(msg);
    window.clearTimeout(noteT.current);
    noteT.current = later(() => setNote(null), 3600);
  };

  const s = step == null ? null : GOOD_STEPS[step];
  usePlacement(rootRef, holeRef, cardRef, s?.target ?? null, s?.placement ?? "bottom", 6);

  // Close the Help menu on outside press.
  useEffect(() => {
    if (!helpOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || helpBtn.current?.contains(t)) return;
      setHelpOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [helpOpen]);

  // Focus the first menu item when the Help menu opens.
  useEffect(() => {
    if (!helpOpen) return;
    const raf = requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [helpOpen]);

  // Move focus to Next whenever the step changes.
  useEffect(() => {
    if (step == null) return;
    const raf = requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [step]);

  useEffect(() => {
    if (!creating) return;
    const raf = requestAnimationFrame(() => nameRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [creating]);

  const startTour = (from: HTMLElement | null) => {
    opener.current = from;
    setHelpOpen(false);
    setPage("home");
    setStep(0);
  };
  const endTour = (finished: boolean) => {
    const at = step;
    setStep(null);
    if (finished) {
      setToured(true);
      flash("Tour done. Replay it any time from Help.");
    } else if (at != null) {
      flash(`Tour ended at step ${at + 1} of 3. It stays in Help.`);
    }
    const back = opener.current?.isConnected ? opener.current : helpBtn.current;
    back?.focus({ preventScroll: true });
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[n]?.focus();
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setHelpOpen(false);
      helpBtn.current?.focus();
    } else if (e.key === "Tab") {
      setHelpOpen(false);
    }
  };

  const createProject = () => {
    const n = name.trim() || "Atlas launch";
    setProject(n);
    setCreating(false);
    setName("");
  };

  const checklist = [
    { id: "project", label: "Create a project", done: !!project },
    { id: "invite", label: "Invite your team", done: false },
  ];

  return (
    <div
      className="obat"
      ref={rootRef}
      onKeyDown={(e) => {
        if (e.key === "Escape" && step != null) {
          e.preventDefault();
          endTour(false);
        }
      }}
    >
      <Sidebar active={page} onNav={setPage} />
      <div className="obat-main">
        <Header
          title={pageTitle(page)}
          onSearch={() => undefined}
          help={
            <div className="obat-helpwrap">
              <button
                ref={helpBtn}
                className="dk-btn dk-btn--ghost dk-btn--icon obat-ibtn"
                data-obat="help"
                aria-label="Help"
                aria-haspopup="menu"
                aria-expanded={helpOpen}
                onClick={() => setHelpOpen((o) => !o)}
              >
                <span className="obat-q" aria-hidden>
                  ?
                </span>
              </button>
              {helpOpen && (
                <div ref={menuRef} className="dk-menu obat-menu" role="menu" aria-label="Help" onKeyDown={onMenuKey}>
                  <button className="dk-menu__item" role="menuitem" onClick={() => startTour(helpBtn.current)}>
                    <Icon name="sparkle" size={14} /> Take the 3-step tour
                  </button>
                  <div className="dk-menu__sep" role="separator" />
                  <button className="dk-menu__item" role="menuitem" onClick={() => setHelpOpen(false)}>
                    <Icon name="file" size={14} /> Documentation
                  </button>
                  <button className="dk-menu__item" role="menuitem" onClick={() => setHelpOpen(false)}>
                    <Icon name="command" size={14} /> Keyboard shortcuts
                  </button>
                </div>
              )}
            </div>
          }
        />
        <div className="obat-body">
          {page === "home" ? (
            <div className="obat-first">
              <section className="dk-card obat-firstrun" data-obat="firstrun" aria-labelledby="obat-fr-h">
                {project ? (
                  <>
                    <span className="obat-fr-icon obat-fr-icon--done" aria-hidden>
                      <Icon name="check" size={18} />
                    </span>
                    <h2 id="obat-fr-h" className="obat-h2">{project} is ready</h2>
                    <p className="dk-muted">Add the first issue, or invite the people who will work on it.</p>
                    <div className="dk-row obat-fr-actions">
                      <button className="dk-btn dk-btn--primary">
                        <Icon name="plus" size={14} /> New issue
                      </button>
                      <button className="dk-btn">Invite team</button>
                    </div>
                  </>
                ) : creating ? (
                  <form
                    className="obat-create"
                    onSubmit={(e) => {
                      e.preventDefault();
                      createProject();
                    }}
                  >
                    <label className="dk-label" htmlFor="obat-pname">
                      Project name
                    </label>
                    <input
                      ref={nameRef}
                      id="obat-pname"
                      className="dk-input"
                      placeholder="Atlas launch"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape" && step == null) {
                          e.stopPropagation();
                          setCreating(false);
                        }
                      }}
                    />
                    <div className="dk-row obat-fr-actions">
                      <button type="submit" className="dk-btn dk-btn--primary">
                        Create
                      </button>
                      <button type="button" className="dk-btn dk-btn--ghost" onClick={() => setCreating(false)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <span className="obat-fr-icon" aria-hidden>
                      <Icon name="folder" size={18} />
                    </span>
                    <h2 id="obat-fr-h" className="obat-h2">Start by creating a project</h2>
                    <p className="dk-muted">A project holds the issues your team is working on.</p>
                    <div className="dk-row obat-fr-actions">
                      <button className="dk-btn dk-btn--primary" onClick={() => setCreating(true)}>
                        <Icon name="plus" size={14} /> Create project
                      </button>
                    </div>
                  </>
                )}
              </section>
              <section className="obat-check" aria-labelledby="obat-ck-h">
                <h4 id="obat-ck-h" className="obat-check__h">
                  Set up Relay
                </h4>
                <ol className="obat-check__list">
                  {checklist.map((c) => (
                    <li key={c.id} className={`obat-check__item ${c.done ? "is-done" : ""}`}>
                      <span className="obat-check__box" aria-hidden>
                        {c.done && <Icon name="check" size={11} stroke={2.2} />}
                      </span>
                      <span>{c.label}</span>
                      {c.done && <span className="obat-sr">, done</span>}
                    </li>
                  ))}
                  <li className={`obat-check__item ${toured ? "is-done" : ""}`}>
                    <span className="obat-check__box" aria-hidden>
                      {toured && <Icon name="check" size={11} stroke={2.2} />}
                    </span>
                    <button className="obat-link" onClick={(e) => startTour(e.currentTarget)}>
                      Take the 3-step tour
                    </button>
                  </li>
                </ol>
              </section>
            </div>
          ) : (
            <div className="obat-empty">
              <h2 className="obat-h2">{pageTitle(page)}</h2>
              <p className="dk-muted">Nothing here until your first project exists.</p>
              <button className="dk-btn" onClick={() => setPage("home")}>
                Back to Home
              </button>
            </div>
          )}
        </div>
      </div>

      {s && step != null && (
        <>
          <div ref={holeRef} className="obat-hole obat-hole--good" aria-hidden />
          <div
            ref={cardRef}
            className="obat-card"
            role="dialog"
            aria-modal="false"
            aria-labelledby="obat-card-t"
            aria-describedby="obat-card-b"
          >
            <div className="obat-card__top">
              <span className="obat-card__count">
                {step + 1} of {GOOD_STEPS.length}
              </span>
              <button className="obat-card__end" onClick={() => endTour(false)}>
                End tour
              </button>
            </div>
            <div className="obat-card__stack" key={step}>
              <h4 id="obat-card-t" className="obat-card__t">
                {s.title}
              </h4>
              <p id="obat-card-b" className="obat-card__b">
                {s.body}
              </p>
            </div>
            <div className="obat-card__foot">
              <span className="obat-dots" aria-hidden>
                {GOOD_STEPS.map((_, i) => (
                  <span key={i} className={`obat-dot ${i === step ? "is-on" : ""}`} />
                ))}
              </span>
              <span className="dk-grow" />
              {step > 0 && (
                <button className="dk-btn" onClick={() => setStep(step - 1)}>
                  Back
                </button>
              )}
              <button
                ref={nextRef}
                className="dk-btn dk-btn--primary"
                onClick={() => (step === GOOD_STEPS.length - 1 ? endTour(true) : setStep(step + 1))}
              >
                {step === GOOD_STEPS.length - 1 ? "Done" : "Next"}
              </button>
            </div>
          </div>
        </>
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Wait two seconds on the left; on the right, start the tour from ? and try Create project mid-tour.",
  height: 480,
};
