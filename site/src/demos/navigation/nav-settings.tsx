import { useEffect, useRef, useState, type ReactNode } from "react";
import "./nav-settings.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ME, PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";

type Role = "Admin" | "Member";

function RoleSwitch({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  return (
    <div className="set-role">
      <span className="dk-faint dk-small">View as</span>
      <div className="set-seg" role="radiogroup" aria-label="View as role">
        {(["Admin", "Member"] as Role[]).map((r) => (
          <button key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)}>
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}

function Switch({ on, onChange, disabled, label }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="set-switch" onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

interface BadVals {
  displayName: string;
  ssoRequired: boolean;
  ssoUrl: string;
  mentions: boolean;
  digest: boolean;
  wsName: string;
  theme: string;
  tz: string;
  retention: string;
}
const BAD_INIT: BadVals = {
  displayName: "Mina Park",
  ssoRequired: false,
  ssoUrl: "",
  mentions: true,
  digest: false,
  wsName: "Halcyon Labs",
  theme: "System",
  tz: "America/Phoenix",
  retention: "90 days",
};
const ADMIN_KEYS: (keyof BadVals)[] = ["ssoRequired", "ssoUrl", "wsName", "retention"];

export function Bad() {
  const [role, setRole] = useState<Role>("Admin");
  const [page, setPage] = useState<"Inbox" | "Settings">("Settings");
  const [saved, setSaved] = useState<BadVals>(BAD_INIT);
  const [v, setV] = useState<BadVals>(BAD_INIT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const toast = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const set = <K extends keyof BadVals>(k: K, val: BadVals[K]) => setV((x) => ({ ...x, [k]: val }));
  const dirty = (Object.keys(v) as (keyof BadVals)[]).filter((k) => v[k] !== saved[k]);

  const save = () => {
    setSaving(true);
    setError(false);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setSaving(false);
      if (role === "Member" && dirty.some((k) => ADMIN_KEYS.includes(k))) {
        setError(true);
        setNote("Save failed for everything, and the error is at the very top of the page, far above where you clicked.");
      } else {
        setSaved(v);
        toast.show("Settings saved");
      }
    }, 700);
  };

  const go = (p: "Inbox" | "Settings") => {
    if (p === page) return;
    if (p === "Inbox" && dirty.length) setNote(`${dirty.length} unsaved change${dirty.length > 1 ? "s were" : " was"} silently discarded. Go back to Settings and look.`);
    else setNote(null);
    setV(saved);
    setError(false);
    setPage(p);
  };

  const row = (label: string, control: ReactNode, desc?: string) => (
    <div className="set-brow">
      <div className="dk-grow">
        <div className="set-blabel">{label}</div>
        {desc && <div className="dk-hint">{desc}</div>}
      </div>
      <div className="set-bctl">{control}</div>
    </div>
  );

  return (
    <div className="set-root set-bad">
      <aside className="set-appnav">
        <button className="dk-navitem" aria-current={page === "Inbox" ? "page" : undefined} onClick={() => go("Inbox")}>
          <Icon name="inbox" size={16} /> Inbox
        </button>
        <button className="dk-navitem" aria-current={page === "Settings" ? "page" : undefined} onClick={() => go("Settings")}>
          <Icon name="settings" size={16} /> Settings
        </button>
      </aside>
      <main className="set-main">
        <header className="set-head">
          <strong className="dk-grow">{page}</strong>
          <RoleSwitch role={role} setRole={setRole} />
        </header>
        {page === "Inbox" ? (
          <div className="dk-pad dk-muted">Inbox zero. Head back to Settings to check your changes.</div>
        ) : (
          <>
            <div className="set-bscroll" ref={scrollRef}>
              {error && (
                <div className="set-berr">
                  <Icon name="alert" size={14} /> Error 403: Forbidden. Settings could not be saved.
                </div>
              )}
              {row("Your avatar", <button className="dk-btn">Upload</button>, "JPG or PNG, max 2 MB.")}
              {row("Workspace SSO", <Switch label="Workspace SSO" on={v.ssoRequired} onChange={(x) => set("ssoRequired", x)} />, "Require members to sign in with your identity provider.")}
              {row("SSO metadata URL", <input className="dk-input" placeholder="https://" value={v.ssoUrl} onChange={(e) => set("ssoUrl", e.target.value)} />)}
              {row("Email notifications", <Switch label="Email notifications" on={v.mentions} onChange={(x) => set("mentions", x)} />, "Mentions and assignments.")}
              {row("Display name", <input className="dk-input" value={v.displayName} onChange={(e) => set("displayName", e.target.value)} />)}
              {row("Workspace name", <input className="dk-input" value={v.wsName} onChange={(e) => set("wsName", e.target.value)} />)}
              {row(
                "Theme",
                <select className="dk-input" value={v.theme} onChange={(e) => set("theme", e.target.value)}>
                  <option>System</option>
                  <option>Light</option>
                  <option>Dark</option>
                </select>,
              )}
              {row("Plan", <button className="dk-btn">Change plan</button>, "Business · 6 seats")}
              {row("Weekly digest", <Switch label="Weekly digest" on={v.digest} onChange={(x) => set("digest", x)} />)}
              {row("API tokens", <button className="dk-btn">Generate</button>)}
              {row("Delete workspace", <button className="dk-btn" onClick={() => setConfirmDel(true)}>Delete</button>)}
              {row("Timezone", <input className="dk-input" value={v.tz} onChange={(e) => set("tz", e.target.value)} />)}
              {row(
                "Audit log retention",
                <select className="dk-input" value={v.retention} onChange={(e) => set("retention", e.target.value)}>
                  <option>30 days</option>
                  <option>90 days</option>
                  <option>1 year</option>
                </select>,
              )}
              {row("Slack integration", <button className="dk-btn">Connect</button>)}
              {row("Language", <input className="dk-input" defaultValue="English" />)}
              {row("Start of week", <input className="dk-input" defaultValue="Monday" />)}
              {row("Default assignee", <input className="dk-input" defaultValue="Unassigned" />)}
              {row("Cycle length", <input className="dk-input" defaultValue="2 weeks" />)}
              {row("Session timeout", <input className="dk-input" defaultValue="30 days" />)}
              {row("GitHub integration", <button className="dk-btn">Connect</button>)}
              {row("Date format", <input className="dk-input" defaultValue="MM/DD/YYYY" />)}
            </div>
            <div className="set-bsave">
              <button className="dk-btn dk-btn--primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </>
        )}
      </main>
      {confirmDel && (
        <div className="dk-backdrop" onMouseDown={() => setConfirmDel(false)}>
          <div className="dk-dialog" onMouseDown={(e) => e.stopPropagation()}>
            <h3>Are you sure?</h3>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setConfirmDel(false)}>Cancel</button>
              <button
                className="dk-btn dk-btn--primary"
                onClick={() => {
                  setConfirmDel(false);
                  setNote("One generic “Are you sure?” stood between you and deleting the whole workspace.");
                  toast.show("Workspace scheduled for deletion");
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

type PageId = "profile" | "preferences" | "notifications" | "general" | "members" | "teams" | "integrations" | "security" | "plan" | "invoices";
interface NavPage {
  id: PageId;
  label: string;
  icon: string;
  admin?: boolean;
}
const GROUPS: { title: string; pages: NavPage[] }[] = [
  {
    title: "Account",
    pages: [
      { id: "profile", label: "Profile", icon: "user" },
      { id: "preferences", label: "Preferences", icon: "sun" },
      { id: "notifications", label: "Notifications", icon: "bell" },
    ],
  },
  {
    title: "Workspace",
    pages: [
      { id: "general", label: "General", icon: "settings", admin: true },
      { id: "members", label: "Members", icon: "users" },
      { id: "teams", label: "Teams", icon: "grid" },
      { id: "integrations", label: "Integrations", icon: "layers", admin: true },
      { id: "security", label: "Security & SSO", icon: "shield", admin: true },
    ],
  },
  {
    title: "Billing",
    pages: [
      { id: "plan", label: "Plan", icon: "star", admin: true },
      { id: "invoices", label: "Invoices", icon: "file", admin: true },
    ],
  },
];
const PAGE = Object.fromEntries(GROUPS.flatMap((g) => g.pages.map((p) => [p.id, { ...p, group: g.title }]))) as Record<PageId, NavPage & { group: string }>;

const INDEX: { label: string; page: PageId; field: string; kw: string }[] = [
  { label: "Display name", page: "profile", field: "name", kw: "full name username" },
  { label: "Job title", page: "profile", field: "title", kw: "role position" },
  { label: "Theme", page: "preferences", field: "theme", kw: "dark mode light appearance" },
  { label: "24-hour time", page: "preferences", field: "clock", kw: "time format clock" },
  { label: "Open issues in side panel", page: "preferences", field: "panel", kw: "peek layout" },
  { label: "Email notifications", page: "notifications", field: "email", kw: "mail inbox alerts" },
  { label: "Weekly digest", page: "notifications", field: "digest", kw: "summary email" },
  { label: "Workspace name", page: "general", field: "wsname", kw: "rename company" },
  { label: "Delete workspace", page: "general", field: "danger", kw: "danger remove close account" },
  { label: "Require SSO", page: "security", field: "sso", kw: "saml okta login single sign-on" },
  { label: "Audit log retention", page: "security", field: "retention", kw: "logs compliance" },
  { label: "Change plan", page: "plan", field: "plan", kw: "upgrade seats pricing" },
  { label: "Download invoices", page: "invoices", field: "inv", kw: "receipts billing pdf" },
  { label: "Slack", page: "integrations", field: "slack", kw: "integration connect" },
];

function Locked({ children }: { children: ReactNode }) {
  return (
    <div className="set-locked">
      <Icon name="lock" size={14} /> {children}
    </div>
  );
}

export function Good() {
  const [role, setRole] = useState<Role>("Admin");
  const [page, setPage] = useState<PageId>("profile");
  const [q, setQ] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const [pendingNav, setPendingNav] = useState<PageId | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const toast = useToast(1800);
  const ft = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(ft.current), []);

  // profile form (explicit save)
  const [profile, setProfile] = useState({ name: "Mina Park", title: "Engineering lead" });
  const [profileDraft, setProfileDraft] = useState(profile);
  const profileDirty = profile.name !== profileDraft.name || profile.title !== profileDraft.title;
  // workspace form (explicit save)
  const [wsName, setWsName] = useState("Halcyon Labs");
  const [wsDraft, setWsDraft] = useState(wsName);
  const wsDirty = wsName !== wsDraft;
  // autosave toggles
  const [prefs, setPrefs] = useState({ theme: "System", clock: false, panel: true, email: true, digest: false, sso: false });
  const [retention, setRetention] = useState("90 days");
  // danger zone
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState("");

  const isAdmin = role === "Admin";
  const dirty = (page === "profile" && profileDirty) || (page === "general" && wsDirty);

  const navigate = (p: PageId, field?: string) => {
    if (p === page) {
      if (field) highlight(field);
      return;
    }
    if (dirty) {
      setPendingNav(p);
      return;
    }
    setPage(p);
    setNote(null);
    if (field) highlight(field);
  };
  const highlight = (field: string) => {
    setFlash(field);
    window.clearTimeout(ft.current);
    ft.current = window.setTimeout(() => setFlash(null), 1400);
  };
  const auto = <K extends keyof typeof prefs>(k: K, val: (typeof prefs)[K]) => {
    setPrefs((x) => ({ ...x, [k]: val }));
    toast.show(
      <span className="dk-row">
        <Icon name="check" size={14} stroke={2.2} /> Saved
      </span>,
    );
  };
  const fieldCls = (f: string) => `set-field${flash === f ? " is-flash" : ""}`;

  const results = q.trim()
    ? INDEX.filter((i) => `${i.label} ${i.kw} ${PAGE[i.page].label}`.toLowerCase().includes(q.trim().toLowerCase()))
    : null;

  const current = PAGE[page];
  const lockedPage = current.admin && !isAdmin;

  const content = (() => {
    switch (page) {
      case "profile":
        return (
          <form
            className="set-form"
            onSubmit={(e) => {
              e.preventDefault();
              setProfile(profileDraft);
              toast.show("Profile saved");
            }}
          >
            <div className="dk-row" style={{ gap: 12 }}>
              <Avatar p={ME} size={44} />
              <button type="button" className="dk-btn">Change photo</button>
            </div>
            <label className={fieldCls("name")}>
              <span className="dk-label">Display name</span>
              <input className="dk-input" value={profileDraft.name} onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })} />
            </label>
            <label className={fieldCls("title")}>
              <span className="dk-label">Job title</span>
              <input className="dk-input" value={profileDraft.title} onChange={(e) => setProfileDraft({ ...profileDraft, title: e.target.value })} />
            </label>
            <div className="set-formbar">
              {profileDirty && <span className="set-dirty">Unsaved changes</span>}
              <button type="button" className="dk-btn" disabled={!profileDirty} onClick={() => setProfileDraft(profile)}>Cancel</button>
              <button type="submit" className="dk-btn dk-btn--primary" disabled={!profileDirty}>Save</button>
            </div>
          </form>
        );
      case "preferences":
        return (
          <div className="set-list">
            <div className={fieldCls("theme")}>
              <div className="dk-grow"><div className="dk-label">Theme</div></div>
              <div className="set-seg" role="radiogroup" aria-label="Theme">
                {["System", "Light", "Dark"].map((t) => (
                  <button key={t} role="radio" aria-checked={prefs.theme === t} onClick={() => auto("theme", t)}>{t}</button>
                ))}
              </div>
            </div>
            <div className={fieldCls("clock")}>
              <div className="dk-grow"><div className="dk-label">24-hour time</div><div className="dk-hint">Show 14:30 instead of 2:30 PM.</div></div>
              <Switch label="24-hour time" on={prefs.clock} onChange={(x) => auto("clock", x)} />
            </div>
            <div className={fieldCls("panel")}>
              <div className="dk-grow"><div className="dk-label">Open issues in side panel</div></div>
              <Switch label="Open issues in side panel" on={prefs.panel} onChange={(x) => auto("panel", x)} />
            </div>
            <p className="dk-hint">Changes on this page save automatically.</p>
          </div>
        );
      case "notifications":
        return (
          <div className="set-list">
            <div className={fieldCls("email")}>
              <div className="dk-grow"><div className="dk-label">Email notifications</div><div className="dk-hint">Mentions, assignments and replies.</div></div>
              <Switch label="Email notifications" on={prefs.email} onChange={(x) => auto("email", x)} />
            </div>
            <div className={fieldCls("digest")}>
              <div className="dk-grow"><div className="dk-label">Weekly digest</div><div className="dk-hint">Monday summary of your projects.</div></div>
              <Switch label="Weekly digest" on={prefs.digest} onChange={(x) => auto("digest", x)} />
            </div>
          </div>
        );
      case "general":
        return (
          <div className="set-form">
            {lockedPage && <Locked>Only admins can change workspace settings. Ask Ada Okafor (Owner).</Locked>}
            <form
              className={fieldCls("wsname")}
              onSubmit={(e) => {
                e.preventDefault();
                setWsName(wsDraft);
                toast.show("Workspace renamed");
              }}
            >
              <span className="dk-label">Workspace name</span>
              <div className="dk-row">
                <input className="dk-input" value={wsDraft} readOnly={!isAdmin} aria-readonly={!isAdmin} onChange={(e) => setWsDraft(e.target.value)} />
                {isAdmin && <button className="dk-btn dk-btn--primary" disabled={!wsDirty}>Save</button>}
              </div>
              {wsDirty && <span className="set-dirty">Unsaved changes</span>}
            </form>
            <div className={`set-danger ${fieldCls("danger")}`}>
              <div className="dk-grow">
                <div className="dk-label">Delete workspace</div>
                <div className="dk-hint">Permanently deletes {wsName}, its 142 issues and 4 projects for all 6 members.</div>
              </div>
              <button className="dk-btn set-dangerbtn" disabled={!isAdmin} onClick={() => { setDelText(""); setDelOpen(true); }}>
                Delete…
              </button>
            </div>
          </div>
        );
      case "security":
        return (
          <div className="set-list">
            {lockedPage && <Locked>Only admins can change this. You can see the current policy.</Locked>}
            <div className={fieldCls("sso")}>
              <div className="dk-grow"><div className="dk-label">Require SSO</div><div className="dk-hint">Members sign in through Okta.</div></div>
              <Switch label="Require SSO" on={prefs.sso} disabled={!isAdmin} onChange={(x) => auto("sso", x)} />
            </div>
            <div className={fieldCls("retention")}>
              <div className="dk-grow"><div className="dk-label">Audit log retention</div></div>
              <select className="dk-input set-select" value={retention} disabled={!isAdmin} onChange={(e) => { setRetention(e.target.value); toast.show("Saved"); }}>
                <option>30 days</option>
                <option>90 days</option>
                <option>1 year</option>
              </select>
            </div>
          </div>
        );
      case "members":
        return (
          <div className="set-list">
            {PEOPLE.map((p) => (
              <div key={p.id} className="set-field">
                <Avatar p={p} size={24} />
                <span className="dk-grow dk-truncate">{p.name}</span>
                <span className="dk-badge">{p.role}</span>
              </div>
            ))}
          </div>
        );
      case "teams":
        return (
          <div className="set-list">
            {["Platform", "Mobile", "Design"].map((t) => (
              <div key={t} className="set-field"><Icon name="grid" size={15} /> <span className="dk-grow">{t}</span><span className="dk-faint dk-small">3 members</span></div>
            ))}
          </div>
        );
      case "integrations":
        return (
          <div className="set-list">
            {lockedPage && <Locked>Only admins can connect integrations.</Locked>}
            {["Slack", "GitHub", "Figma"].map((t) => (
              <div key={t} className={fieldCls(t.toLowerCase())}>
                <span className="dk-grow dk-label">{t}</span>
                <button className="dk-btn" disabled={!isAdmin}>{t === "GitHub" ? "Connected" : "Connect"}</button>
              </div>
            ))}
          </div>
        );
      case "plan":
        return (
          <div className="set-list">
            {lockedPage && <Locked>Only admins can change the plan.</Locked>}
            <div className={fieldCls("plan")}>
              <div className="dk-grow"><div className="dk-label">Business</div><div className="dk-hint">6 seats · $96 / month · renews Jan 1</div></div>
              <button className="dk-btn" disabled={!isAdmin}>Change plan</button>
            </div>
          </div>
        );
      case "invoices":
        return (
          <div className="set-list">
            {lockedPage && <Locked>Only admins can download invoices.</Locked>}
            {["Dec 1, 2026", "Nov 1, 2026", "Oct 1, 2026"].map((d) => (
              <div key={d} className={fieldCls("inv")}>
                <span className="dk-grow">{d}</span>
                <span className="dk-faint">$96.00</span>
                <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label={`Download ${d}`} disabled={!isAdmin}><Icon name="download" size={15} /></button>
              </div>
            ))}
          </div>
        );
    }
  })();

  return (
    <div className="set-root set-good">
      <aside className="set-nav">
        <div className="set-search">
          <Icon name="search" size={14} className="dk-faint" />
          <input placeholder="Search settings…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search settings" onKeyDown={(e) => e.key === "Escape" && setQ("")} />
        </div>
        {results ? (
          <div className="set-results">
            {results.length === 0 && <div className="dk-hint" style={{ padding: "6px 8px" }}>No settings match “{q}”.</div>}
            {results.map((r) => (
              <button key={r.label} className="set-result" onClick={() => { navigate(r.page, r.field); setQ(""); }}>
                <span>{r.label}</span>
                <span className="dk-faint dk-tiny">{PAGE[r.page].group} › {PAGE[r.page].label}</span>
              </button>
            ))}
          </div>
        ) : (
          GROUPS.map((g) => (
            <div key={g.title}>
              <div className="dk-navsection">{g.title}</div>
              {g.pages.map((p) => (
                <button key={p.id} className="dk-navitem set-navitem" aria-current={page === p.id ? "page" : undefined} onClick={() => navigate(p.id)}>
                  <Icon name={p.icon} size={15} />
                  <span className="dk-grow dk-truncate">{p.label}</span>
                  {p.admin && !isAdmin && <Icon name="lock" size={12} className="dk-faint" title="Admins only" />}
                </button>
              ))}
            </div>
          ))
        )}
      </aside>
      <main className="set-main">
        <header className="set-head">
          <div className="dk-grow set-crumb">
            <strong>{current.label}</strong>
            <span className="dk-mono dk-faint">/halcyon/settings/{page}</span>
          </div>
          <RoleSwitch role={role} setRole={(r) => { setRole(r); setNote(r === "Member" ? "Member view: admin pages show a lock and read-only fields, with the reason." : null); }} />
        </header>
        <div className="set-content">{content}</div>
      </main>

      {pendingNav && (
        <div className="dk-backdrop" onMouseDown={() => setPendingNav(null)}>
          <div className="dk-dialog" role="alertdialog" aria-label="Unsaved changes" onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && setPendingNav(null)}>
            <h3>Discard unsaved changes?</h3>
            <p className="dk-muted">You changed {page === "profile" ? "your profile" : "the workspace name"} but didn't save.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" autoFocus onClick={() => setPendingNav(null)}>Keep editing</button>
              <button
                className="dk-btn dk-btn--danger"
                onClick={() => {
                  setProfileDraft(profile);
                  setWsDraft(wsName);
                  setPage(pendingNav);
                  setPendingNav(null);
                }}
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {delOpen && (
        <div className="dk-backdrop" onMouseDown={() => setDelOpen(false)}>
          <form
            className="dk-dialog"
            role="alertdialog"
            aria-label="Delete workspace"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setDelOpen(false)}
            onSubmit={(e) => {
              e.preventDefault();
              if (delText !== wsName) return;
              setDelOpen(false);
              toast.show("Deletion scheduled. Owners can restore it for 30 days.");
            }}
          >
            <h3>Delete {wsName}?</h3>
            <p className="dk-muted">This can't be undone after 30 days. Type <b>{wsName}</b> to confirm.</p>
            <input className="dk-input" autoFocus value={delText} onChange={(e) => setDelText(e.target.value)} aria-label="Workspace name" />
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="dk-btn" onClick={() => setDelOpen(false)}>Cancel</button>
              <button type="submit" className="dk-btn dk-btn--danger" disabled={delText !== wsName}>Delete workspace</button>
            </div>
          </form>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Edit your display name, then click away. Switch “View as” to Member and change the SSO setting.",
  height: 520,
};
