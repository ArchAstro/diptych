import { useMemo, useState } from "react";
import "./collab-activity-audit.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";

const first = (id: string) => person(id).name.split(" ")[0];

/* ── BAD: 412-row firehose, also the "audit log" ───────────── */

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface RawRow {
  ts: string;
  text: string;
}
const NEEDLE_AT = 287;
const RAW: RawRow[] = (() => {
  const r = mulberry(7);
  const actors = ["sam", "sam", "sam", "tomas", "priya", "ada", "leo"];
  const verbs = ["updated description", "updated description", "updated description", "updated title", "updated issue", "updated estimate", "updated labels", "commented", "updated status"];
  const rows: RawRow[] = [];
  let t = Date.parse("2026-12-05T16:12:03.221Z");
  for (let i = 0; i < 412; i++) {
    t -= Math.floor(15000 + r() * 260000);
    const iso = new Date(t).toISOString();
    if (i === NEEDLE_AT) {
      rows.push({ ts: iso, text: "Ada Okafor updated workspace" });
      continue;
    }
    const a = actors[Math.floor(r() * actors.length)];
    rows.push({ ts: iso, text: `${person(a).name} ${verbs[Math.floor(r() * verbs.length)]}` });
  }
  return rows;
})();

export function Bad() {
  const [view, setView] = useState<"activity" | "audit">("activity");
  const [scrolled, setScrolled] = useState(0);
  return (
    <div className="caa-root">
      <header className="caa-top">
        <span className="caa-proj" />
        <b>Atlas launch</b>
        <nav className="caa-bad-tabs">
          <button>Overview</button>
          <button>Issues</button>
          <button className={view === "activity" ? "is-on" : ""} onClick={() => setView("activity")}>
            Activity
          </button>
          <button className={view === "audit" ? "is-on" : ""} onClick={() => setView("audit")}>
            Admin › Audit log
          </button>
        </nav>
      </header>
      <div className="caa-bad-meta">
        {view === "activity" ? "Activity" : "Audit log"} ({RAW.length})
      </div>
      <div className="caa-bad-list" onScroll={(e) => setScrolled(Math.floor(e.currentTarget.scrollTop / 24))}>
        {RAW.map((row, i) => (
          <div key={i} className="caa-bad-row">
            <span className="caa-bad-ts">{row.ts}</span>
            <span>{row.text}</span>
          </div>
        ))}
      </div>
      {scrolled > 25 && (
        <Note tone="bad">
          Row {scrolled} of {RAW.length}. Mostly autosaves, no diffs, UTC timestamps. Who changed billing? “updated workspace” is all you’d get, at row{" "}
          {NEEDLE_AT + 1}.
        </Note>
      )}
    </div>
  );
}

/* ── GOOD: grouped human feed + separate audit log ─────────── */

type ChangeType = "status" | "assignment" | "field" | "comment";
interface Change {
  issue: string;
  type: ChangeType;
  field?: string;
  from?: string;
  to?: string;
  body?: string;
}
interface Group {
  id: string;
  actor: string;
  when: string;
  recent: boolean; // since my last visit
  changes: Change[];
}

