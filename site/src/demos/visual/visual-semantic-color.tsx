import { useEffect, useId, useRef, useState } from "react";
import "./visual-semantic-color.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { VisControls, VisToggle } from "./vis-shared";

type Role = "Admin" | "Editor" | "Viewer";
type MStatus = "Active" | "Pending" | "Suspended";
interface Member {
  p: Person;
  role: Role;
  status: MStatus;
}
const MEMBERS: Member[] = [
  { p: PEOPLE[0], role: "Admin", status: "Active" },
  { p: PEOPLE[1], role: "Admin", status: "Active" },
  { p: PEOPLE[2], role: "Editor", status: "Active" },
  { p: PEOPLE[3], role: "Editor", status: "Pending" },
  { p: PEOPLE[4], role: "Viewer", status: "Suspended" },
  { p: PEOPLE[5], role: "Editor", status: "Pending" },
];

/** Inline SVG filter (Machado 2009 deuteranopia) so the visitor can see what color-only status loses. */
function useCvd() {
  const id = useId().replace(/:/g, "");
  const [on, setOn] = useState(false);
  const defs = (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id={`cvd${id}`} colorInterpolationFilters="linearRGB">
        <feColorMatrix
          type="matrix"
          values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
        />
      </filter>
    </svg>
  );
  return {
    on,
    style: on ? { filter: `url(#cvd${id})` } : undefined,
    defs,
    controls: (
      <VisControls>
        <VisToggle on={on} onChange={setOn}>
          Deuteranopia
        </VisToggle>
      </VisControls>
    ),
  };
}

/* ─────────────── Bad ─────────────── */
const BAD_ROLE: Record<Role, string> = { Admin: "#ff1f8f", Editor: "#84cc16", Viewer: "#06c8e8" };
const BAD_STATUS: Record<MStatus, string> = { Active: "#16a34a", Pending: "#eab308", Suspended: "#dc2626" };

