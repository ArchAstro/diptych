import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./collab-workspace-switcher.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

interface Org {
  id: string;
  name: string;
  slug: string;
  initials: string;
  hue: number;
  email: string;
}
const ORGS: Org[] = [
  { id: "prod", name: "Halcyon Prod", slug: "halcyon-prod", initials: "HP", hue: 155, email: "mina@halcyon.test" },
  { id: "staging", name: "Halcyon Staging", slug: "halcyon-staging", initials: "HS", hue: 55, email: "mina@halcyon.test" },
  { id: "brandt", name: "Brandt Studio", slug: "brandt-studio", initials: "BS", hue: 300, email: "mina.park@studio.test" },
];
interface Proj {
  id: string;
  name: string;
  issues: number;
  members: number;
}
const PROJ: Record<string, Proj[]> = {
  prod: [
    { id: "atlas", name: "Atlas launch", issues: 64, members: 9 },
    { id: "billing", name: "Billing v2", issues: 42, members: 6 },
    { id: "mobile", name: "Mobile onboarding", issues: 31, members: 5 },
  ],
  staging: [
    { id: "atlas", name: "Atlas launch", issues: 3, members: 2 },
    { id: "billing", name: "Billing v2", issues: 5, members: 1 },
    { id: "mobile", name: "Mobile onboarding", issues: 2, members: 1 },
  ],
  brandt: [
    { id: "refresh", name: "Brand refresh", issues: 18, members: 3 },
    { id: "press", name: "Press kit", issues: 7, members: 2 },
  ],
};
const orgOf = (id: string) => ORGS.find((o) => o.id === id)!;

function useNote(ms = 4800) {
  const [note, setNote] = useState<{ tone: "bad" | "good" | "neutral"; text: string } | null>(null);
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), ms);
    return () => window.clearTimeout(t);
  }, [note, ms]);
  return { note, setNote };
}