const FEED: Group[] = [
  {
    id: "g1",
    actor: "sam",
    when: "2h ago",
    recent: true,
    changes: [
      { issue: "REL-136", type: "status", field: "Status", from: "In progress", to: "Done" },
      { issue: "REL-136", type: "field", field: "Estimate", from: "5", to: "8" },
      { issue: "REL-136", type: "field", field: "Labels", from: "feature", to: "feature, billing" },
      { issue: "REL-136", type: "field", field: "Title", from: "Proration preview", to: "Proration preview for mid-cycle plan changes" },
      { issue: "REL-125", type: "assignment", field: "Assignee", from: "Tomás", to: "Sam" },
      { issue: "REL-125", type: "status", field: "Status", from: "Backlog", to: "Todo" },
      { issue: "REL-125", type: "field", field: "Priority", from: "None", to: "Medium" },
      { issue: "REL-125", type: "field", field: "Due", from: "—", to: "Dec 12" },
      { issue: "REL-121", type: "field", field: "Description", from: "3 lines", to: "11 lines" },
      { issue: "REL-121", type: "field", field: "Estimate", from: "3", to: "2" },
      { issue: "REL-121", type: "status", field: "Status", from: "Todo", to: "In progress" },
      { issue: "REL-121", type: "field", field: "Project", from: "Infra hardening", to: "Atlas launch" },
    ],
  },
  { id: "g2", actor: "priya", when: "3h ago", recent: true, changes: [{ issue: "REL-139", type: "comment", body: "Invite step fixed on iOS; Android next. @Mina can you sanity-check copy?" }] },
  {
    id: "g3",
    actor: "tomas",
    when: "Yesterday",
    recent: true,
    changes: [
      { issue: "REL-142", type: "status", field: "Status", from: "In progress", to: "In review" },
      { issue: "REL-133", type: "status", field: "Status", from: "In progress", to: "In review" },
      { issue: "REL-128", type: "status", field: "Status", from: "In progress", to: "In review" },
    ],
  },
  {
    id: "g4",
    actor: "ada",
    when: "Yesterday",
    recent: true,
    changes: [
      { issue: "REL-137", type: "assignment", field: "Assignee", from: "Ada", to: "Leo" },
      { issue: "REL-128", type: "assignment", field: "Assignee", from: "Ada", to: "Leo" },
    ],
  },
  { id: "g5", actor: "leo", when: "Dec 3", recent: true, changes: [{ issue: "REL-137", type: "comment", body: "Hero copy v3 is in Figma. Two options for the subhead." }] },
  {
    id: "g6",
    actor: "priya",
    when: "Nov 27",
    recent: false,
    changes: [
      { issue: "REL-130", type: "status", field: "Status", from: "In review", to: "Done" },
      { issue: "REL-130", type: "field", field: "Labels", from: "—", to: "mobile" },
    ],
  },
];

function summary(changes: Change[]) {
  const issues = [...new Set(changes.map((c) => c.issue))];
  const k = issues.length;
  const iss = k === 1 ? issues[0] : `${k} issues`;
  if (changes.every((c) => c.type === "comment")) return <>commented on {iss}</>;
  if (changes.every((c) => c.type === "status") && new Set(changes.map((c) => c.to)).size === 1)
    return (
      <>
        moved {iss} to <StatusDot status={changes[0].to!} /> {changes[0].to}
      </>
    );
  if (changes.every((c) => c.type === "assignment")) return <>reassigned {iss} to {changes[0].to}</>;
  return (
    <>
      edited {changes.length} field{changes.length === 1 ? "" : "s"} on {iss}
    </>
  );
}

