import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./onboard-setup-questions.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

/* ───────── Bad: four survey screens, then the same empty dashboard ───────── */

const ROLES = [
  "Software engineer",
  "Engineering manager",
  "Product manager",
  "Designer",
  "QA engineer",
  "Data analyst",
  "Marketing",
  "Sales",
  "Customer support",
  "Operations",
  "Founder or executive",
  "Student",
  "Consultant",
  "Other",
];
const SIZES = ["Just me", "2 to 10", "11 to 50", "51 to 200", "201 to 1,000", "More than 1,000"];
const SOURCES = ["Search engine", "Friend or colleague", "Social media", "Podcast", "Blog or article", "Event", "Other"];
const USES = [
  "Bug tracking",
  "Sprint planning",
  "Roadmaps",
  "Product launches",
  "Client work",
  "Marketing campaigns",
  "IT requests",
  "Hiring",
  "Content calendar",
  "OKRs",
  "Personal tasks",
  "Other",
];

export function Bad() {
  const [step, setStep] = useState(0);
  const [role, setRole] = useState("");
  const [size, setSize] = useState("");
  const [source, setSource] = useState("");
  const [uses, setUses] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="obsq obsq-dash">
        <header className="dk-shell__header">
          <span className="obsq-logo" aria-hidden="true">
            R
          </span>
          <b>Halcyon Labs</b>
          <span className="dk-grow" />
          <Avatar p={ME} size={24} />
        </header>
        <div className="obsq-dash__body">
          <h2 className="obsq-dash__h">Welcome to Relay</h2>
          <div className="obsq-widgets">
            {[
              { t: "Projects", e: "No projects yet", i: "folder" },
              { t: "Issues", e: "No issues yet", i: "list" },
              { t: "Reports", e: "No data yet", i: "grid" },
            ].map((w) => (
              <section key={w.t} className="dk-card obsq-widget">
                <h3 className="obsq-widget__t">{w.t}</h3>
                <div className="obsq-widget__empty">
                  <Icon name={w.i} size={20} />
                  <span>{w.e}</span>
                </div>
              </section>
            ))}
          </div>
        </div>
        <Note tone="bad">Four answers given. Nothing on this screen uses any of them.</Note>
      </div>
    );

  const canNext = [role !== "", size !== "", source !== "", uses.length > 0][step];
  const titles = ["What is your role?", "Company size?", "How did you hear about us?", "What will you use Relay for?"];

  return (
    <div className="obsq obsq-survey">
      <div className="obsq-survey__card dk-card">
        <div className="obsq-survey__top">
          <span className="dk-faint dk-small">Step {step + 1} of 4</span>
          <div className="obsq-bar">
            <span style={{ transform: `scaleX(${(step + 1) / 4})` }} />
          </div>
        </div>
        <h2 className="obsq-survey__q">{titles[step]}</h2>
        <div className="obsq-survey__body">
          {step === 0 && (
            <select className="dk-input" aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Select...</option>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          )}
          {step === 1 && (
            <div className="obsq-radios" role="radiogroup" aria-label="Company size">
              {SIZES.map((s) => (
                <label key={s} className="obsq-opt">
                  <input type="radio" name="obsq-size" checked={size === s} onChange={() => setSize(s)} />
                  {s}
                </label>
              ))}
            </div>
          )}
          {step === 2 && (
            <select className="dk-input" aria-label="How did you hear about us" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">Select...</option>
              {SOURCES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          )}
          {step === 3 && (
            <div className="obsq-checks">
              {USES.map((u) => (
                <label key={u} className="obsq-opt">
                  <input
                    type="checkbox"
                    checked={uses.includes(u)}
                    onChange={() => setUses((l) => (l.includes(u) ? l.filter((x) => x !== u) : [...l, u]))}
                  />
                  {u}
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="obsq-survey__foot">
          {step > 0 && (
            <button className="dk-btn dk-btn--ghost" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <span className="dk-grow" />
          <button
            className="dk-btn dk-btn--primary"
            disabled={!canNext}
            onClick={() => (step === 3 ? setDone(true) : setStep(step + 1))}
          >
            {step === 3 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────── Good: one goal question that builds the first project ───────── */

type GoalId = "bugs" | "launch" | "sprint" | "clients";
interface Goal {
  id: GoalId;
  label: string;
  icon: string;
  project: string;
  columns: string[];
  issues: { key: string; title: string; col: number }[];
}

const GOALS: Goal[] = [
  {
    id: "bugs",
    label: "Bugs",
    icon: "alert",
    project: "Bug tracker",
    columns: ["Triage", "Fixing", "Fixed"],
    issues: [
      { key: "REL-142", title: "Invoice PDF renders wrong currency symbol", col: 1 },
      { key: "REL-139", title: "Onboarding checklist skips team invite step", col: 0 },
      { key: "REL-144", title: "Export button does nothing in Safari", col: 0 },
    ],
  },
  {
    id: "launch",
    label: "A product launch",
    icon: "star",
    project: "Atlas launch",
    columns: ["To do", "In progress", "Ready", "Launched"],
    issues: [
      { key: "REL-137", title: "Launch page hero copy review", col: 1 },
      { key: "REL-128", title: "Press kit download page", col: 2 },
      { key: "REL-145", title: "Pricing page FAQ", col: 0 },
    ],
  },
  {
    id: "sprint",
    label: "A sprint",
    icon: "refresh",
    project: "Sprint 1 · 2 weeks",
    columns: ["Todo", "In progress", "In review", "Done"],
    issues: [
      { key: "REL-133", title: "Rate-limit public API tokens", col: 1 },
      { key: "REL-141", title: "SSO enforcement toggle", col: 2 },
      { key: "REL-121", title: "Audit log export to CSV", col: 0 },
    ],
  },
  {
    id: "clients",
    label: "Client requests",
    icon: "inbox",
    project: "Client requests",
    columns: ["New", "Scoping", "In progress", "Delivered"],
    issues: [
      { key: "REL-146", title: "Brandt Studio: logo export as SVG", col: 0 },
      { key: "REL-147", title: "Add Leo Brandt to the review board", col: 1 },
      { key: "REL-148", title: "November report for Brandt Studio", col: 3 },
    ],
  },
];
const goal = (id: GoalId) => GOALS.find((g) => g.id === id)!;

function Board({ g, size }: { g: Goal; size: "mini" | "full" }) {
  return (
    <div className={`obsq-board obsq-board--${size}`} style={{ gridTemplateColumns: `repeat(${g.columns.length}, minmax(0, 1fr))` }}>
      {g.columns.map((c, ci) => {
        const items = g.issues.filter((i) => i.col === ci);
        return (
          <div key={c} className="obsq-col">
            <div className="obsq-col__h">
              <span className="dk-truncate">{c}</span>
              <span className="obsq-col__n">{items.length}</span>
            </div>
            {items.map((i) => (
              <div key={i.key} className="obsq-issue">
                <span className="dk-mono dk-faint obsq-issue__k">{i.key}</span>
                <span className="obsq-issue__t">{i.title}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function GoalCards({ value, onChange, name }: { value: GoalId; onChange: (g: GoalId) => void; name: string }) {
  return (
    <div className="obsq-cards" role="radiogroup" aria-labelledby={`${name}-q`}>
      {GOALS.map((g) => (
        <label key={g.id} className={`obsq-goal ${value === g.id ? "is-on" : ""}`}>
          <input
            className="obsq-goal__input"
            type="radio"
            name={name}
            checked={value === g.id}
            onChange={() => onChange(g.id)}
          />
          <span className="obsq-goal__icon">
            <Icon name={g.icon} size={16} />
          </span>
          <span className="obsq-goal__label">{g.label}</span>
          {g.id === "bugs" && <span className="dk-badge dk-badge--accent obsq-goal__rec">Recommended</span>}
        </label>
      ))}
    </div>
  );
}

export function Good() {
  const [choice, setChoice] = useState<GoalId>("bugs");
  const [opened, setOpened] = useState<GoalId | "blank" | null>(null);
  const [settings, setSettings] = useState(false);
  const [draft, setDraft] = useState<GoalId>("bugs");
  const [note, setNote] = useState(false);
  const settingsBtn = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (settings) dialogRef.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
  }, [settings]);

  const closeSettings = () => {
    settingsBtn.current?.focus();
    setSettings(false);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && settings) {
      e.stopPropagation();
      closeSettings();
    }
  };

  if (opened) {
    const g = opened === "blank" ? null : goal(opened);
    const blank: Goal = { id: "bugs", label: "", icon: "", project: "My first project", columns: ["Todo", "In progress", "Done"], issues: [] };
    const shown = g ?? blank;
    return (
      <div className="obsq obsq-proj" onKeyDown={onKey}>
        <header className="dk-shell__header">
          <span className="obsq-logo" aria-hidden="true">
            R
          </span>
          <span className="dk-faint">Halcyon Labs</span>
          <Icon name="chevron-right" size={14} className="dk-faint" />
          <b className="dk-truncate">{shown.project}</b>
          <span className="dk-grow" />
          <button
            ref={settingsBtn}
            className="dk-btn dk-btn--ghost"
            onClick={() => {
              setDraft(opened === "blank" ? "bugs" : opened);
              setSettings(true);
            }}
          >
            <Icon name="settings" size={14} /> Project settings
          </button>
        </header>
        <div className="obsq-proj__body">
          {g ? (
            <p className="obsq-proj__from dk-small">
              <Icon name="sparkle" size={14} /> Set up for {g.label.toLowerCase()}: {g.columns.length} columns and 3 sample issues.
            </p>
          ) : (
            <p className="obsq-proj__from dk-small">
              <Icon name="info" size={14} /> A blank project with three columns. Pick a template any time in Project settings.
            </p>
          )}
          <Board g={shown} size="full" />
        </div>
        {settings && (
          <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeSettings()}>
            <div ref={dialogRef} className="dk-dialog obsq-dialog" role="dialog" aria-modal="true" aria-labelledby="obsq-set-q">
              <h3 id="obsq-set-q" className="obsq-dialog__h">
                Project template
              </h3>
              <p className="dk-muted dk-small">Changes the columns and sample issues. Issues you added stay.</p>
              <GoalCards value={draft} onChange={setDraft} name="obsq-set" />
              <div className="obsq-dialog__foot">
                <button className="dk-btn" onClick={closeSettings}>
                  Cancel
                </button>
                <button
                  className="dk-btn dk-btn--primary"
                  onClick={() => {
                    setOpened(draft);
                    setChoice(draft);
                    closeSettings();
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
        {note && <Note tone="good">One answer built this board. Change it any time in Project settings.</Note>}
      </div>
    );
  }

  const g = goal(choice);
  return (
    <div className="obsq obsq-setup">
      <div className="obsq-setup__inner">
        <section className="obsq-ask">
          <h2 id="obsq-goal-q" className="obsq-ask__q">
            What do you want to track first?
          </h2>
          <GoalCards value={choice} onChange={setChoice} name="obsq-goal" />
          <p className="dk-muted dk-small obsq-ask__why">We use this to set up your first project. You can change it later.</p>
        </section>
        <section className="obsq-preview" aria-label="Preview of your first project">
          <span className="obsq-sr" role="status">{`Preview: ${g.project}, columns ${g.columns.join(", ")}`}</span>
          <div className="obsq-preview__bar">
            <span className="obsq-preview__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="dk-faint dk-tiny">Preview</span>
          </div>
          <div key={choice} className="obsq-preview__content">
            <div className="obsq-preview__name">
              <Icon name={g.icon} size={14} />
              <b className="dk-truncate">{g.project}</b>
            </div>
            <Board g={g} size="mini" />
          </div>
        </section>
        <div className="obsq-ask__cta">
          <button
            className="dk-btn dk-btn--primary dk-btn--lg"
            onClick={() => {
              setOpened(choice);
              setNote(true);
            }}
          >
            Create project
          </button>
          <button className="obsq-skip" onClick={() => setOpened("blank")}>
            Skip, start blank
          </button>
        </div>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "browser",
  hint: "Answer all four survey questions, then pick a goal, watch the preview change and create the project.",
  height: 540,
};
