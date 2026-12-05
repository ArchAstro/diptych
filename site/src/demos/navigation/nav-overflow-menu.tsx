import { useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type ReactNode } from "react";
import "./nav-overflow-menu.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

type Role = Person["role"];
interface Member extends Person {
  team: string;
  active: string;
}
const TEAMS = ["Leadership", "Platform", "Platform", "Mobile", "Design", "Billing"];
const ACTIVE = ["2h ago", "Just now", "Yesterday", "5m ago", "Invited", "3d ago"];
const SEED: Member[] = PEOPLE.map((p, i) => ({ ...p, team: TEAMS[i], active: ACTIVE[i] }));

function PointerToggle({ touch, setTouch }: { touch: boolean; setTouch: (t: boolean) => void }) {
  return (
    <div className="ovf-seg" role="radiogroup" aria-label="Simulated pointer">
      <button role="radio" aria-checked={!touch} onClick={() => setTouch(false)}>
        Mouse
      </button>
      <button role="radio" aria-checked={touch} onClick={() => setTouch(true)}>
        Touch
      </button>
    </div>
  );
}

function Header({ touch, setTouch, count }: { touch: boolean; setTouch: (t: boolean) => void; count: number }) {
  return (
    <div className="ovf-head">
      <div className="dk-grow">
        <h3>Members</h3>
        <span className="dk-small dk-muted">{count} people in Halcyon Labs</span>
      </div>
      <PointerToggle touch={touch} setTouch={setTouch} />
    </div>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

const BAD_ITEMS = ["Assign to team", "Copy invite link", "Export all members (CSV)", "Workspace settings", "Edit", "Deactivate"];

export function Bad() {
  const [touch, setTouch] = useState(false);
  const [menu, setMenu] = useState<{ id: string; top: number } | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".ovf-badmenu")) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  return (
    <div className={`ovf-root ovf-bad${touch ? " is-touch" : ""}`} ref={rootRef}>
      <Header touch={touch} setTouch={(t) => { setTouch(t); setMenu(null); setNote(t ? "Touch: there's no hover, so the gear never appears. Tap a row — nothing." : null); }} count={SEED.length} />
      <div className="ovf-tablewrap">
        <table className="dk-table ovf-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Team</th>
              <th>Last active</th>
              <th style={{ width: 28 }} />
            </tr>
          </thead>
          <tbody>
            {SEED.map((m) => (
              <tr
                key={m.id}
                className={menu?.id === m.id ? "is-open" : undefined}
                onClick={() => touch && setNote("Tapped the row. No hover on touch, so no gear and no actions.")}
              >
                <td>
                  <div className="dk-row">
                    <Avatar p={m} size={22} />
                    <span className="dk-truncate">{m.name}</span>
                  </div>
                </td>
                <td className="dk-muted">{m.role}</td>
                <td className="dk-muted">{m.team}</td>
                <td className="dk-muted">{m.active}</td>
                <td className="ovf-gearcell">
                  <button
                    className="ovf-gear"
                    tabIndex={-1}
                    onClick={(e) => {
                      if (touch) return;
                      const root = rootRef.current!.getBoundingClientRect();
                      const r = e.currentTarget.getBoundingClientRect();
                      let top = r.bottom - root.top + 2;
                      if (top + 210 > root.height) top = r.top - root.top - 210;
                      setMenu({ id: m.id, top });
                      if (!note) setNote("Edit is 5th, mixed in with workspace-wide actions like Export all and Workspace settings.");
                    }}
                  >
                    <Icon name="settings" size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {menu && (
        <div className="dk-menu ovf-badmenu" style={{ top: menu.top, right: 6, transformOrigin: "top right" }}>
          {BAD_ITEMS.map((it) => (
            <button
              key={it}
              className="dk-menu__item"
              onClick={() => {
                const who = SEED.find((m) => m.id === menu.id)!;
                setMenu(null);
                toast.show(it === "Export all members (CSV)" ? "Exporting all 6 members… (you clicked a row menu)" : it === "Workspace settings" ? "Left the Members page" : `${it}: ${who.name}`);
              }}
            >
              {it}
            </button>
          ))}
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

interface MenuState {
  id: string;
  x: number;
  y: number;
  origin: string;
  returnTo: HTMLElement | null;
}
const MENU_W = 212;
const MENU_H = 150;

function MemberMenu({
  state,
  member,
  onClose,
  onAction,
}: {
  state: MenuState;
  member: Member;
  onClose: (restore: boolean) => void;
  onAction: (a: "role" | "resend" | "copy" | "remove") => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
    const out = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) closeRef.current(false);
    };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [state.id, state.x, state.y]);

  const onKey = (e: RKeyboardEvent) => {
    const items = Array.from(ref.current!.querySelectorAll<HTMLElement>("[role=menuitem]"));
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => items[(n + items.length) % items.length].focus();
    if (e.key === "ArrowDown") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); go(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(items.length - 1); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(true); }
    else if (e.key === "Tab") { e.preventDefault(); onClose(true); }
  };

  const item = (key: "role" | "resend" | "copy" | "remove", icon: string, label: string, danger = false) => (
    <button role="menuitem" tabIndex={-1} className={`dk-menu__item${danger ? " dk-menu__item--danger" : ""}`} onClick={() => onAction(key)}>
      <Icon name={icon} size={15} /> {label}
    </button>
  );
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={`Actions for ${member.name}`}
      className="dk-menu ovf-menu"
      style={{ left: state.x, top: state.y, width: MENU_W, transformOrigin: state.origin }}
      onKeyDown={onKey}
    >
      {item("role", "edit", "Edit role…")}
      {item("resend", "send", "Resend invite")}
      {item("copy", "copy", "Copy email")}
      <div className="dk-menu__sep" role="separator" />
      {item("remove", "trash", "Remove from workspace", true)}
    </div>
  );
}

export function Good() {
  const [touch, setTouch] = useState(false);
  const [members, setMembers] = useState<Member[]>(SEED);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [editing, setEditing] = useState<Member | null>(null);
  const [draftRole, setDraftRole] = useState<Role>("Member");
  const [removing, setRemoving] = useState<Member | null>(null);
  const [note, setNote] = useState<ReactNode>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const place = (id: string, px: number, py: number, returnTo: HTMLElement | null, alignRight: boolean) => {
    const root = rootRef.current!.getBoundingClientRect();
    let x = px - root.left - (alignRight ? MENU_W : 0);
    let y = py - root.top;
    let origin = alignRight ? "top right" : "top left";
    x = Math.max(6, Math.min(x, root.width - MENU_W - 6));
    if (y + MENU_H > root.height - 6) {
      y = Math.max(6, y - MENU_H - (alignRight ? 36 : 0));
      origin = origin.replace("top", "bottom");
    }
    setMenu({ id, x, y, origin, returnTo });
  };

  const openFromButton = (m: Member, btn: HTMLElement, returnTo: HTMLElement = btn) => {
    const r = btn.getBoundingClientRect();
    place(m.id, r.right, r.bottom + 4, returnTo, true);
  };

  const closeMenu = (restore: boolean) => {
    if (restore) menu?.returnTo?.focus({ preventScroll: true });
    setMenu(null);
  };

  const onAction = (m: Member, a: "role" | "resend" | "copy" | "remove") => {
    setMenu(null);
    if (a === "role") {
      setDraftRole(m.role);
      setEditing(m);
    } else if (a === "resend") toast.show(`Invite resent to ${m.email}`);
    else if (a === "copy") toast.show(<>Copied <span className="dk-mono">{m.email}</span></>);
    else setRemoving(m);
  };

  const menuMember = menu ? members.find((m) => m.id === menu.id) : undefined;

  return (
    <div className={`ovf-root ovf-good${touch ? " is-touch" : ""}`} ref={rootRef}>
      <Header touch={touch} setTouch={(t) => { setTouch(t); setNote(t ? "Same layout on touch: Edit and ⋯ are always visible, 32px targets." : null); }} count={members.length} />
      <div className="ovf-tablewrap">
        <table className="dk-table ovf-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th className="ovf-hide-sm">Last active</th>
              <th style={{ width: 108 }}>
                <span className="ovf-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr
                key={m.id}
                tabIndex={0}
                aria-label={`${m.name}, ${m.role}`}
                className={menu?.id === m.id ? "is-open" : undefined}
                onContextMenu={(e: RMouseEvent) => {
                  e.preventDefault();
                  place(m.id, e.clientX, e.clientY, e.currentTarget as HTMLElement, false);
                  setNote("Right-click opens the same menu as ⋯.");
                }}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
                    e.preventDefault();
                    const btn = e.currentTarget.querySelector<HTMLElement>(".ovf-kebab")!;
                    openFromButton(m, btn, e.currentTarget as HTMLElement);
                    setNote("Shift+F10 / Menu key opens it from the keyboard.");
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    setDraftRole(m.role);
                    setEditing(m);
                  }
                }}
              >
                <td>
                  <div className="dk-row">
                    <Avatar p={m} size={24} />
                    <div className="ovf-who">
                      <span className="dk-truncate">{m.name}</span>
                      <span className="dk-faint dk-tiny dk-truncate">{m.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`dk-badge${m.role === "Admin" || m.role === "Owner" ? " dk-badge--accent" : ""}`}>{m.role}</span>
                </td>
                <td className="dk-muted ovf-hide-sm">{m.active}</td>
                <td className="ovf-actcell">
                  <div className="ovf-actions">
                    <button
                      className="dk-btn ovf-edit"
                      onClick={() => {
                        setDraftRole(m.role);
                        setEditing(m);
                      }}
                    >
                      Edit
                    </button>
                    <span className="ovf-tipwrap">
                      <button
                        className="dk-btn dk-btn--ghost dk-btn--icon ovf-kebab"
                        aria-label={`Member actions for ${m.name}`}
                        aria-haspopup="menu"
                        aria-expanded={menu?.id === m.id}
                        onClick={(e) => (menu?.id === m.id ? setMenu(null) : openFromButton(m, e.currentTarget))}
                        onMouseDown={(e) => menu?.id === m.id && e.stopPropagation()}
                      >
                        <Icon name="more-h" size={18} stroke={2.2} />
                      </button>
                      <span className="ovf-tip" role="tooltip">Member actions</span>
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {menu && menuMember && <MemberMenu state={menu} member={menuMember} onClose={closeMenu} onAction={(a) => onAction(menuMember, a)} />}

      {editing && (
        <div className="dk-backdrop" onMouseDown={() => setEditing(null)}>
          <form
            className="dk-dialog"
            role="dialog"
            aria-label={`Edit ${editing.name}`}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
            onSubmit={(e) => {
              e.preventDefault();
              setMembers((ms) => ms.map((x) => (x.id === editing.id ? { ...x, role: draftRole } : x)));
              toast.show(`${editing.name} is now ${draftRole}`);
              setEditing(null);
            }}
          >
            <div className="dk-row">
              <Avatar p={editing} size={32} />
              <div>
                <h3>{editing.name}</h3>
                <span className="dk-small dk-muted">{editing.email}</span>
              </div>
            </div>
            <label className="dk-field">
              <span className="dk-label">Role</span>
              <select className="dk-input" value={draftRole} autoFocus onChange={(e) => setDraftRole(e.target.value as Role)}>
                <option>Admin</option>
                <option>Member</option>
                <option>Guest</option>
              </select>
            </label>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="dk-btn" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="dk-btn dk-btn--primary">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {removing && (
        <div className="dk-backdrop" onMouseDown={() => setRemoving(null)}>
          <div
            className="dk-dialog"
            role="alertdialog"
            aria-label="Remove member"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setRemoving(null)}
          >
            <h3>Remove {removing.name}?</h3>
            <p className="dk-muted">They lose access to Halcyon Labs immediately. Their issues stay assigned to them.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" autoFocus onClick={() => setRemoving(null)}>
                Cancel
              </button>
              <button
                className="dk-btn dk-btn--danger"
                onClick={() => {
                  const gone = removing;
                  const at = members.findIndex((x) => x.id === gone.id);
                  setMembers((ms) => ms.filter((x) => x.id !== gone.id));
                  setRemoving(null);
                  toast.show(
                    <>
                      {gone.name} removed
                      <button
                        onClick={() => {
                          setMembers((ms) => [...ms.slice(0, at), gone, ...ms.slice(at)]);
                          toast.hide();
                        }}
                      >
                        Undo
                      </button>
                    </>,
                  );
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find how to change Priya's role. Then switch the pointer to Touch and try again.",
  height: 440,
};