export function Bad() {
  const cvd = useCvd();
  const toast = useToast();
  const [rows, setRows] = useState(MEMBERS);
  const [checked, setChecked] = useState<string[]>(["leo"]);
  const [removed, setRemoved] = useState<string | null>(null);
  const remove = () => {
    if (!checked.length) return;
    const names = rows.filter((r) => checked.includes(r.p.id)).map((r) => r.p.name);
    setRows((rs) => rs.filter((r) => !checked.includes(r.p.id)));
    setChecked([]);
    setRemoved(names.join(", "));
  };
  return (
    <div className="vsc-root vsc-bad">
      {cvd.defs}
      <div className="vsc-body" style={cvd.style}>
        <div className="vsc-toolbar">
          <h2>Members</h2>
          <div className="vsc-actions">
            <button className="vsc-bad-btn">Filter</button>
            <button className="vsc-bad-btn">Export</button>
            <button className="vsc-bad-btn" onClick={remove}>
              Remove member
            </button>
            <button className="vsc-bad-btn" onClick={() => toast.show("Invite sent")}>
              Invite
            </button>
          </div>
        </div>
        <table className="dk-table vsc-table">
          <thead>
            <tr>
              <th style={{ width: 28 }} />
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.p.id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select ${m.p.name}`}
                    checked={checked.includes(m.p.id)}
                    onChange={() => setChecked((c) => (c.includes(m.p.id) ? c.filter((x) => x !== m.p.id) : [...c, m.p.id]))}
                  />
                </td>
                <td>
                  <span className="dk-row">
                    <Avatar p={m.p} size={22} /> {m.p.name}
                  </span>
                </td>
                <td>
                  <span className="vsc-bad-role" style={{ background: BAD_ROLE[m.role] }}>
                    {m.role}
                  </span>
                </td>
                <td style={{ color: BAD_STATUS[m.status], fontWeight: 600 }}>{m.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {removed && <Note tone="bad">Removed {removed}. “Remove member” wore the same purple as Invite, right beside it, and never asked.</Note>}
      {cvd.on && !removed && <Note tone="bad">With deuteranopia, Active and Suspended are the same olive. Status was color only.</Note>}
      {toast.node}
      {cvd.controls}
    </div>
  );
}

/* ─────────────── Good ─────────────── */
const STATUS_ICON: Record<MStatus, string> = { Active: "check", Pending: "clock", Suspended: "x" };

export function Good() {
  const cvd = useCvd();
  const toast = useToast(5000);
  const [rows, setRows] = useState(MEMBERS);
  const [menu, setMenu] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Member | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".vsc-menu") && !t.closest(".vsc-more")) setMenu(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const doRemove = (m: Member) => {
    const idx = rows.findIndex((r) => r.p.id === m.p.id);
    setRows((rs) => rs.filter((r) => r.p.id !== m.p.id));
    setConfirm(null);
    toast.show(
      <>
        Removed {m.p.name}
        <button
          onClick={() => {
            setRows((rs) => {
              const next = [...rs];
              next.splice(idx, 0, m);
              return next;
            });
            toast.hide();
          }}
        >
          Undo
        </button>
      </>,
    );
  };

  return (
    <div
      className="vsc-root vsc-good"
      ref={rootRef}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (confirm) setConfirm(null);
          else setMenu(null);
        }
      }}
    >
      {cvd.defs}
      <div className="vsc-body" style={cvd.style}>
        <div className="vsc-toolbar">
          <h2>Members</h2>
          <div className="vsc-actions">
            <button className="dk-btn dk-btn--ghost">
              <Icon name="filter" size={15} /> Filter
            </button>
            <button className="dk-btn dk-btn--ghost">
              <Icon name="download" size={15} /> Export
            </button>
            <button className="dk-btn dk-btn--primary" onClick={() => toast.show("Invite link copied: halcyon.relay.test/join")}>
              <Icon name="plus" size={15} stroke={2} /> Invite member
            </button>
          </div>
        </div>
        <table className="dk-table vsc-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th style={{ width: 40 }}>
                <span className="vsc-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.p.id}>
                <td>
                  <span className="dk-row">
                    <Avatar p={m.p} size={22} /> {m.p.name}
                  </span>
                </td>
                <td>
                  <span className="dk-badge">{m.role}</span>
                </td>
                <td>
                  <span className={`vsc-status vsc-status--${m.status.toLowerCase()}`}>
                    <Icon name={STATUS_ICON[m.status]} size={12} stroke={2.2} />
                    {m.status}
                  </span>
                </td>
                <td className="vsc-cell-menu">
                  <button
                    className="dk-btn dk-btn--ghost dk-btn--icon vsc-more"
                    aria-label={`Actions for ${m.p.name}`}
                    aria-haspopup="menu"
                    aria-expanded={menu === m.p.id}
                    onClick={() => setMenu((x) => (x === m.p.id ? null : m.p.id))}
                  >
                    <Icon name="more-h" size={16} stroke={2.4} />
                  </button>
                  {menu === m.p.id && (
                    <div className="dk-menu vsc-menu" role="menu">
                      <button className="dk-menu__item" role="menuitem" onClick={() => setMenu(null)}>
                        <Icon name="user" size={15} /> Change role
                      </button>
                      <button className="dk-menu__item" role="menuitem" onClick={() => setMenu(null)}>
                        <Icon name="send" size={15} /> Resend invite
                      </button>
                      <div className="dk-menu__sep" />
                      <button
                        className="dk-menu__item dk-menu__item--danger"
                        role="menuitem"
                        onClick={() => {
                          setMenu(null);
                          setConfirm(m);
                        }}
                      >
                        <Icon name="trash" size={15} /> Remove member…
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {confirm && (
        <div className="dk-backdrop" onClick={() => setConfirm(null)}>
          <div className="dk-dialog" role="alertdialog" aria-labelledby="vsc-dlg-t" onClick={(e) => e.stopPropagation()}>
            <h3 id="vsc-dlg-t">Remove {confirm.p.name}?</h3>
            <p className="dk-muted">They lose access to Halcyon Labs right away. Their issues stay assigned.</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" autoFocus onClick={() => setConfirm(null)}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--danger" onClick={() => doRemove(confirm)}>
                Remove member
              </button>
            </div>
          </div>
        </div>
      )}
      {cvd.on && <Note tone="good">Still readable: every status carries an icon and a word, not just a hue.</Note>}
      {toast.node}
      {cvd.controls}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find the main action in each, then try to remove Leo. Flip Deuteranopia to check the statuses.",
  height: 460,
};