type AuditEvent = { t: string; actor: string; action: string; target: string; ip: string; before: object; after: object };
const AUDIT: AuditEvent[] = [
  { t: "2026-12-05T14:02:11Z", actor: "sam", action: "issue.update", target: "REL-136", ip: "73.162.4.20", before: { status: "In progress" }, after: { status: "Done" } },
  { t: "2026-12-05T09:48:40Z", actor: "mina", action: "member.role.update", target: "Priya Shah", ip: "24.18.201.7", before: { role: "Member" }, after: { role: "Admin" } },
  { t: "2026-12-04T18:21:05Z", actor: "ada", action: "billing.plan.update", target: "Workspace Halcyon Labs", ip: "98.42.117.3", before: { plan: "Team", seats: 25 }, after: { plan: "Business", seats: 40 } },
  { t: "2026-12-04T18:19:52Z", actor: "ada", action: "billing.card.update", target: "Visa ••4242", ip: "98.42.117.3", before: { last4: "1881" }, after: { last4: "4242" } },
  { t: "2026-12-04T11:03:27Z", actor: "tomas", action: "api_token.create", target: "token ci-deploy", ip: "52.14.90.211", before: {}, after: { scopes: ["issues:read"], expires: "2027-03-04" } },
  { t: "2026-12-03T16:44:00Z", actor: "mina", action: "member.invite", target: "leo@studio.test", ip: "24.18.201.7", before: {}, after: { role: "Guest" } },
  { t: "2026-12-01T08:15:31Z", actor: "ada", action: "sso.enforce.update", target: "Workspace Halcyon Labs", ip: "98.42.117.3", before: { enforced: false }, after: { enforced: true } },
  { t: "2026-11-24T13:30:12Z", actor: "sam", action: "export.csv", target: "Issues (all)", ip: "73.162.4.20", before: {}, after: { rows: 1204 } },
  { t: "2026-11-12T10:02:44Z", actor: "ada", action: "billing.plan.update", target: "Workspace Halcyon Labs", ip: "98.42.117.3", before: { plan: "Free" }, after: { plan: "Team", seats: 25 } },
];
const NOW = Date.parse("2026-12-05T16:30:00Z");
const fmtLocal = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export function Good() {
  const [tab, setTab] = useState<"activity" | "audit">("activity");
  return (
    <div className="caa-root">
      <header className="caa-top">
        <span className="caa-proj" />
        <b>Atlas launch</b>
        <span className="dk-grow" />
        <div className="caa-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "activity"} onClick={() => setTab("activity")}>
            Activity
          </button>
          <button role="tab" aria-selected={tab === "audit"} onClick={() => setTab("audit")}>
            <Icon name="shield" size={13} /> Audit log <span className="dk-badge">Admin</span>
          </button>
        </div>
      </header>
      {tab === "activity" ? <Feed /> : <Audit />}
    </div>
  );
}

const TYPES: { id: ChangeType | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "comment", label: "Comments" },
  { id: "status", label: "Status" },
  { id: "assignment", label: "Assignments" },
];

