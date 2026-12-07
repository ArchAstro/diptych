import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import "./onboard-feature-announcement.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── local helpers ───────────────────────────────────────── */

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  }, []);
}

function useOutside(open: boolean, ref: RefObject<HTMLElement | null>, onOutside: () => void) {
  const cb = useRef(onOutside);
  cb.current = onOutside;
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) cb.current();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, ref]);
}

function menuKeys(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  const i = items.indexOf(document.activeElement as HTMLElement);
  const n = e.key === "ArrowDown" ? (i + 1) % items.length : i <= 0 ? items.length - 1 : i - 1;
  items[n]?.focus();
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/* ── data ────────────────────────────────────────────────── */

const ISSUE = ISSUES[0]; // REL-142
type Comment = { who: string; text: string; when: string };
const THREAD: Comment[] = [
  { who: "tomas", text: "Repro: EUR invoices show $ in the PDF only. The web view is fine.", when: "2h" },
  { who: "priya", text: "The PDF template hardcodes the symbol. Probably the same for GBP.", when: "1h" },
];

type Flags = { mine: boolean; progress: boolean; high: boolean; bug: boolean };
const NO_FLAGS: Flags = { mine: false, progress: false, high: false, bug: false };
const FLAG_LABELS: { k: keyof Flags; label: string }[] = [
  { k: "mine", label: "Assigned to me" },
  { k: "progress", label: "Status: In progress" },
  { k: "high", label: "Priority: Urgent or High" },
  { k: "bug", label: "Label: bug" },
];
const applyFlags = (f: Flags) =>
  ISSUES.filter(
    (i) =>
      (!f.mine || i.assignee === ME.id) &&
      (!f.progress || i.status === "In progress") &&
      (!f.high || i.priority === "Urgent" || i.priority === "High") &&
      (!f.bug || i.labels.includes("bug")),
  );
const anyFlag = (f: Flags) => Object.values(f).some(Boolean);

type View = "issue" | "list";

/* ── shared chrome ───────────────────────────────────────── */

function TopBar({ view, go, right }: { view: View; go: (v: View) => void; right?: ReactNode }) {
  return (
    <header className="obfa-top">
      <span className="obfa-logo" aria-hidden="true">
        R
      </span>
      <nav className="obfa-crumbs" aria-label="Breadcrumb">
        <button className="obfa-crumb" aria-current={view === "list" ? "page" : undefined} onClick={() => go("list")}>
          Issues
        </button>
        {view === "issue" && (
          <>
            <Icon name="chevron-right" size={13} />
            <span className="obfa-crumb obfa-crumb--here" aria-current="page">
              {ISSUE.key}
            </span>
          </>
        )}
      </nav>
      <span className="dk-grow" />
      {right}
      <Avatar p={ME} size={24} />
    </header>
  );
}

function IssueView({
  draft,
  setDraft,
  thread,
  onPost,
  status,
}: {
  draft: string;
  setDraft: (s: string) => void;
  thread: Comment[];
  onPost: () => void;
  status?: ReactNode;
}) {
  return (
    <div className="obfa-issue">
      <div className="obfa-issue__scroll">
        <div className="obfa-issue__meta">
          <span className="dk-mono dk-faint">{ISSUE.key}</span>
          <span className="dk-badge">
            <StatusDot status={ISSUE.status} /> {ISSUE.status}
          </span>
          <span className="dk-badge dk-badge--danger">{ISSUE.priority}</span>
          <span className="obfa-assignee">
            <Avatar id={ISSUE.assignee} size={18} /> {person(ISSUE.assignee).name}
          </span>
        </div>
        <h2 className="obfa-issue__title">{ISSUE.title}</h2>
        <p className="dk-muted obfa-issue__desc">Customers billed in EUR and GBP receive PDFs with a dollar sign. Totals are correct.</p>
        <ul className="obfa-thread" aria-label="Comments">
          {thread.map((c, n) => (
            <li key={n} className="obfa-comment">
              <Avatar id={c.who} size={24} />
              <div>
                <div className="obfa-comment__by">
                  <b>{person(c.who).name}</b> <span className="dk-faint">{c.when}</span>
                </div>
                <p>{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="obfa-composer"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) onPost();
        }}
      >
        <Avatar p={ME} size={24} />
        <div className="obfa-composer__box">
          <textarea
            className="obfa-composer__ta"
            aria-label={`Comment on ${ISSUE.key}`}
            placeholder="Leave a comment"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="obfa-composer__foot">
            <span className="obfa-composer__status">{status}</span>
            <button className="dk-btn dk-btn--primary obfa-composer__btn" type="submit" disabled={!draft.trim()}>
              Comment
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function FiltersPanel({
  flags,
  setFlags,
  onSave,
  tip,
  panelRef,
}: {
  flags: Flags;
  setFlags: (f: Flags) => void;
  onSave: (name: string) => void;
  tip?: ReactNode;
  panelRef: RefObject<HTMLDivElement | null>;
}) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("My open bugs");
  const nameRef = useRef<HTMLInputElement>(null);
  return (
    <div ref={panelRef} className="dk-menu obfa-filters" role="dialog" aria-label="Filters">
      <fieldset className="obfa-filters__set">
        <legend className="obfa-filters__legend">Show issues that match</legend>
        {FLAG_LABELS.map(({ k, label }) => (
          <label key={k} className="obfa-check">
            <input type="checkbox" checked={flags[k]} onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className="dk-menu__sep" />
      {naming ? (
        <form
          className="obfa-save"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) onSave(name.trim());
          }}
        >
          <input ref={nameRef} className="dk-input obfa-save__input" aria-label="View name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="dk-btn dk-btn--primary obfa-save__btn" type="submit" disabled={!name.trim()}>
            Save
          </button>
        </form>
      ) : (
        <div className="obfa-save">
          <button
            className="dk-menu__item obfa-save__open"
            disabled={!anyFlag(flags)}
            onClick={() => {
              setNaming(true);
              requestAnimationFrame(() => nameRef.current?.select());
            }}
          >
            <Icon name="star" size={14} /> Save filter
            {!anyFlag(flags) && <span className="dk-menu__kbd">Pick a filter first</span>}
          </button>
        </div>
      )}
      {tip}
    </div>
  );
}

function ListView({
  flags,
  setFlags,
  views,
  filterBtn,
  onOpen,
}: {
  flags: Flags;
  setFlags: (f: Flags) => void;
  views: { name: string; flags: Flags }[];
  filterBtn: ReactNode;
  onOpen: () => void;
}) {
  const rows = applyFlags(flags);
  return (
    <div className="obfa-list">
      <div className="obfa-toolbar">
        {filterBtn}
        {views.map((v) => {
          const on = JSON.stringify(v.flags) === JSON.stringify(flags);
          return (
            <button key={v.name} className={`obfa-view ${on ? "is-on" : ""}`} aria-pressed={on} onClick={() => setFlags(on ? NO_FLAGS : v.flags)}>
              <Icon name="star" size={12} /> {v.name}
            </button>
          );
        })}
        <span className="dk-grow" />
        <span className="dk-faint dk-small obfa-count">
          {rows.length} of {ISSUES.length}
        </span>
      </div>
      <ul className="obfa-rows" aria-label="Issues">
        {rows.map((i) => (
          <li key={i.key} className="obfa-row">
            <StatusDot status={i.status} />
            <span className="dk-mono dk-faint obfa-key">{i.key}</span>
            {i.key === ISSUE.key ? (
              <button className="dk-truncate dk-grow obfa-rowlink" onClick={onOpen}>
                {i.title}
              </button>
            ) : (
              <span className="dk-truncate dk-grow">{i.title}</span>
            )}
            <Avatar id={i.assignee} size={20} />
          </li>
        ))}
        {!rows.length && <li className="obfa-none">No issues match these filters.</li>}
      </ul>
    </div>
  );
}

function DemoStrip({ children }: { children: ReactNode }) {
  return (
    <div className="obfa-demo" role="group" aria-label="Demo controls">
      <span className="obfa-demo__label">Demo</span>
      {children}
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [view, setView] = useState<View>("issue");
  const [draft, setDraftState] = useState("");
  const [thread, setThread] = useState(THREAD);
  const [modal, setModal] = useState(false);
  const [armed, setArmed] = useState(true);
  const [closedX, setClosedX] = useState(false);
  const [flags, setFlags] = useState<Flags>(NO_FLAGS);
  const [views, setViews] = useState<{ name: string; flags: Flags }[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const draftRef = useRef("");
  const filtersWrap = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const later = useLater();
  useOutside(filtersOpen, filtersWrap, () => setFiltersOpen(false));

  const flash = (s: string) => {
    setNote(s);
    later(() => setNote((n) => (n === s ? null : n)), 4200);
  };
  const setDraft = (s: string) => {
    draftRef.current = s;
    setDraftState(s);
    if (armed && s.trim()) {
      setArmed(false);
      later(() => setModal(true), 1400);
    }
  };
  const tryIt = () => {
    const n = words(draftRef.current);
    setModal(false);
    setDraft("");
    setView("list");
    if (n) flash(`Comment lost: ${n} word${n === 1 ? "" : "s"} on REL-142 vanished when “Try it now” left the page.`);
  };

  return (
    <div className="obfa" onKeyDown={(e) => e.key === "Escape" && filtersOpen && setFiltersOpen(false)}>
      <TopBar view={view} go={setView} />
      <div className="obfa-main">
        {view === "issue" ? (
          <IssueView draft={draft} setDraft={setDraft} thread={thread} onPost={() => { setThread((t) => [...t, { who: ME.id, text: draft.trim(), when: "now" }]); setDraft(""); }} />
        ) : (
          <ListView
            flags={flags}
            setFlags={setFlags}
            views={views}
            onOpen={() => setView("issue")}
            filterBtn={
              <div className="obfa-fwrap" ref={filtersWrap}>
                <button className="dk-btn obfa-fbtn" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>
                  <Icon name="filter" size={14} /> Filters
                </button>
                {filtersOpen && (
                  <FiltersPanel
                    panelRef={panelRef}
                    flags={flags}
                    setFlags={setFlags}
                    onSave={(name) => {
                      setViews((v) => [...v, { name, flags }]);
                      setFiltersOpen(false);
                    }}
                  />
                )}
              </div>
            }
          />
        )}
      </div>
      <DemoStrip>
        <button
          className="obfa-demo__btn"
          onClick={() => {
            if (closedX) {
              setModal(true);
              flash("Back again the next day: × only counted as “not now”.");
            }
          }}
        >
          Simulate: next day
        </button>
      </DemoStrip>

      {modal && (
        <div
          className="dk-backdrop obfa-scrim"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setModal(false);
              setClosedX(true);
            }
          }}
        >
          <div className="dk-dialog obfa-promo" role="dialog" aria-modal="true" aria-label="Introducing Saved Filters">
            <button
              className="obfa-promo__x"
              aria-label="Close"
              onClick={() => {
                setModal(false);
                setClosedX(true);
              }}
            >
              <Icon name="x" size={16} />
            </button>
            <div className="obfa-art" aria-hidden="true">
              <span className="obfa-art__pill" />
              <span className="obfa-art__pill obfa-art__pill--b" />
              <span className="obfa-art__pill obfa-art__pill--c" />
              <span className="obfa-art__star">
                <Icon name="star" size={22} />
              </span>
            </div>
            <h3 className="obfa-promo__h">Introducing Saved Filters! 🎉</h3>
            <p>We've been listening, and we heard you loud and clear! Today we're thrilled to launch Saved Filters, our most requested feature ever.</p>
            <p>Combine any filters you like (status, assignee, priority, labels and more) and save them as a view that's always one click away.</p>
            <p>Teams using Saved Filters find what they need up to 3x faster. Ready to supercharge your workflow?</p>
            <button className="dk-btn dk-btn--primary dk-btn--lg obfa-promo__cta" onClick={tryIt} autoFocus>
              Try it now
            </button>
            <button className="obfa-promo__decline" onClick={() => setModal(false)}>
              No thanks, I don't want to be more productive
            </button>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const [view, setView] = useState<View>("issue");
  const [draft, setDraft] = useState("");
  const [thread, setThread] = useState(THREAD);
  const [flags, setFlags] = useState<Flags>(NO_FLAGS);
  const [views, setViews] = useState<{ name: string; flags: Flags }[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [label, setLabel] = useState(true);
  const [tip, setTip] = useState(true);
  const [ended, setEnded] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const filtersWrap = useRef<HTMLDivElement>(null);
  const filtersBtn = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const helpWrap = useRef<HTMLDivElement>(null);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const helpMenu = useRef<HTMLDivElement>(null);
  const later = useLater();

  const flash = (s: string) => {
    setNote(s);
    later(() => setNote((n) => (n === s ? null : n)), 3800);
  };
  const closeFilters = (refocus = true) => {
    setFiltersOpen(false);
    setTip(false); // the tip belongs to the first use only
    if (refocus) filtersBtn.current?.focus({ preventScroll: true });
  };
  const openFilters = () => {
    setFiltersOpen(true);
    setLabel(false);
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }));
  };
  const closeHelp = (refocus = true) => {
    setHelpOpen(false);
    if (refocus) helpBtn.current?.focus({ preventScroll: true });
  };
  useOutside(filtersOpen, filtersWrap, () => closeFilters(false));
  useOutside(helpOpen, helpWrap, () => closeHelp(false));

  const help = (
    <div className="obfa-helpwrap" ref={helpWrap}>
      <button
        ref={helpBtn}
        className={`obfa-helpbtn ${helpOpen ? "is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={helpOpen}
        onClick={() => {
          if (helpOpen) return closeHelp();
          setHelpOpen(true);
          requestAnimationFrame(() => helpMenu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true }));
        }}
      >
        <Icon name="info" size={15} /> Help
      </button>
      {helpOpen && (
        <div
          ref={helpMenu}
          className="dk-menu obfa-helpmenu"
          role="menu"
          aria-label="Help"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              closeHelp();
            } else if (e.key === "Tab") closeHelp(false);
            else menuKeys(e);
          }}
        >
          <div className="obfa-helpmenu__sec">What's new</div>
          <div className="obfa-news">
            <div className="obfa-news__head">
              <b>Saved filters</b>
              <span className="dk-faint">Dec 4</span>
            </div>
            <p className="dk-muted">Save a set of filters as a view and reuse it from the Issues toolbar.</p>
          </div>
          <button
            className="dk-menu__item obfa-news__link"
            role="menuitem"
            onClick={() => {
              closeHelp(false);
              setView("list");
              requestAnimationFrame(() => filtersBtn.current?.focus({ preventScroll: true }));
            }}
          >
            Go to Filters in Issues <Icon name="arrow-right" size={13} />
          </button>
          <div className="dk-menu__sep" role="separator" />
          <button className="dk-menu__item" role="menuitem" onClick={() => closeHelp()}>
            <Icon name="command" size={14} /> Keyboard shortcuts
          </button>
          <button className="dk-menu__item" role="menuitem" onClick={() => closeHelp()}>
            <Icon name="message" size={14} /> Contact support
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="obfa" onKeyDown={(e) => e.key === "Escape" && filtersOpen && closeFilters()}>
      <TopBar view={view} go={setView} right={help} />
      <div className="obfa-main">
        {view === "issue" ? (
          <IssueView
            draft={draft}
            setDraft={setDraft}
            thread={thread}
            status={
              <>
                <span className={draft.trim() ? "is-on" : ""}>
                  <Icon name="check" size={12} /> Draft kept if you leave
                </span>
              </>
            }
            onPost={() => {
              setThread((t) => [...t, { who: ME.id, text: draft.trim(), when: "now" }]);
              setDraft("");
            }}
          />
        ) : (
          <ListView
            flags={flags}
            setFlags={setFlags}
            views={views}
            onOpen={() => setView("issue")}
            filterBtn={
              <div className="obfa-fwrap" ref={filtersWrap}>
                <button
                  ref={filtersBtn}
                  className="dk-btn obfa-fbtn"
                  aria-haspopup="dialog"
                  aria-expanded={filtersOpen}
                  onClick={() => (filtersOpen ? closeFilters() : openFilters())}
                >
                  <Icon name="filter" size={14} /> Filters
                  {label && <span className="obfa-new">New</span>}
                </button>
                {filtersOpen && (
                  <FiltersPanel
                    panelRef={panelRef}
                    flags={flags}
                    setFlags={setFlags}
                    onSave={(name) => {
                      setViews((v) => [...v, { name, flags }]);
                      closeFilters();
                    }}
                    tip={
                      tip && (
                        <div className="obfa-tip" role="note">
                          <span className="obfa-tip__arrow" aria-hidden="true" />
                          <p>Save this filter to reuse it.</p>
                          <button
                            className="dk-btn obfa-tip__ok"
                            onClick={() => {
                              setTip(false);
                              panelRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
                            }}
                          >
                            Got it
                          </button>
                        </div>
                      )
                    }
                  />
                )}
              </div>
            }
          />
        )}
      </div>
      <DemoStrip>
        <button
          className="obfa-demo__btn"
          disabled={ended}
          onClick={() => {
            setEnded(true);
            setLabel(false);
            setTip(false);
            flash("Campaign ended after 14 days: the label and tip are gone. What's new keeps the entry.");
          }}
        >
          Simulate: 14 days later
        </button>
        <span className="dk-grow" />
        <span className="obfa-demo__state">
          {ended ? "Campaign ended" : `Label ${label ? "on" : "off"} · Tip ${tip ? "on" : "off"}`}
        </span>
      </DemoStrip>
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Start a comment on REL-142 in both panes, then open Issues and Filters on the right.",
  height: 520,
};