function ProjectRows({
  list,
  onDelete,
  onCopy,
}: {
  list: Proj[];
  onDelete: (p: Proj) => void;
  onCopy: (p: Proj) => void;
}) {
  const [menu, setMenu] = useState<string | null>(null);
  return (
    <div className="ws-rows">
      {list.length === 0 && <div className="ws-empty dk-small dk-faint">No projects</div>}
      {list.map((p) => (
        <div className="ws-row" key={p.id}>
          <Icon name="folder" size={16} className="ws-row__ic" />
          <span className="dk-grow dk-truncate">{p.name}</span>
          <span className="dk-tiny dk-faint ws-row__meta">
            {p.issues} issues · {p.members} people
          </span>
          <div className="ws-row__act">
            <button
              className="dk-btn dk-btn--ghost dk-btn--icon"
              aria-label={`Actions for ${p.name}`}
              aria-expanded={menu === p.id}
              onClick={() => setMenu(menu === p.id ? null : p.id)}
            >
              <Icon name="more-h" size={16} />
            </button>
            {menu === p.id && (
              <div className="dk-menu ws-rowmenu" role="menu">
                <button
                  role="menuitem"
                  className="dk-menu__item"
                  onClick={() => {
                    setMenu(null);
                    onCopy(p);
                  }}
                >
                  <Icon name="link" size={15} /> Copy link
                </button>
                <div className="dk-menu__sep" />
                <button
                  role="menuitem"
                  className="dk-menu__item dk-menu__item--danger"
                  onClick={() => {
                    setMenu(null);
                    onDelete(p);
                  }}
                >
                  <Icon name="trash" size={15} /> Delete project
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── BAD ──────────────────────────────────────────────────── */

export function Bad() {
  const [org, setOrg] = useState("prod");
  const [projects, setProjects] = useState(PROJ);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [confirm, setConfirm] = useState<Proj | null>(null);
  const toast = useToast(3600);
  const { note, setNote } = useNote();

  const doDelete = () => {
    if (!confirm) return;
    setProjects((all) => ({ ...all, [org]: all[org].filter((p) => p.id !== confirm.id) }));
    toast.show("Project deleted");
    if (org === "prod")
      setNote({
        tone: "bad",
        text: `You were in Halcyon Prod, not Staging. ${confirm.name} and its ${confirm.issues} issues are gone for ${confirm.members} people.`,
      });
    setConfirm(null);
  };

  return (
    <div className="ws-root">
      <aside className="ws-side">
        <div className="ws-brand">
          <span className="ws-tile ws-tile--grey" aria-hidden>
            <Icon name="layers" size={14} />
          </span>
          <span className="dk-faint dk-small">Relay</span>
        </div>
        <button className="dk-navitem">
          <Icon name="inbox" size={16} /> Inbox
        </button>
        <button className="dk-navitem">
          <Icon name="list" size={16} /> My issues
        </button>
        <button className="dk-navitem is-active" onClick={() => setSettings(false)}>
          <Icon name="folder" size={16} /> Projects
        </button>
      </aside>
      <main className="ws-main">
        <header className="ws-head">
          <b>{settings ? "Profile › Settings" : "Projects"}</b>
          <span className="dk-grow" />
          <div className="ws-rel">
            <button className="ws-avatarbtn" aria-label="Profile menu" onClick={() => setProfileOpen((v) => !v)}>
              <Avatar p={ME} size={26} />
            </button>
            {profileOpen && (
              <div className="dk-menu ws-profilemenu" role="menu">
                <button role="menuitem" className="dk-menu__item">
                  <Icon name="user" size={15} /> Profile
                </button>
                <button
                  role="menuitem"
                  className="dk-menu__item"
                  onClick={() => {
                    setSettings(true);
                    setProfileOpen(false);
                  }}
                >
                  <Icon name="settings" size={15} /> Settings
                </button>
                <div className="dk-menu__sep" />
                <button role="menuitem" className="dk-menu__item">
                  <Icon name="logout" size={15} /> Log out
                </button>
              </div>
            )}
          </div>
        </header>
        <div className="ws-body">
          {settings ? (
            <div className="ws-settings">
              <div className="dk-field">
                <span className="dk-label">Name</span>
                <input className="dk-input" defaultValue={ME.name} />
              </div>
              <div className="dk-field">
                <span className="dk-label">Organization</span>
                <select
                  className="dk-input"
                  value={org}
                  onChange={(e) => {
                    setOrg(e.target.value);
                    toast.show("Organization updated");
                  }}
                >
                  {ORGS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="dk-field">
                <span className="dk-label">Timezone</span>
                <input className="dk-input" defaultValue="America/Phoenix" />
              </div>
            </div>
          ) : (
            <ProjectRows
              list={projects[org]}
              onDelete={setConfirm}
              onCopy={(p) => toast.show(<span className="dk-mono">relay.app/projects/{p.id}</span>)}
            />
          )}
        </div>
        <div className="ws-urlhint dk-tiny dk-faint dk-mono">relay.app/projects</div>
      </main>
      {confirm && (
        <div className="dk-backdrop" onClick={() => setConfirm(null)}>
          <div className="dk-dialog" role="alertdialog" aria-label="Delete project" onClick={(e) => e.stopPropagation()}>
            <h3>Delete this project?</h3>
            <p className="dk-muted">This action cannot be undone.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setConfirm(null)}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--danger" onClick={doDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
      {note && <Note tone={note.tone}>{note.text}</Note>}
    </div>
  );
}

/* ── GOOD ─────────────────────────────────────────────────── */

function OrgTile({ o, size = 22 }: { o: Org; size?: number }) {
  return (
    <span
      className="ws-tile"
      aria-hidden
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: `oklch(0.62 0.16 ${o.hue})`,
      }}
    >
      {o.initials}
    </span>
  );
}

export function Good() {
  const [org, setOrg] = useState("prod");
  const [projects, setProjects] = useState(PROJ);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [confirm, setConfirm] = useState<Proj | null>(null);
  const [flash, setFlash] = useState(0);
  const toast = useToast(3200);
  const { note, setNote } = useNote();
  const menuRef = useRef<HTMLDivElement>(null);
  const cur = orgOf(org);

  const switchTo = (id: string) => {
    setOpen(false);
    if (id === org) return;
    setOrg(id);
    setFlash((n) => n + 1);
    toast.show(
      <span className="dk-row">
        <OrgTile o={orgOf(id)} size={18} /> Switched to {orgOf(id).name}
      </span>,
    );
  };

  useEffect(() => {
    if (open) {
      setActive(ORGS.findIndex((o) => o.id === org));
      menuRef.current?.focus();
    }
  }, [open, org]);

  const onKey = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && ["1", "2", "3"].includes(e.key)) {
      e.preventDefault();
      switchTo(ORGS[Number(e.key) - 1].id);
      return;
    }
    if (!open) return;
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % ORGS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + ORGS.length) % ORGS.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      switchTo(ORGS[active].id);
    }
  };

  const doDelete = () => {
    if (!confirm) return;
    setProjects((all) => ({ ...all, [org]: all[org].filter((p) => p.id !== confirm.id) }));
    toast.show(`Deleted “${confirm.name}” from ${cur.name}`);
    if (org === "staging") setNote({ tone: "good", text: "Right workspace, confirmed by name in the dialog." });
    setConfirm(null);
  };

  return (
    <div className="ws-root" tabIndex={-1} onKeyDown={onKey}>
      <aside className="ws-side">
        <div className="ws-rel">
          <button
            className="ws-switcher"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <OrgTile o={cur} />
            <span className="dk-grow dk-truncate ws-switcher__name">{cur.name}</span>
            <Icon name="chevron-down" size={14} />
          </button>
          {open && (
            <>
              <div className="ws-scrim" onClick={() => setOpen(false)} />
              <div className="dk-menu ws-orgmenu" role="menu" aria-label="Switch workspace" ref={menuRef} tabIndex={-1}>
                {ORGS.map((o, i) => (
                  <button
                    key={o.id}
                    role="menuitemradio"
                    aria-checked={o.id === org}
                    className="dk-menu__item ws-orgitem"
                    data-active={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => switchTo(o.id)}
                  >
                    <OrgTile o={o} size={26} />
                    <span className="dk-grow ws-orgitem__txt">
                      <span className="dk-truncate">{o.name}</span>
                      <span className="dk-tiny dk-faint dk-truncate">{o.email}</span>
                    </span>
                    {o.id === org ? <Icon name="check" size={15} /> : null}
                    <span className="dk-menu__kbd">⌘{i + 1}</span>
                  </button>
                ))}
                <div className="dk-menu__sep" />
                <button role="menuitem" className="dk-menu__item">
                  <Icon name="plus" size={15} /> Join or create workspace
                </button>
              </div>
            </>
          )}
        </div>
        <button className="dk-navitem">
          <Icon name="inbox" size={16} /> Inbox
        </button>
        <button className="dk-navitem">
          <Icon name="list" size={16} /> My issues
        </button>
        <button className="dk-navitem is-active">
          <Icon name="folder" size={16} /> Projects
        </button>
        <span className="dk-grow" />
        <div className="ws-me">
          <Avatar p={ME} size={20} />
          <span className="dk-tiny dk-muted dk-truncate">{cur.email}</span>
        </div>
      </aside>
      <main className="ws-main">
        <header className="ws-head" key={flash} data-flash={flash > 0}>
          <span className="ws-crumb">
            <OrgTile o={cur} size={16} />
            <span className="dk-muted">{cur.name}</span>
            <Icon name="chevron-right" size={12} className="dk-faint" />
            <b>Projects</b>
          </span>
        </header>
        <div className="ws-body">
          <ProjectRows
            list={projects[org]}
            onDelete={setConfirm}
            onCopy={(p) =>
              toast.show(
                <span className="dk-mono">
                  relay.app/{cur.slug}/projects/{p.id}
                </span>,
              )
            }
          />
        </div>
        <div className="ws-urlhint dk-tiny dk-faint dk-mono">relay.app/{cur.slug}/projects</div>
      </main>
      {confirm && (
        <div className="dk-backdrop" onClick={() => setConfirm(null)}>
          <div className="dk-dialog" role="alertdialog" aria-labelledby="ws-del-h" onClick={(e) => e.stopPropagation()}>
            <div className="ws-delorg">
              <OrgTile o={cur} size={28} />
              <div>
                <div className="dk-tiny dk-faint">Workspace</div>
                <b>{cur.name}</b>
              </div>
            </div>
            <h3 id="ws-del-h">
              Delete “{confirm.name}” from {cur.name}?
            </h3>
            <p className="dk-muted">
              {confirm.issues} issues and the work of {confirm.members} people in <b>{cur.name}</b> will be removed. Other
              workspaces are not affected.
            </p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setConfirm(null)} autoFocus>
                Cancel
              </button>
              <button className="dk-btn dk-btn--danger" onClick={doDelete}>
                Delete from {cur.name}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
      {note && <Note tone={note.tone}>{note.text}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Task: delete the Billing v2 test project in Halcyon Staging.",
  height: 440,
};