function Feed() {
  const [who, setWho] = useState("all");
  const [type, setType] = useState<ChangeType | "all">("all");
  const [since, setSince] = useState(true);
  const [open, setOpen] = useState<Set<string>>(new Set());

  const groups = FEED.filter((g) => (!since || g.recent) && (who === "all" || g.actor === who))
    .map((g) => ({ g, changes: g.changes.filter((c) => type === "all" || c.type === type) }))
    .filter((x) => x.changes.length);
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="caa-body">
      <div className="caa-filters">
        <select className="caa-select" value={who} onChange={(e) => setWho(e.target.value)} aria-label="People">
          <option value="all">Everyone</option>
          {["sam", "tomas", "priya", "ada", "leo"].map((id) => (
            <option key={id} value={id}>
              {person(id).name}
            </option>
          ))}
        </select>
        <div className="caa-seg" role="radiogroup" aria-label="Type">
          {TYPES.map((t) => (
            <button key={t.id} role="radio" aria-checked={type === t.id} onClick={() => setType(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="caa-since">
          <input type="checkbox" checked={since} onChange={(e) => setSince(e.target.checked)} />
          Since my last visit
        </label>
      </div>
      {since && <div className="caa-sep">Since you were last here · Nov 28</div>}
      <div className="caa-feed">
        {groups.length === 0 && <div className="caa-empty">No matching activity. Try another filter.</div>}
        {groups.map(({ g, changes }) => {
          const isOpen = open.has(g.id);
          const isComment = changes.every((c) => c.type === "comment");
          const byIssue = [...new Set(changes.map((c) => c.issue))];
          return (
            <div key={g.id} className="caa-group">
              <button className="caa-group__head" aria-expanded={isComment ? undefined : isOpen} onClick={() => !isComment && toggle(g.id)} disabled={isComment}>
                <Avatar id={g.actor} size={22} />
                <span className="dk-grow caa-group__sum">
                  <b>{first(g.actor)}</b> {summary(changes)}
                  <span className="dk-faint"> · {g.when}</span>
                </span>
                {!isComment && <Icon name="chevron-right" size={14} className={`caa-caret ${isOpen ? "is-open" : ""}`} />}
              </button>
              {isComment && <div className="caa-quote">{changes[0].body}</div>}
              {isOpen && !isComment && (
                <div className="caa-group__detail">
                  {byIssue.map((iss) => (
                    <div key={iss} className="caa-issue">
                      <span className="dk-mono dk-faint caa-issue__key">{iss}</span>
                      <div className="caa-chips">
                        {changes
                          .filter((c) => c.issue === iss)
                          .map((c, i) => (
                            <span key={i} className="caa-chip">
                              <span className="dk-faint">{c.field}:</span> <s>{c.from}</s> <Icon name="arrow-right" size={11} /> <b>{c.to}</b>
                            </span>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Audit() {
  const [q, setQ] = useState("");
  const [range, setRange] = useState(7);
  const [open, setOpen] = useState<number | null>(null);
  const toast = useToast();
  const rows = useMemo(
    () =>
      AUDIT.filter((e) => NOW - Date.parse(e.t) <= range * 86400000).filter((e) => {
        const s = q.trim().toLowerCase();
        return !s || [person(e.actor).name, e.action, e.target, e.ip].some((x) => x.toLowerCase().includes(s));
      }),
    [q, range],
  );
  return (
    <div className="caa-body caa-audit">
      <div className="caa-filters">
        <div className="caa-search">
          <Icon name="search" size={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actor, action, target…" aria-label="Search audit log" />
        </div>
        <select className="caa-select" value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Date range">
          <option value={1}>Last 24 hours</option>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
        </select>
        <button
          className="dk-btn"
          onClick={() => toast.show(`Exported ${rows.length} events · audit-log-2026-12-05.csv`)}
          disabled={!rows.length}
        >
          <Icon name="download" size={14} /> Export CSV
        </button>
      </div>
      <div className="caa-tablewrap">
        <table className="dk-table caa-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th className="caa-ip">IP</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="caa-empty">
                  No events match. Widen the date range?
                </td>
              </tr>
            )}
            {rows.map((e) => {
              const i = AUDIT.indexOf(e);
              const isOpen = open === i;
              return [
                <tr key={i} className={`caa-row ${isOpen ? "is-open" : ""}`} onClick={() => setOpen(isOpen ? null : i)} tabIndex={0} onKeyDown={(k) => k.key === "Enter" && setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                  <td title={`${e.t} (UTC)`} className="caa-time">
                    {fmtLocal(e.t)}
                  </td>
                  <td>
                    <span className="dk-row" style={{ gap: 6 }}>
                      <Avatar id={e.actor} size={18} />
                      {first(e.actor)}
                    </span>
                  </td>
                  <td>
                    <span className={`dk-mono caa-action ${e.action.startsWith("billing") ? "is-billing" : ""}`}>{e.action}</span>
                  </td>
                  <td className="dk-truncate caa-target">{e.target}</td>
                  <td className="dk-mono dk-faint caa-ip">{e.ip}</td>
                </tr>,
                isOpen && (
                  <tr key={i + "d"} className="caa-diffrow">
                    <td colSpan={5}>
                      <div className="caa-diff">
                        <div>
                          <div className="dk-tiny dk-faint">Before</div>
                          <pre>{JSON.stringify(e.before, null, 1)}</pre>
                        </div>
                        <div>
                          <div className="dk-tiny dk-faint">After</div>
                          <pre>{JSON.stringify(e.after, null, 1)}</pre>
                        </div>
                      </div>
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </table>
      </div>
      <div className="caa-foot dk-tiny dk-faint">
        <Icon name="lock" size={11} /> Immutable · retained 1 year · times in your local zone (hover for UTC)
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Catch up on what happened while you were away, then find who changed the billing plan.",
  height: 520,
};
