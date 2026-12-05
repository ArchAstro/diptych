import "./data-detail-view.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PEOPLE, person, type Issue, type Priority } from "../kit/data";
import type { DemoModule } from "../registry";

const PRIORITIES: Priority[] = ["Urgent", "High", "Medium", "Low", "None"];
const PRI_CLASS: Record<Priority, string> = {
  Urgent: "dk-badge dk-badge--danger",
  High: "dk-badge dk-badge--warn",
  Medium: "dk-badge",
  Low: "dk-badge",
  None: "dk-badge",
};
const REPORTERS = ["sam", "leo", "ada", "priya", "tomas", "mina"];

function describe(i: Issue, idx: number) {
  const rep = person(REPORTERS[idx % REPORTERS.length]).name;
  return {
    reporter: rep,
    body: `${i.title}. Reproduced on Chrome 131 and Safari 18 in the Halcyon Labs workspace. Expected the flow to complete; instead it fails silently. ${
      idx % 2 ? "Started after Tuesday's deploy." : "Customer-reported via support, 3 tickets so far."
    }`,
  };
}

type Edits = Record<string, { priority: Priority; assignee: string }>;
const initialEdits = (): Edits => Object.fromEntries(ISSUES.map((i) => [i.key, { priority: i.priority, assignee: i.assignee }]));

function useTracker() {
  const [clicks, setClicks] = useState(0);
  const [keys, setKeys] = useState(0);
  const [triaged, setTriaged] = useState<Set<string>>(new Set());
  return {
    clicks,
    keys,
    triaged,
    onClick: () => setClicks((c) => c + 1),
    onKey: () => setKeys((k) => k + 1),
    mark: (k: string) => setTriaged((t) => new Set(t).add(k)),
  };
}

function Stats({ t, url }: { t: ReturnType<typeof useTracker>; url: string }) {
  return (
    <div className="ddv-ctl" aria-label="Demo stats">
      <span className="ddv-url" title="Current URL">
        <Icon name="lock" size={11} />
        <span className="dk-truncate">{url}</span>
      </span>
      <span className="dk-grow" />
      <span>
        Triaged <b>{t.triaged.size}</b>/{ISSUES.length}
      </span>
      <span>
        <b>{t.clicks}</b> clicks · <b>{t.keys}</b> keys
      </span>
    </div>
  );
}

function ListHeader() {
  return (
    <header className="ddv-head">
      <h3>Triage</h3>
      <span className="dk-badge">{ISSUES.length}</span>
      <span className="dk-grow" />
      <button className="dk-btn dk-btn--ghost">
        <Icon name="filter" size={14} /> Bugs
      </button>
    </header>
  );
}

/* ─────────────────────────── BAD ─────────────────────────── */

