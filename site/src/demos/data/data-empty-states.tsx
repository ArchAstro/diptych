import "./data-empty-states.css";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, AppShell, Note, useToast } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";

type Scenario = "first" | "filtered" | "archived";
type Role = "admin" | "viewer";
type PStatus = "On track" | "At risk" | "Paused";

interface Proj {
  id: string;
  name: string;
  lead: string;
  status: PStatus;
  issues: number;
  hue: number;
  labels: string[];
  sample?: boolean;
  archived?: boolean;
}

const ACTIVE: Proj[] = [
  { id: "atlas", name: "Atlas launch", lead: "ada", status: "On track", issues: 24, hue: 263, labels: ["Q1", "Marketing"] },
  { id: "billing", name: "Billing v2", lead: "tomas", status: "At risk", issues: 31, hue: 155, labels: ["Q1", "Revenue"] },
  { id: "mobile", name: "Mobile onboarding", lead: "priya", status: "On track", issues: 18, hue: 27, labels: ["Growth"] },
  { id: "infra", name: "Infra hardening", lead: "mina", status: "Paused", issues: 12, hue: 70, labels: ["Platform"] },
  { id: "press", name: "Press & brand refresh", lead: "leo", status: "On track", issues: 7, hue: 330, labels: ["Marketing"] },
  { id: "audit", name: "Audit & compliance", lead: "sam", status: "Paused", issues: 9, hue: 200, labels: ["Q1", "Platform"] },
];

const SAMPLE: Proj[] = [
  { id: "s1", name: "Website redesign", lead: "ada", status: "On track", issues: 14, hue: 240, labels: [], sample: true },
  { id: "s2", name: "Customer interviews", lead: "priya", status: "At risk", issues: 6, hue: 100, labels: [], sample: true },
  { id: "s3", name: "Q1 planning", lead: "tomas", status: "On track", issues: 9, hue: 10, labels: [], sample: true },
];

const ARCHIVED: Proj[] = [
  "Q3 pricing test", "Holiday campaign", "Legacy importer", "Beta feedback", "Partner portal", "Docs migration",
  "Analytics v1", "Onboarding emails", "Status page", "Brand refresh 2025", "iOS widgets", "Search revamp",
].map((name, i) => ({
  id: `ar${i}`,
  name,
  lead: ["ada", "tomas", "priya", "sam", "leo", "mina"][i % 6],
  status: "Paused" as PStatus,
  issues: 4 + ((i * 7) % 19),
  hue: (i * 47) % 360,
  labels: [],
  archived: true,
}));

interface Filter {
  key: "status" | "lead" | "label";
  label: string;
  value: string;
  display: string;
}
const FILTERS0: Filter[] = [
  { key: "status", label: "Status is", value: "Paused", display: "Paused" },
  { key: "lead", label: "Lead is", value: "leo", display: "Leo Brandt" },
  { key: "label", label: "Label is", value: "Q1", display: "Q1" },
];
const matches = (p: Proj, f: Filter) =>
  f.key === "status" ? p.status === f.value : f.key === "lead" ? p.lead === f.value : p.labels.includes(f.value);

const STATUS_BADGE: Record<PStatus, string> = {
  "On track": "dk-badge dk-badge--success",
  "At risk": "dk-badge dk-badge--warn",
  Paused: "dk-badge",
};

