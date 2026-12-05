import { useRef, useState, type ReactNode, type RefObject } from "react";
import "./feedback-success-state.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { Spinner, trapKeys, useModalFocus, useTimeouts } from "./fb-shared";

const BASES = [
  "Analytics", "API gateway", "Atlas launch", "Billing", "Brand refresh", "Checkout", "Compliance", "Customer portal", "Data pipeline",
  "Design system", "Docs site", "Email", "Growth", "Help center", "Infra hardening", "Integrations", "Localization", "Marketing site",
  "Mobile", "Mobile onboarding", "Notifications", "Observability", "Partner program", "Payments", "Performance", "Pricing", "Search",
  "Security", "Support tools", "Web app",
];
const SEED = BASES.flatMap((b) => [b, `${b} v2`]).sort((a, b) => a.localeCompare(b)); // 60 projects
const NEW_NAME = "Mobile v3";
type View = "projects" | "settings" | "project";

function Shell({ view, onView, children }: { view: View; onView: (v: View) => void; children: ReactNode }) {
  return (
    <div className="dk-shell">
      <aside className="dk-shell__side sss-side">
        <div className="dk-navsection">Halcyon Labs</div>
        <button className="dk-navitem" aria-current={view !== "settings" ? "page" : undefined} onClick={() => onView("projects")}>
          <Icon name="folder" size={16} /> Projects
        </button>
        <button className="dk-navitem" aria-current={view === "settings" ? "page" : undefined} onClick={() => onView("settings")}>
          <Icon name="settings" size={16} /> Settings
        </button>
      </aside>
      <div className="dk-shell__main">{children}</div>
    </div>
  );
}