export function Bad() {
  const t = useTracker();
  const [edits, setEdits] = useState<Edits>(initialEdits);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ priority: Priority; assignee: string } | null>(null);

  const issue = ISSUES.find((i) => i.key === open);
  const idx = ISSUES.findIndex((i) => i.key === open);

  const openRow = (k: string) => {
    setOpen(k);
    setDraft({ ...edits[k] });
  };
  const close = () => {
    setOpen(null);
    setDraft(null);
  };
  const save = () => {
    if (!open || !draft) return;
    setEdits((e) => ({ ...e, [open]: draft }));
    if (draft.priority !== edits[open].priority || draft.assignee !== edits[open].assignee) t.mark(open);
    close();
  };

  return (
    <div className="ddv-root" onPointerDownCapture={(e) => !(e.target as HTMLElement).closest(".ddv-ctl") && t.onClick()} onKeyDownCapture={t.onKey}>
      <Stats t={t} url="relay.app/halcyon/triage" />
      <div className="ddv-app ddv-app--col">
        <ListHeader />
        <div className="ddv-list">
          <table className="dk-table ddv-table">
            <thead>
              <tr>
                <th style={{ width: 76 }}>ID</th>
                <th>Title</th>
                <th style={{ width: 84 }}>Priority</th>
                <th style={{ width: 110 }} className="ddv-col-asg">Assignee</th>
              </tr>
            </thead>
            <tbody>
              {ISSUES.map((i) => (
                <tr key={i.key} className="ddv-row" onClick={() => openRow(i.key)}>
                  <td className="dk-mono dk-faint">{i.key}</td>
                  <td className="dk-truncate ddv-title">{i.title}</td>
                  <td>
                    <span className={PRI_CLASS[edits[i.key].priority]}>{edits[i.key].priority}</span>
                  </td>
                  <td className="ddv-col-asg">{person(edits[i.key].assignee).name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {issue && draft && (
        <div className="dk-backdrop ddv-scrim" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="dk-dialog ddv-modal" role="dialog" aria-modal="true" aria-label={issue.title}>
            <div className="dk-row" style={{ alignItems: "flex-start" }}>
              <div className="dk-grow">
                <div className="dk-mono dk-faint dk-small">{issue.key}</div>
                <h3 style={{ fontSize: 16, marginTop: 2 }}>{issue.title}</h3>
              </div>
              <button className="dk-btn dk-btn--ghost dk-btn--icon" onClick={close} aria-label="Close">
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className="ddv-modal__grid">
              <label className="dk-field">
                <span className="dk-label">Priority</span>
                <select className="dk-input" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}>
                  {PRIORITIES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="dk-field">
                <span className="dk-label">Assignee</span>
                <select className="dk-input" value={draft.assignee} onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}>
                  {PEOPLE.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="dk-field">
              <span className="dk-label">Description</span>
              <p className="dk-muted" style={{ fontSize: 13 }}>
                {describe(issue, idx).body}
              </p>
            </div>
            <div className="dk-small dk-faint">Reported by {describe(issue, idx).reporter}</div>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={close}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--primary" onClick={save}>
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

export function Good() {
  const t = useTracker();
  const toast = useToast();
  const [edits, setEdits] = useState<Edits>(initialEdits);
  const [peek, setPeek] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const savedTimer = useRef<number | undefined>(undefined);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  const issue = ISSUES.find((i) => i.key === peek);
  const idx = ISSUES.findIndex((i) => i.key === peek);

  const focusRow = (i: number) => rowRefs.current[i]?.focus({ preventScroll: false });

  const openAt = (i: number) => {
    setCursor(i);
    setPeek(ISSUES[i].key);
    focusRow(i);
  };
  const move = (dir: 1 | -1) => {
    const n = Math.min(ISSUES.length - 1, Math.max(0, cursor + dir));
    setCursor(n);
    if (peek) setPeek(ISSUES[n].key);
    focusRow(n);
  };
  const close = () => {
    setPeek(null);
    focusRow(cursor);
  };

  const setField = (k: string, field: "priority" | "assignee", v: string) => {
    setEdits((e) => ({ ...e, [k]: { ...e[k], [field]: v } }));
    t.mark(k);
    setSaved(field);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 1400);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") {
      if (e.key === "Escape" && peek) {
        e.preventDefault();
        close();
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "j") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp" || e.key === "k") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter" && (e.target as HTMLElement).classList.contains("ddv-row")) {
      e.preventDefault();
      openAt(cursor);
    } else if (e.key === "Escape" && peek) {
      e.preventDefault();
      close();
    }
  };

  const url = `relay.app/halcyon/triage${peek ? `?peek=${peek}` : ""}`;

  return (
    <div
      className="ddv-root"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerDownCapture={(e) => !(e.target as HTMLElement).closest(".ddv-ctl") && t.onClick()}
      onKeyDownCapture={t.onKey}
    >
      <Stats t={t} url={url} />
      <div className={`ddv-app ${peek ? "has-peek" : ""}`}>
        <div className="ddv-main">
          <ListHeader />
          <div className="ddv-list">
            <table className="dk-table ddv-table" role="grid" aria-label="Bugs">
              <thead>
                <tr>
                  <th style={{ width: 76 }}>ID</th>
                  <th>Title</th>
                  <th style={{ width: 84 }} className="ddv-col-pri">Priority</th>
                  <th style={{ width: 110 }} className="ddv-col-asg">Assignee</th>
                </tr>
              </thead>
              <tbody>
                {ISSUES.map((i, n) => (
                  <tr
                    key={i.key}
                    ref={(el) => void (rowRefs.current[n] = el)}
                    tabIndex={cursor === n ? 0 : -1}
                    className={`ddv-row ddv-row--good ${peek === i.key ? "is-peek" : ""}`}
                    aria-selected={peek === i.key}
                    onClick={() => openAt(n)}
                    onFocus={() => setCursor(n)}
                  >
                    <td className="dk-mono dk-faint">{i.key}</td>
                    <td className="dk-truncate ddv-title">{i.title}</td>
                    <td className="ddv-col-pri">
                      <span className={PRI_CLASS[edits[i.key].priority]}>{edits[i.key].priority}</span>
                    </td>
                    <td className="ddv-col-asg">
                      <span className="dk-row" style={{ gap: 6 }}>
                        <Avatar id={edits[i.key].assignee} size={18} />
                        <span className="dk-truncate">{person(edits[i.key].assignee).name.split(" ")[0]}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!peek && (
              <div className="ddv-kbdhint">
                <kbd>↑</kbd>
                <kbd>↓</kbd> move · <kbd>Enter</kbd> open
              </div>
            )}
          </div>
        </div>
        {issue && (
          <aside className="ddv-peek" role="complementary" aria-label={`${issue.key} details`} key="peek">
            <header className="ddv-peek__head">
              <span className="dk-mono ddv-peek__key">{issue.key}</span>
              <span className="dk-faint dk-tiny">
                {idx + 1} / {ISSUES.length}
              </span>
              <span className="dk-grow" />
              <button className="dk-btn dk-btn--ghost dk-btn--icon" onClick={() => move(-1)} disabled={idx === 0} aria-label="Previous bug (k)" title="Previous · K">
                <Icon name="chevron-up" size={16} />
              </button>
              <button
                className="dk-btn dk-btn--ghost dk-btn--icon"
                onClick={() => move(1)}
                disabled={idx === ISSUES.length - 1}
                aria-label="Next bug (j)"
                title="Next · J"
              >
                <Icon name="chevron-down" size={16} />
              </button>
              <button
                className="dk-btn dk-btn--ghost dk-btn--icon"
                onClick={() => toast.show(`Opens relay.app/halcyon/bugs/${issue.key}`)}
                aria-label="Open full page"
                title="Open full page"
              >
                <Icon name="external" size={15} />
              </button>
              <button className="dk-btn dk-btn--ghost dk-btn--icon" onClick={close} aria-label="Close (Esc)" title="Close · Esc">
                <Icon name="x" size={15} />
              </button>
            </header>
            <div className="ddv-peek__body" key={issue.key}>
              <h3 className="ddv-peek__title">{issue.title}</h3>
              <div className="ddv-props">
                <label className="ddv-prop">
                  <span>Priority</span>
                  <select value={edits[issue.key].priority} onChange={(e) => setField(issue.key, "priority", e.target.value)}>
                    {PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  {saved === "priority" && <Icon name="check" size={13} className="ddv-saved" title="Saved" />}
                </label>
                <label className="ddv-prop">
                  <span>Assignee</span>
                  <select value={edits[issue.key].assignee} onChange={(e) => setField(issue.key, "assignee", e.target.value)}>
                    {PEOPLE.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {saved === "assignee" && <Icon name="check" size={13} className="ddv-saved" title="Saved" />}
                </label>
                <div className="ddv-prop ddv-prop--ro">
                  <span>Status</span>
                  <span className="dk-row" style={{ gap: 6 }}>
                    <StatusDot status={issue.status} /> {issue.status}
                  </span>
                </div>
              </div>
              <p className="ddv-desc">{describe(issue, idx).body}</p>
              <div className="dk-tiny dk-faint">Reported by {describe(issue, idx).reporter}</div>
            </div>
          </aside>
        )}
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Triage three bugs in a row (set priority + assignee) and watch the click counter. In Good, try J/K and Esc.",
  height: 480,
};
