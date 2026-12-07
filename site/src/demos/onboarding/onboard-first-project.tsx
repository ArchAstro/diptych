import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./onboard-first-project.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, ME, person, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

type Row = { key: string; title: string; status: Status; assignee: string; sample?: boolean };
type Tab = "issues" | "board" | "timeline" | "reports";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "issues", label: "Issues", icon: "list" },
  { id: "board", label: "Board", icon: "board" },
  { id: "timeline", label: "Timeline", icon: "calendar" },
  { id: "reports", label: "Reports", icon: "layers" },
];

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

function Crumb() {
  return (
    <div className="obfp-crumb">
      <span className="obfp-ws">H</span>
      <span className="dk-faint obfp-crumb__ws">Halcyon Labs</span>
      <Icon name="chevron-right" size={13} className="dk-faint obfp-crumb__sep" />
      <span className="obfp-pdot" />
      <b className="dk-truncate">Atlas launch</b>
    </div>
  );
}

function IssueTable({ rows, children }: { rows: Row[]; children?: ReactNode }) {
  return (
    <table className="dk-table obfp-table">
      <colgroup>
        <col className="obfp-c-key" />
        <col />
        <col className="obfp-c-status" />
        <col className="obfp-c-who" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">Key</th>
          <th scope="col">Title</th>
          <th scope="col">Status</th>
          <th scope="col">Assignee</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="obfp-row">
            <td className="dk-mono dk-faint">{r.key}</td>
            <td>
              <span className="obfp-title">
                <span className="dk-truncate">{r.title}</span>
                {r.sample && <span className="dk-badge dk-badge--warn obfp-sample">Sample</span>}
              </span>
            </td>
            <td>
              <span className="obfp-status">
                <StatusDot status={r.status} />
                <span className="dk-truncate">{r.status}</span>
              </span>
            </td>
            <td>
              <span className="obfp-who">
                <Avatar id={r.assignee} size={20} />
                <span className="dk-truncate obfp-who__name">{person(r.assignee).name.split(" ")[0]}</span>
              </span>
            </td>
          </tr>
        ))}
        {children}
      </tbody>
    </table>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [tab, setTab] = useState<Tab>("issues");
  const [rows, setRows] = useState<Row[]>([]);
  const [dialog, setDialog] = useState(false);
  const [title, setTitle] = useState("");
  const [seen, setSeen] = useState<Set<Tab>>(new Set(["issues"]));
  const [note, setNote] = useState<string | null>(null);
  const later = useLater();

  const go = (t: Tab) => {
    setTab(t);
    const s = new Set(seen).add(t);
    setSeen(s);
    if (s.size === 3 && !seen.has(t) && rows.length === 0) {
      setNote("Three tabs, three blank screens. None says what goes here or how to start.");
      later(() => setNote(null), 4200);
    }
  };
  const create = () => {
    if (!title.trim()) return;
    setRows((r) => [...r, { key: `REL-${143 + r.length}`, title: title.trim(), status: "Todo", assignee: ME.id }]);
    setTitle("");
    setDialog(false);
  };

  return (
    <div className="obfp">
      <header className="obfp-head">
        <Crumb />
        <span className="dk-grow" />
        <button className="obfp-ib" title="Filter">
          <Icon name="filter" size={15} />
        </button>
        <button className="obfp-ib" title="Sort">
          <Icon name="sort" size={15} />
        </button>
        <button className="obfp-ib" onClick={() => setDialog(true)}>
          <Icon name="plus" size={15} />
        </button>
      </header>
      <nav className="obfp-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`obfp-tab ${tab === t.id ? "is-on" : ""}`} onClick={() => go(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>
      <div className="obfp-body">
        {tab === "issues" ? (
          <>
            <IssueTable rows={rows} />
            {rows.length === 0 && (
              <div className="obfp-bad-empty">
                <svg width="96" height="64" viewBox="0 0 96 64" aria-hidden className="obfp-illus">
                  <rect x="10" y="8" width="76" height="48" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M22 22h36M22 32h48M22 42h28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p>No issues yet.</p>
              </div>
            )}
          </>
        ) : (
          <div className="obfp-bad-empty obfp-bad-empty--full">
            <p>Nothing to show</p>
          </div>
        )}
      </div>
      {dialog && (
        <div className="dk-backdrop" onClick={() => setDialog(false)}>
          <div className="dk-dialog" role="dialog" aria-label="Create issue" onClick={(e) => e.stopPropagation()}>
            <h3>Create issue</h3>
            <input
              className="dk-input"
              placeholder="Title"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && create()}
            />
            <div className="dk-row obfp-end">
              <button className="dk-btn" onClick={() => setDialog(false)}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--primary" onClick={create}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const SAMPLES: Row[] = ISSUES.slice(0, 6).map((i) => ({ key: i.key, title: i.title, status: i.status, assignee: i.assignee, sample: true }));
const IMPORT_FOUND: Record<string, { label: string; from: string; rows: Omit<Row, "key">[] }> = {
  jira: {
    label: "Jira",
    from: "Jira project HAL",
    rows: [
      { title: "Pricing page shows annual price twice", status: "Todo", assignee: "ada" },
      { title: "Export workspace members as CSV", status: "Backlog", assignee: "sam" },
      { title: "Two-factor recovery codes", status: "In progress", assignee: "mina" },
      { title: "Status page link in footer", status: "Done", assignee: "leo" },
    ],
  },
  linear: {
    label: "Linear",
    from: "Linear team Halcyon",
    rows: [
      { title: "Keyboard shortcut sheet", status: "Todo", assignee: "priya" },
      { title: "Slow search on large workspaces", status: "In progress", assignee: "tomas" },
      { title: "Archive closed cycles", status: "Backlog", assignee: "sam" },
    ],
  },
  csv: {
    label: "CSV",
    from: "atlas-backlog.csv",
    rows: [
      { title: "Launch checklist owner per region", status: "Todo", assignee: "ada" },
      { title: "Draft announcement email", status: "Backlog", assignee: "priya" },
      { title: "Translate hero copy (DE, FR)", status: "Todo", assignee: "leo" },
      { title: "Press kit screenshots", status: "Done", assignee: "tomas" },
      { title: "Support macros for launch week", status: "Backlog", assignee: "sam" },
    ],
  },
};
const STATUSES: Status[] = ["Todo", "In progress", "In review", "Done"];

function trap(e: KeyboardEvent, box: HTMLElement | null, close: () => void) {
  if (e.key === "Escape") {
    e.stopPropagation();
    close();
    return;
  }
  if (e.key !== "Tab" || !box) return;
  const els = Array.from(box.querySelectorAll<HTMLElement>("button:not([disabled]), input, [tabindex='0']"));
  if (!els.length) return;
  const first = els[0];
  const last = els[els.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function Good() {
  const [tab, setTab] = useState<Tab>("issues");
  const [rows, setRows] = useState<Row[]>([]);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const seq = useRef(143);
  const inputRef = useRef<HTMLInputElement>(null);
  const newBtn = useRef<HTMLButtonElement>(null);
  const importBtn = useRef<HTMLButtonElement>(null);
  const firstBtn = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const toast = useToast(2800);
  const later = useLater();

  const samples = rows.filter((r) => r.sample);
  const real = rows.filter((r) => !r.sample);
  const empty = rows.length === 0 && !composing;

  const focusHome = () => requestAnimationFrame(() => (newBtn.current ?? firstBtn.current)?.focus({ preventScroll: true }));
  const startCreate = () => {
    setTab("issues");
    setComposing(true);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };
  const cancelCreate = () => {
    setComposing(false);
    setDraft("");
    focusHome();
  };
  const commit = () => {
    const t = draft.trim();
    if (!t) return;
    const key = `REL-${seq.current++}`;
    setRows((r) => [...r.filter((x) => !x.sample), { key, title: t, status: "Todo", assignee: ME.id }, ...r.filter((x) => x.sample)]);
    setDraft("");
    toast.show(
      <>
        <Icon name="check" size={15} /> {key} created
      </>,
    );
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };
  const addSamples = () => {
    setRows((r) => [...r, ...SAMPLES]);
    setNote("Sample issues are badged and can be removed in one click.");
    later(() => setNote(null), 4000);
  };
  const removeSamples = () => {
    const n = samples.length;
    setRows((r) => r.filter((x) => !x.sample));
    toast.show(`${n} sample issues removed`);
    focusHome();
  };
  const openImport = () => {
    setImportOpen(true);
    setSource(null);
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>(".obfp-src")?.focus());
  };
  const closeImport = () => {
    setImportOpen(false);
    requestAnimationFrame(() => importBtn.current?.focus({ preventScroll: true }));
  };
  const doImport = () => {
    if (!source) return;
    const found = IMPORT_FOUND[source];
    const imported = found.rows.map((r) => ({ ...r, key: `REL-${seq.current++}` }));
    setRows((r) => [...r.filter((x) => !x.sample), ...imported, ...r.filter((x) => x.sample)]);
    setImportOpen(false);
    toast.show(
      <>
        <Icon name="check" size={15} /> {imported.length} issues imported from {found.label}
      </>,
    );
    focusHome();
  };
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + TABS.length) % TABS.length;
    setTab(TABS[n].id);
    tabRefs.current[n]?.focus();
  };

  const Starter = (
    <div className="obfp-empty">
      <div className="obfp-empty__icon" aria-hidden>
        <Icon name="list" size={20} />
      </div>
      <h3 className="obfp-empty__h">Issues you track will appear here</h3>
      <p className="dk-muted obfp-empty__p">Each issue is one piece of work with an owner and a status.</p>
      <button ref={firstBtn} className="dk-btn dk-btn--primary dk-btn--lg" onClick={startCreate}>
        <Icon name="plus" size={15} /> Create your first issue
      </button>
      <div className="obfp-alt">
        <button ref={importBtn} className="obfp-alt__btn" onClick={openImport}>
          <Icon name="download" size={14} /> Import from Jira, Linear or CSV
        </button>
        <button className="obfp-alt__btn" onClick={addSamples}>
          <Icon name="sparkle" size={14} /> Explore with sample issues
        </button>
      </div>
    </div>
  );

  const tabEmpty = (what: string) => (
    <div className="obfp-empty obfp-empty--tab">
      <h3 className="obfp-empty__h">{what}</h3>
      <button className="dk-btn" onClick={startCreate}>
        <Icon name="plus" size={14} /> {rows.length ? "New issue" : "Create your first issue"}
      </button>
    </div>
  );

  return (
    <div className="obfp obfp--good">
      <header className="obfp-head">
        <Crumb />
        <span className="dk-grow" />
        {!empty && (
          <button ref={newBtn} className="dk-btn" onClick={startCreate}>
            <Icon name="plus" size={14} /> New issue
          </button>
        )}
      </header>
      <div className="obfp-tabs" role="tablist" aria-label="Project views">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`obfp-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="obfp-panel"
            tabIndex={tab === t.id ? 0 : -1}
            className={`obfp-tab ${tab === t.id ? "is-on" : ""}`}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>
      <div className="obfp-body" role="tabpanel" id="obfp-panel" aria-labelledby={`obfp-tab-${tab}`}>
        {tab === "issues" &&
          (empty ? (
            Starter
          ) : (
            <>
              {samples.length > 0 && (
                <div className="obfp-samplebar" role="status">
                  <Icon name="info" size={14} />
                  <span className="dk-grow">These are sample issues. They stay out of reports.</span>
                  <button className="obfp-samplebar__btn" onClick={removeSamples}>
                    Remove all
                  </button>
                </div>
              )}
              <IssueTable rows={rows}>
                {composing && (
                  <tr className="obfp-new">
                    <td className="dk-mono dk-faint">REL-{seq.current}</td>
                    <td colSpan={3}>
                      <div className="obfp-new__wrap">
                        <input
                          ref={inputRef}
                          autoFocus
                          className="obfp-new__input"
                          aria-label="New issue title"
                          placeholder="Issue title, then Enter"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commit();
                            if (e.key === "Escape") {
                              e.stopPropagation();
                              cancelCreate();
                            }
                          }}
                        />
                        <span className="obfp-kbd" aria-hidden>
                          Esc
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </IssueTable>
              {real.length === 0 && samples.length > 0 && !composing && (
                <p className="dk-faint dk-small obfp-after">Your own issues appear above the samples.</p>
              )}
            </>
          ))}
        {tab === "board" &&
          (rows.length === 0 ? (
            tabEmpty("The board groups issues by status once you have some")
          ) : (
            <div className="obfp-board">
              {STATUSES.map((s) => {
                const col = rows.filter((r) => r.status === s);
                return (
                  <section key={s} className="obfp-col" aria-label={s}>
                    <h4 className="obfp-col__h">
                      <StatusDot status={s} /> {s} <span className="dk-faint obfp-tnum">{col.length}</span>
                    </h4>
                    {col.map((r) => (
                      <div key={r.key} className="obfp-card">
                        <span className="obfp-card__t">{r.title}</span>
                        <span className="obfp-card__m">
                          <span className="dk-mono dk-faint">{r.key}</span>
                          {r.sample && <span className="dk-badge dk-badge--warn obfp-sample">Sample</span>}
                        </span>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
          ))}
        {tab === "timeline" && tabEmpty("Issues with a due date are placed on the timeline")}
        {tab === "reports" && tabEmpty("Reports fill in after a week of real activity")}
      </div>

      {importOpen && (
        <div className="dk-backdrop" onClick={closeImport}>
          <div
            ref={dialogRef}
            className="dk-dialog obfp-imp"
            role="dialog"
            aria-modal="true"
            aria-labelledby="obfp-imp-h"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => trap(e, dialogRef.current, closeImport)}
          >
            <div className="dk-row">
              <h3 id="obfp-imp-h" className="dk-grow">
                Import issues
              </h3>
              <button className="obfp-ib" aria-label="Close" onClick={closeImport}>
                <Icon name="x" size={15} />
              </button>
            </div>
            <div className="obfp-srcs" role="radiogroup" aria-label="Import from">
              {Object.entries(IMPORT_FOUND).map(([id, s]) => (
                <button key={id} role="radio" aria-checked={source === id} className={`obfp-src ${source === id ? "is-sel" : ""}`} onClick={() => setSource(id)}>
                  <b>{s.label}</b>
                  <span className="dk-faint dk-tiny">{id === "csv" ? "Upload a file" : "Sign in to connect"}</span>
                </button>
              ))}
            </div>
            <div className="obfp-preview" aria-live="polite">
              {source ? (
                <>
                  <p className="dk-small">
                    Found <b className="obfp-tnum">{IMPORT_FOUND[source].rows.length}</b> issues in {IMPORT_FOUND[source].from}. Status and assignee are matched by name and email.
                  </p>
                  <ul className="obfp-preview__list">
                    {IMPORT_FOUND[source].rows.map((r) => (
                      <li key={r.title}>
                        <StatusDot status={r.status} />
                        <span className="dk-truncate">{r.title}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="dk-small dk-faint">Choose where your issues are now. You will see a preview before anything is added.</p>
              )}
            </div>
            <div className="dk-row obfp-end">
              <button className="dk-btn" onClick={closeImport}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--primary" disabled={!source} onClick={doImport}>
                {source ? `Import ${IMPORT_FOUND[source].rows.length} issues` : "Import"}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to add work to the empty project; in Good, also explore sample issues and then remove them.",
  height: 480,
};
