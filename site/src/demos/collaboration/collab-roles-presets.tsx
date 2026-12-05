import { useState } from "react";
import "./collab-roles-presets.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";

const PRIYA = person("priya");

/* ── BAD: 30 raw permission keys ───────────────────────────── */

const KEYS = [
  "issues.read", "issues.write", "issues.delete", "issues.assign", "issues.export",
  "projects.read", "projects.write", "projects.admin", "projects.archive", "projects.share",
  "comments.write", "comments.delete", "comments.moderate", "labels.manage", "cycles.manage",
  "members.read", "members.invite", "members.remove", "members.role", "guests.invite",
  "billing.read", "billing.write", "billing.invoices", "settings.read", "settings.write",
  "sso.manage", "audit.read", "api.tokens", "integrations.manage", "workspace.delete",
];
const MEMBER_KEYS = ["issues.read", "issues.write", "issues.assign", "projects.read", "projects.write", "comments.write", "members.read", "settings.read"];

export function Bad() {
  const [checked, setChecked] = useState<Set<string>>(new Set(MEMBER_KEYS));
  const [saved, setSaved] = useState(false);
  const toast = useToast();
  const toggle = (k: string) =>
    setChecked((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  return (
    <div className="crp-root">
      <div className="crp-bad-head">
        <b>Edit user: priya@halcyon.test</b>
        <span className="dk-faint dk-tiny">id 0x4f1a…c2</span>
      </div>
      <div className="crp-bad-grid">
        {KEYS.map((k) => (
          <label key={k} className="crp-bad-cell">
            <input type="checkbox" checked={checked.has(k)} onChange={() => toggle(k)} />
            <span className="dk-mono">{k}</span>
          </label>
        ))}
      </div>
      <div className="crp-bad-foot">
        <button
          className="crp-bad-save"
          onClick={() => {
            toast.show("Permissions updated");
            setSaved(true);
          }}
        >
          Save
        </button>
        <button className="crp-bad-cancel">Cancel</button>
      </div>
      {saved && (
        <Note tone="bad">
          Saved {checked.size} keys. Can Priya now invite outsiders or see invoices? Nothing on screen tells you.
        </Note>
      )}
      {toast.node}
    </div>
  );
}

/* ── GOOD: named roles + live effective-access preview ────── */

type RoleId = "owner" | "admin" | "member" | "guest";
interface Cap {
  id: string;
  label: string;
  min: string; // who can, in plain words
}
const CAPS: Cap[] = [
  { id: "view", label: "See projects shared with her", min: "" },
  { id: "allproj", label: "See all workspace projects", min: "Member+" },
  { id: "edit", label: "Create and edit issues & projects", min: "Member+" },
  { id: "invite", label: "Invite members", min: "Admin only" },
  { id: "billing", label: "Manage billing & invoices", min: "Admin only" },
  { id: "settings", label: "Change workspace settings & SSO", min: "Admin only" },
  { id: "delete", label: "Delete the workspace", min: "Owner only" },
];
const GRANTS: Record<RoleId, string[]> = {
  owner: ["view", "allproj", "edit", "invite", "billing", "settings", "delete"],
  admin: ["view", "allproj", "edit", "invite", "billing", "settings"],
  member: ["view", "allproj", "edit"],
  guest: ["view"],
};
const ROLES: { id: RoleId; name: string; summary: string; disabled?: string }[] = [
  { id: "owner", name: "Owner", summary: "Full control, including deleting the workspace", disabled: "Only Ada can transfer ownership" },
  { id: "admin", name: "Admin", summary: "Manage members, billing and settings" },
  { id: "member", name: "Member", summary: "Create and edit projects; can’t manage billing" },
  { id: "guest", name: "Guest", summary: "Only sees projects shared with them" },
];

export function Good() {
  const current: RoleId = "member";
  const [role, setRole] = useState<RoleId>(current);
  const [expanded, setExpanded] = useState<RoleId | null>(null);
  const [saved, setSaved] = useState<RoleId>(current);
  const toast = useToast();
  const grants = GRANTS[role];
  const was = GRANTS[saved];
  const changed = role !== saved;
  const roleName = (r: RoleId) => ROLES.find((x) => x.id === r)!.name;

  return (
    <div className="crp-root crp-good">
      <div className="crp-head">
        <Avatar p={PRIYA} size={32} />
        <div className="dk-grow">
          <div className="crp-name">Priya Shah</div>
          <div className="dk-tiny dk-faint">{PRIYA.email} · currently {roleName(saved)}</div>
        </div>
      </div>
      <div className="crp-body">
        <fieldset className="crp-roles">
          <legend className="crp-legend">Role</legend>
          {ROLES.map((r) => {
            const open = expanded === r.id;
            return (
              <div key={r.id} className={`crp-role ${role === r.id ? "is-on" : ""} ${r.disabled ? "is-disabled" : ""}`}>
                <label className="crp-role__main">
                  <input
                    type="radio"
                    name="crp-role"
                    checked={role === r.id}
                    disabled={!!r.disabled}
                    onChange={() => setRole(r.id)}
                  />
                  <span className="dk-grow">
                    <span className="crp-role__name">
                      {r.name}
                      {r.id === saved && <span className="dk-badge crp-current">Current</span>}
                    </span>
                    <span className="crp-role__sum">{r.disabled ?? r.summary}</span>
                  </span>
                </label>
                <button
                  className="crp-seeall"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : r.id)}
                >
                  {open ? "Hide" : "See all permissions"}
                  <Icon name="chevron-down" size={12} className={open ? "crp-flip" : ""} />
                </button>
                {open && (
                  <ul className="crp-perms">
                    {CAPS.map((c) => {
                      const yes = GRANTS[r.id].includes(c.id);
                      return (
                        <li key={c.id} className={yes ? "is-yes" : "is-no"}>
                          <Icon name={yes ? "check" : "x"} size={12} stroke={2.2} />
                          {c.label}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          <button className="crp-advanced" onClick={() => toast.show("Opens Roles › New custom role, cloned from Member")}>
            Advanced: create custom role from Member…
          </button>
        </fieldset>

        <aside className="crp-preview" aria-live="polite">
          <div className="crp-legend">What Priya can do</div>
          <ul className="crp-caps">
            {CAPS.map((c) => {
              const yes = grants.includes(c.id);
              const diff = yes !== was.includes(c.id);
              return (
                <li key={c.id} className={`crp-cap ${yes ? "is-yes" : "is-no"} ${diff ? "is-diff" : ""}`}>
                  <span className="crp-cap__icon">
                    <Icon name={yes ? "check" : "x"} size={11} stroke={2.4} />
                  </span>
                  <span className="dk-grow">
                    {c.label}
                    {!yes && c.min && <span className="crp-cap__why"> ({c.min})</span>}
                  </span>
                  {diff && <span className={`crp-delta ${yes ? "is-gain" : "is-loss"}`}>{yes ? "Gains" : "Loses"}</span>}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
      <div className="crp-foot">
        <span className="dk-small dk-muted dk-grow">
          {changed ? (
            <>
              {roleName(saved)} → <b>{roleName(role)}</b>
            </>
          ) : (
            "No changes"
          )}
        </span>
        <button className="dk-btn" disabled={!changed} onClick={() => setRole(saved)}>
          Reset
        </button>
        <button
          className="dk-btn dk-btn--primary"
          disabled={!changed}
          onClick={() => {
            setSaved(role);
            toast.show(`Priya is now ${roleName(role) === "Admin" ? "an" : "a"} ${roleName(role)}`);
          }}
        >
          {changed ? `Make ${roleName(role)}` : "Save"}
        </button>
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Let Priya invite new teammates, then check what else she can now do.",
  height: 520,
};