function ProjectList({
  projects,
  onNew,
  onQuick,
  highlight,
  onOpen,
  newBtn,
}: {
  projects: string[];
  onNew: () => void;
  onQuick: (name: string) => void;
  highlight?: string | null;
  onOpen?: (name: string) => void;
  newBtn?: RefObject<HTMLButtonElement | null>;
}) {
  const [q, setQ] = useState("");
  return (
    <>
      <header className="dk-shell__header">
        <h3 className="sss-h">Projects</h3>
        <span className="dk-faint dk-small">{projects.length}</span>
        <span className="dk-grow" />
        <button ref={newBtn} className="dk-btn dk-btn--primary" onClick={onNew}>
          <Icon name="plus" size={14} /> New project
        </button>
      </header>
      <div className="dk-shell__body">
        <form
          className="sss-quick"
          onSubmit={(e) => {
            e.preventDefault();
            if (!q.trim()) return;
            onQuick(q.trim());
            setQ("");
          }}
        >
          <Icon name="plus" size={14} />
          <input className="sss-quick__in" placeholder="Quick add a project… (Enter)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Quick add a project" />
        </form>
        <ul className="sss-list">
          {projects.map((p) => (
            <li key={p} className={`sss-row ${highlight === p ? "is-new" : ""}`} onClick={() => onOpen?.(p)}>
              <Icon name="folder" size={15} />
              <span className="dk-grow">{p}</span>
              <span className="dk-faint dk-small">{p === highlight ? "Just now" : "Updated 3d ago"}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function SettingsPage({ onSave, saved }: { onSave: () => void; saved?: "idle" | "saving" | "saved" }) {
  return (
    <>
      <header className="dk-shell__header">
        <h3 className="sss-h">Settings</h3>
      </header>
      <div className="dk-shell__body sss-settings">
        <form
          className="dk-field"
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
        >
          <label className="dk-label" htmlFor="sss-wsname">
            Workspace name
          </label>
          <div className="dk-row">
            <input id="sss-wsname" className="dk-input" defaultValue="Halcyon Labs" />
            <button className="dk-btn" type="submit" disabled={saved === "saving"}>
              {saved === "saving" ? <Spinner size={12} /> : null} Save
            </button>
            {saved === "saved" && (
              <span className="sss-saved" role="status">
                <Icon name="check" size={14} /> Saved
              </span>
            )}
          </div>
          <span className="dk-hint">Shown in invites and emails.</span>
        </form>
      </div>
    </>
  );
}

function NewProjectDialog({
  onCancel,
  onCreate,
  busy,
  good,
}: {
  onCancel: () => void;
  onCreate: (name: string) => void;
  busy?: boolean;
  good?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(NEW_NAME);
  useModalFocus(true, ref, input);
  return (
    <div className="dk-backdrop">
      <div
        ref={ref}
        className="dk-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sss-dlg-t"
        onKeyDown={(e) => good && trapKeys(e, ref.current, () => !busy && onCancel())}
      >
        <h3 id="sss-dlg-t">New project</h3>
        <form
          className="dk-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && !busy) onCreate(name.trim());
          }}
        >
          <div className="dk-field">
            <label className="dk-label" htmlFor="sss-name">
              Name
            </label>
            <input ref={input} id="sss-name" className="dk-input" value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
          </div>
          <div className="dk-field">
            <span className="dk-label">Lead</span>
            <div className="sss-lead">
              <Avatar p={PEOPLE[3]} size={20} /> Priya Shah
            </div>
          </div>
          <div className="dk-row" style={{ justifyContent: "flex-end", marginTop: 6 }}>
            <button type="button" className="dk-btn" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="dk-btn dk-btn--primary sss-create" disabled={busy || !name.trim()}>
              {busy ? (
                <>
                  <Spinner size={12} /> Creating…
                </>
              ) : (
                "Create project"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const CONFETTI = Array.from({ length: 44 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 11) * 70,
  dur: 1400 + ((i * 53) % 900),
  hue: (i * 47) % 360,
  rot: (i * 61) % 360,
  w: 6 + (i % 3) * 2,
}));

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [view, setView] = useState<View>("projects");
  const [projects, setProjects] = useState(SEED);
  const [dialog, setDialog] = useState(false);
  const [party, setParty] = useState<null | "create" | "save">(null);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const add = (name: string) => setProjects((ps) => [...ps.filter((p) => p !== name), name].sort((a, b) => a.localeCompare(b)));

  return (
    <div className="sss">
      <Shell view={view} onView={setView}>
        {view === "settings" ? (
          <SettingsPage onSave={() => setParty("save")} />
        ) : (
          <ProjectList
            projects={projects}
            onNew={() => setDialog(true)}
            onQuick={(n) => {
              add(n);
              setParty("create");
            }}
          />
        )}
      </Shell>
      {dialog && (
        <NewProjectDialog
          onCancel={() => setDialog(false)}
          onCreate={(n) => {
            add(n);
            setDialog(false);
            setParty("create");
          }}
        />
      )}
      {party && (
        <div className="sss-party" role="dialog" aria-label="Success">
          {CONFETTI.map((c, i) => (
            <i
              key={i}
              style={{
                left: `${c.left}%`,
                width: c.w,
                background: `oklch(0.75 0.17 ${c.hue})`,
                animationDelay: `${c.delay}ms`,
                animationDuration: `${c.dur}ms`,
                rotate: `${c.rot}deg`,
              }}
            />
          ))}
          <div className="sss-party__card">
            <div className="sss-party__emoji">🎉</div>
            <h2>Success!!</h2>
            <button
              className="dk-btn dk-btn--primary dk-btn--lg"
              autoFocus
              onClick={() => {
                const was = party;
                setParty(null);
                setView((v) => (v === "project" ? "projects" : v));
                setNote(
                  was === "create"
                    ? `Back on the list. Where did it go? Scroll ${projects.length} alphabetical rows to find it.`
                    : "Full-screen confetti… for renaming the workspace.",
                );
                later(() => setNote(null), 4000);
              }}
            >
              OK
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
  const [view, setView] = useState<View>("projects");
  const [projects, setProjects] = useState(SEED);
  const [dialog, setDialog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const newBtn = useRef<HTMLButtonElement>(null);
  const later = useTimeouts();
  const toast = useToast(6000);
  const add = (name: string) => setProjects((ps) => [...ps.filter((p) => p !== name), name].sort((a, b) => a.localeCompare(b)));
  const open = (name: string) => {
    setCurrent(name);
    setView("project");
    toast.hide();
  };

  return (
    <div className="sss">
      <Shell
        view={view}
        onView={(v) => {
          setView(v);
          setSaved("idle");
        }}
      >
        {view === "settings" ? (
          <SettingsPage
            saved={saved}
            onSave={() => {
              setSaved("saving");
              later(() => setSaved("saved"), 500);
              later(() => setSaved((s) => (s === "saved" ? "idle" : s)), 3000);
            }}
          />
        ) : view === "project" && current ? (
          <>
            <header className="dk-shell__header">
              <button className="sss-crumb" onClick={() => setView("projects")}>
                Projects
              </button>
              <Icon name="chevron-right" size={14} />
              <h3 className="sss-h">{current}</h3>
              <span className="dk-badge dk-badge--success">New</span>
            </header>
            <div className="dk-shell__body">
              <div className="sss-empty">
                <span className="sss-empty__icon">
                  <Icon name="folder" size={22} />
                </span>
                <h3>{current} is ready</h3>
                <p className="dk-muted">Get it going:</p>
                <div className="sss-empty__acts">
                  <button className="dk-btn dk-btn--primary" autoFocus>
                    <Icon name="plus" size={14} /> Add your first issue
                  </button>
                  <button className="dk-btn">
                    <Icon name="users" size={14} /> Invite teammates
                  </button>
                  <button className="dk-btn">
                    <Icon name="upload" size={14} /> Import from CSV
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <ProjectList
            projects={projects}
            newBtn={newBtn}
            highlight={highlight}
            onOpen={open}
            onNew={() => setDialog(true)}
            onQuick={(n) => {
              add(n);
              setHighlight(n);
              later(() => setHighlight((h) => (h === n ? null : h)), 2500);
              toast.show(
                <>
                  <span>
                    Project <b>{n}</b> created
                  </span>
                  <button onClick={() => open(n)}>Open</button>
                </>,
              );
            }}
          />
        )}
      </Shell>
      {dialog && (
        <NewProjectDialog
          good
          busy={busy}
          onCancel={() => setDialog(false)}
          onCreate={(n) => {
            setBusy(true);
            later(() => {
              add(n);
              setBusy(false);
              setDialog(false);
              open(n);
            }, 900);
          }}
        />
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Create “Mobile v3” with New project, then rename the workspace in Settings and Save.",
  height: 480,
};