function Controls({
  scenario,
  setScenario,
  role,
  setRole,
}: {
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
  role: Role;
  setRole: (r: Role) => void;
}) {
  const S: [Scenario, string][] = [
    ["first", "New workspace"],
    ["filtered", "Filtered to zero"],
    ["archived", "All archived"],
  ];
  return (
    <div className="des-ctl" aria-label="Demo controls">
      <span className="des-ctl__label">Simulate</span>
      <div className="des-seg" role="group" aria-label="Why the list is empty">
        {S.map(([id, label]) => (
          <button key={id} aria-pressed={scenario === id} onClick={() => setScenario(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="des-seg" role="group" aria-label="Your role">
        {(["admin", "viewer"] as Role[]).map((r) => (
          <button key={r} aria-pressed={role === r} onClick={() => setRole(r)}>
            {r === "admin" ? "Admin" : "Viewer"}
          </button>
        ))}
      </div>
    </div>
  );
}

function Cols() {
  return (
    <colgroup>
      <col />
      <col style={{ width: 120 }} />
      <col style={{ width: 96 }} />
      <col style={{ width: 64 }} />
    </colgroup>
  );
}

function Row({ p }: { p: Proj }) {
  const lead = person(p.lead);
  return (
    <tr>
      <td>
        <span className="dk-row" style={{ gap: 8 }}>
          <span className="des-swatch" style={{ background: `oklch(0.7 0.13 ${p.hue})` }} />
          <span className="dk-truncate" style={{ fontWeight: 500 }}>{p.name}</span>
          {p.sample && <span className="dk-badge dk-badge--accent">Sample</span>}
          {p.archived && <span className="dk-badge">Archived</span>}
        </span>
      </td>
      <td>
        <span className="dk-row" style={{ gap: 6 }}>
          <Avatar p={lead} size={20} />
          <span className="dk-truncate">{lead.name.split(" ")[0]}</span>
        </span>
      </td>
      <td>
        <span className={STATUS_BADGE[p.status]}>{p.status}</span>
      </td>
      <td className="dk-num">{p.issues}</td>
    </tr>
  );
}

function SkeletonRows() {
  const w = [62, 48, 70, 54, 66];
  return (
    <tbody aria-hidden>
      {w.map((n, i) => (
        <tr key={i} className="des-skel-row">
          <td>
            <span className="dk-row" style={{ gap: 8 }}>
              <span className="des-skel" style={{ width: 10, height: 10, borderRadius: 3 }} />
              <span className="des-skel" style={{ width: `${n}%` }} />
            </span>
          </td>
          <td>
            <span className="dk-row" style={{ gap: 6 }}>
              <span className="des-skel" style={{ width: 20, height: 20, borderRadius: 10 }} />
              <span className="des-skel" style={{ width: 44 }} />
            </span>
          </td>
          <td>
            <span className="des-skel" style={{ width: 58, height: 18, borderRadius: 9 }} />
          </td>
          <td className="dk-num">
            <span className="des-skel" style={{ width: 18, marginLeft: "auto" }} />
          </td>
        </tr>
      ))}
    </tbody>
  );
}

function SadFace() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
      <circle cx="28" cy="28" r="25" fill="#eceef1" />
      <circle cx="20" cy="23" r="2.6" fill="#b5bac3" />
      <circle cx="36" cy="23" r="2.6" fill="#b5bac3" />
      <path d="M18 39c5-6 15-6 20 0" stroke="#b5bac3" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Page({ good, scenario, role }: { good: boolean; scenario: Scenario; role: Role }) {
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filter[]>(scenario === "filtered" ? FILTERS0 : []);
  const [view, setView] = useState<"active" | "archived">("active");
  const [created, setCreated] = useState<Proj[]>([]);
  const [sample, setSample] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [note, setNote] = useState(false);
  const toast = useToast();
  const timer = useRef<number | undefined>(undefined);
  const noteTimer = useRef<number | undefined>(undefined);
  const flashed = useRef(false);

  const refetch = (ms = 650, after?: () => void) => {
    setLoading(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      after?.();
    }, ms);
  };
  useEffect(() => {
    refetch();
    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(noteTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const base = scenario === "filtered" ? ACTIVE.filter((p) => filters.every((f) => matches(p, f))) : [];
  const rows = view === "archived" ? ARCHIVED : [...created, ...(sample ? SAMPLE : []), ...base];
  const isAdmin = role === "admin";

  const createProject = () => {
    const n = created.length + 1;
    setCreated((c) => [
      { id: `new${n}`, name: n === 1 ? "Untitled project" : `Untitled project ${n}`, lead: "mina", status: "On track", issues: 0, hue: 263, labels: [] },
      ...c,
    ]);
    toast.show("Project created");
  };

  const clearFilters = () => {
    setFilters([]);
    setFilterOpen(false);
    refetch(good ? 500 : 600, () => {
      if (!good && !flashed.current) {
        flashed.current = true;
        setNote(true);
        noteTimer.current = window.setTimeout(() => setNote(false), 3200);
      }
    });
  };

  const removeFilter = (k: Filter["key"]) => {
    setFilters((fs) => fs.filter((f) => f.key !== k));
    refetch(450);
  };

  const header = (
    <>
      <h3 style={{ fontSize: 14 }}>Projects</h3>
      {good && view === "archived" && <span className="dk-badge">Archived</span>}
      <span className="dk-grow" />
      {good ? (
        <span className="dk-row" style={{ gap: 6 }}>
          <button className="dk-btn" aria-label={filters.length ? `Filter, ${filters.length} active` : "Filter"}>
            <Icon name="filter" size={15} />
           <span>Filter</span>
            {filters.length > 0 && <span className="des-count">{filters.length}</span>}
          </button>
          {isAdmin && (
            <button className="dk-btn dk-btn--primary" onClick={createProject}>
              <Icon name="plus" size={15} />
              New project
            </button>
          )}
        </span>
      ) : (
        <span className="dk-row" style={{ gap: 6, position: "relative" }}>
          <button className="dk-btn" onClick={() => setFilterOpen((o) => !o)} aria-expanded={filterOpen}>
            <Icon name="filter" size={15} />
           <span>Filter</span>
          </button>
          {filterOpen && (
            <div className="dk-menu" style={{ top: 36, right: isAdmin ? 110 : 0, transformOrigin: "top right" }} role="menu">
              {(scenario === "filtered" ? filters : []).map((f) => (
                <div key={f.key} className="dk-menu__item dk-small">
                  <Icon name="check" size={14} />
                  {f.label} {f.display}
                </div>
              ))}
              {scenario === "filtered" && filters.length > 0 ? (
                <>
                  <div className="dk-menu__sep" />
                  <button className="dk-menu__item" role="menuitem" onClick={clearFilters}>
                    Reset
                  </button>
                </>
              ) : (
                <div className="dk-menu__item dk-faint">No filters</div>
              )}
            </div>
          )}
          {isAdmin && (
            <button className="dk-btn dk-btn--primary" onClick={createProject}>
              <Icon name="plus" size={15} />
              New project
            </button>
          )}
        </span>
      )}
    </>
  );

  const goodEmpty = () => {
    if (view === "active" && scenario === "filtered") {
      return (
        <div className="des-empty" role="status">
          <span className="des-empty__icon">
            <Icon name="filter" size={20} />
          </span>
          <h4>
            No projects match {filters.length} filter{filters.length === 1 ? "" : "s"}
          </h4>
          <p>Remove a filter above, or clear them all to see every project.</p>
          <div className="dk-row" style={{ justifyContent: "center" }}>
            <button className="dk-btn" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        </div>
      );
    }
    if (scenario === "archived") {
      return (
        <div className="des-empty" role="status">
          <span className="des-empty__icon des-empty__icon--ok">
            <Icon name="check" size={20} />
          </span>
          <h4>All caught up</h4>
          <p>Every project has been archived. Their issues and history are kept.</p>
          <div className="dk-row" style={{ justifyContent: "center" }}>
            <button
              className="dk-btn"
              onClick={() => {
                setView("archived");
                refetch(500);
              }}
            >
              <Icon name="archive" size={15} />
              View archived (12)
            </button>
            {isAdmin && (
              <button className="dk-btn dk-btn--ghost" onClick={createProject}>
                New project
              </button>
            )}
          </div>
        </div>
      );
    }
    if (!isAdmin) {
      return (
        <div className="des-empty" role="status">
          <span className="des-empty__icon">
            <Icon name="users" size={20} />
          </span>
          <h4>No projects shared with you yet</h4>
          <p>Projects appear here when an admin adds you to one. Viewers can't create projects.</p>
          <div className="dk-row" style={{ justifyContent: "center" }}>
            <button className="dk-btn" onClick={() => toast.show("Request sent to Ada Okafor (Owner)")}>
              Ask an admin
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="des-empty" role="status">
        <span className="des-empty__icon des-empty__icon--accent">
          <Icon name="folder" size={20} />
        </span>
        <h4>Start by creating a project</h4>
        <p>Projects group related issues, with a lead, status and target date your team can follow.</p>
        <div className="dk-row" style={{ justifyContent: "center", flexWrap: "wrap" }}>
          <button className="dk-btn dk-btn--primary" onClick={createProject}>
            <Icon name="plus" size={15} />
            New project
          </button>
          <button className="dk-btn" onClick={() => toast.show("Choose a .csv file to import projects")}>
            <Icon name="upload" size={15} />
            Import from CSV
          </button>
        </div>
        <button
          className="des-link"
          onClick={() => {
            setSample(true);
            refetch(450);
          }}
        >
          Or try it with sample data
        </button>
      </div>
    );
  };

  return (
    <div className="des-app">
      <AppShell header={header}>
        {good && view === "active" && filters.length > 0 && (
          <div className="des-chips" aria-label="Active filters">
            {filters.map((f) => (
              <span key={f.key} className="des-chip">
                <span className="dk-faint">{f.label}</span> {f.display}
                <button aria-label={`Remove filter ${f.label} ${f.display}`} onClick={() => removeFilter(f.key)}>
                  <Icon name="x" size={12} stroke={2} />
                </button>
              </span>
            ))}
            <button className="des-link des-link--sm" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
        {good && view === "archived" && (
          <div className="des-chips">
            <button className="des-link des-link--sm" onClick={() => setView("active")}>
              <Icon name="arrow-left" size={13} /> Back to active projects
            </button>
          </div>
        )}
        {good && sample && view === "active" && (
          <div className="des-banner">
            <Icon name="sparkle" size={14} />
            <span className="dk-grow">You're looking at sample data.</span>
            <button className="des-link des-link--sm" onClick={() => setSample(false)}>
              Remove sample data
            </button>
          </div>
        )}
        <table className="dk-table des-table" aria-busy={loading}>
          <Cols />
          <thead>
            <tr>
              <th>Name</th>
              <th>Lead</th>
              <th>Status</th>
              <th className="dk-num">Issues</th>
            </tr>
          </thead>
          {good && loading ? (
            <SkeletonRows />
          ) : (
            !loading && (
              <tbody>
                {rows.map((p) => (
                  <Row key={p.id} p={p} />
                ))}
              </tbody>
            )
          )}
        </table>
        {good && loading && <span className="des-sr" role="status">Loading projects</span>}
        {!good && (loading || rows.length === 0) && (
          <div className="des-nodata">
            <SadFace />
            <span>No data found</span>
          </div>
        )}
        {good && !loading && rows.length === 0 && goodEmpty()}
      </AppShell>
      {note && <Note tone="bad">That "No data found" was really "still loading". Projects existed all along.</Note>}
      {toast.node}
    </div>
  );
}

function Demo({ good }: { good: boolean }) {
  const [scenario, setScenario] = useState<Scenario>("first");
  const [role, setRole] = useState<Role>("admin");
  return (
    <div className="des-root">
      <Controls scenario={scenario} setScenario={setScenario} role={role} setRole={setRole} />
      <Page key={`${scenario}-${role}`} good={good} scenario={scenario} role={role} />
    </div>
  );
}

export function Bad() {
  return <Demo good={false} />;
}
export function Good() {
  return <Demo good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Switch between the three empty causes and roles, then try to get back to data from each one.",
  height: 460,
  frame: "browser",
};
