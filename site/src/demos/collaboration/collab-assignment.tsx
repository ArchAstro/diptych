import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import "./collab-assignment.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ISSUES, ME, PEOPLE, person } from "../kit/data";
import type { DemoModule } from "../registry";

const KEYS = ["REL-142", "REL-136", "REL-133", "REL-121", "REL-139"];
const title = (k: string) => ISSUES.find((i) => i.key === k)!.title;
const first = (id: string) => person(id).name.split(" ")[0];

/** Offset (relative to the cell) that keeps a popover of height h inside the demo frame. */
function placeIn(el: HTMLElement, h: number): number {
  const cell = el.closest("td")!.getBoundingClientRect();
  const root = el.closest(".as-root")!.getBoundingClientRect();
  let top = cell.height + 2;
  if (cell.top + top + h > root.bottom - 8) top = root.bottom - 8 - h - cell.top;
  if (cell.top + top < root.top + 8) top = root.top + 8 - cell.top;
  return top;
}

/* Members popover shared by both versions */
function MembersButton({ deactivated, onDeactivate }: { deactivated: string[]; onDeactivate: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="as-rel">
      <button className="dk-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="users" size={15} /> Members
      </button>
      {open && (
        <div className="dk-menu as-members" role="menu">
          {PEOPLE.filter((p) => p.id !== ME.id).map((p) => {
            const off = deactivated.includes(p.id);
            return (
              <div key={p.id} className="as-member">
                <span className={off ? "as-off" : ""}>
                  <Avatar p={p} size={22} />
                </span>
                <span className="dk-grow dk-truncate">
                  {p.name}
                  <span className="dk-tiny dk-faint"> · {off ? "Deactivated" : p.role}</span>
                </span>
                {p.id === "sam" && !off && (
                  <button
                    className="dk-btn as-deact"
                    onClick={() => {
                      setOpen(false);
                      onDeactivate(p.id);
                    }}
                  >
                    Deactivate
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── BAD: free-text owner + 5-avatar assignees ────────────── */

const BAD_ROWS: Record<string, { owner: string; assignees: string[] }> = {
  "REL-142": { owner: "tomas?", assignees: ["tomas", "sam", "priya", "mina", "ada"] },
  "REL-136": { owner: "billing team", assignees: ["sam", "tomas", "ada", "priya", "leo"] },
  "REL-133": { owner: "Mina / Sam", assignees: ["mina", "sam", "priya", "tomas", "ada"] },
  "REL-121": { owner: "sam", assignees: ["sam", "mina", "tomas"] },
  "REL-139": { owner: "", assignees: ["priya", "sam", "leo", "ada", "mina"] },
};

export function Bad() {
  const [rows, setRows] = useState(BAD_ROWS);
  const [off, setOff] = useState<string[]>([]);
  const [picker, setPicker] = useState<string | null>(null);
  const [pickTop, setPickTop] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();
  const noted = useRef(false);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 5200);
    return () => window.clearTimeout(t);
  }, [note]);

  return (
    <div className="as-root">
      <header className="as-head">
        <b>Open issues</b>
        <span className="dk-faint dk-small">{KEYS.length}</span>
        <span className="dk-grow" />
        <MembersButton
          deactivated={off}
          onDeactivate={(id) => {
            setOff((o) => [...o, id]);
            toast.show(`${person(id).name} was deactivated`);
            setNote("Sam is still on 5 issues and named as owner on 2. Nobody was told, nothing was reassigned.");
          }}
        />
      </header>
      <div className="as-body">
        <table className="dk-table as-table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Owner</th>
              <th>Assignees</th>
            </tr>
          </thead>
          <tbody>
            {KEYS.map((k) => (
              <tr key={k}>
                <td className="as-issue">
                  <span className="dk-mono dk-faint">{k}</span> <span className="dk-truncate">{title(k)}</span>
                </td>
                <td>
                  <input
                    className="as-owner"
                    value={rows[k].owner}
                    placeholder="Owner"
                    aria-label={`Owner of ${k}`}
                    onChange={(e) => setRows((r) => ({ ...r, [k]: { ...r[k], owner: e.target.value } }))}
                    onBlur={() => {
                      if (noted.current) return;
                      noted.current = true;
                      setNote(`“${rows[k].owner || "(blank)"}” is just text. Nobody was notified and it can't be filtered.`);
                    }}
                  />
                </td>
                <td className="as-rel">
                  <button
                    className="as-stack"
                    onClick={(e) => {
                      setPickTop(placeIn(e.currentTarget, 200));
                      setPicker(picker === k ? null : k);
                    }}
                    aria-label="Edit assignees"
                  >
                    {rows[k].assignees.map((a) => (
                      <span key={a} className={off.includes(a) ? "as-off" : ""}>
                        <Avatar id={a} size={22} ring="#fff" />
                      </span>
                    ))}
                  </button>
                  {picker === k && (
                    <div className="dk-menu as-multimenu" style={{ top: pickTop }}>
                      {PEOPLE.map((p) => {
                        const on = rows[k].assignees.includes(p.id);
                        return (
                          <label key={p.id} className="dk-menu__item">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() =>
                                setRows((r) => ({
                                  ...r,
                                  [k]: {
                                    ...r[k],
                                    assignees: on ? r[k].assignees.filter((x) => x !== p.id) : [...r[k].assignees, p.id],
                                  },
                                }))
                              }
                            />
                            <Avatar p={p} size={18} /> {p.name}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {picker && <div className="as-scrim" onClick={() => setPicker(null)} />}
      {toast.node}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD: single assignee picker + subscribers + reassign-on-leave ── */

interface Row {
  assignee: string | null;
  subs: string[];
  flash?: number;
}
const GOOD_ROWS: Record<string, Row> = {
  "REL-142": { assignee: "tomas", subs: ["ada", "mina"] },
  "REL-136": { assignee: "sam", subs: ["tomas"] },
  "REL-133": { assignee: "mina", subs: ["sam", "priya"] },
  "REL-121": { assignee: "sam", subs: ["mina"] },
  "REL-139": { assignee: "sam", subs: ["priya", "leo"] },
};
const RECENT = ["tomas", "priya", "ada"];

function Picker({
  current,
  off,
  top,
  onPick,
  onClose,
}: {
  current: string | null;
  top: number;
  off: string[];
  onPick: (id: string | null) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  type Opt = { id: string | null; label: string; section: string; kbd?: string };
  const opts = useMemo<Opt[]>(() => {
    const live = PEOPLE.filter((p) => !off.includes(p.id));
    if (q.trim()) {
      return live
        .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
        .map((p) => ({ id: p.id, label: p.name, section: "Results" }));
    }
    return [
      { id: ME.id, label: "Assign to me", section: "", kbd: "I" },
      ...RECENT.filter((id) => !off.includes(id)).map((id) => ({ id, label: person(id).name, section: "Recent" })),
      ...live
        .filter((p) => p.id !== ME.id && !RECENT.includes(p.id))
        .map((p) => ({ id: p.id, label: p.name, section: "Everyone" })),
      { id: null, label: "No assignee", section: " " },
    ];
  }, [q, off]);

  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, opts.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (opts[active]) onPick(opts[active].id);
    } else if (e.key === "Escape") onClose();
  };

  let lastSection = "";
  return (
    <div className="dk-menu as-picker" style={{ top }} role="dialog" aria-label="Assign">
      <input
        className="as-picker__q"
        autoFocus
        placeholder="Assign to…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onKeyDown={key}
        role="combobox"
        aria-expanded
        aria-controls="as-picker-list"
      />
      <div role="listbox" id="as-picker-list" className="as-picker__list">
        {opts.length === 0 && <div className="dk-small dk-faint as-picker__empty">No one matches “{q}”</div>}
        {opts.map((o, i) => {
          const header = o.section && o.section !== lastSection ? o.section : null;
          lastSection = o.section;
          return (
            <div key={`${o.id}-${o.label}`}>
              {header && header.trim() ? <div className="as-picker__sec">{header}</div> : header ? <div className="dk-menu__sep" /> : null}
              <button
                role="option"
                aria-selected={i === active}
                data-active={i === active}
                className="dk-menu__item"
                onMouseEnter={() => setActive(i)}
                onClick={() => onPick(o.id)}
              >
                {o.id ? <Avatar id={o.id} size={18} /> : <span className="as-none" />}
                <span className="dk-grow dk-truncate">{o.label}</span>
                {o.id === current && <Icon name="check" size={14} />}
                {o.kbd && <span className="dk-menu__kbd as-kbd">{o.kbd}</span>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Good() {
  const [rows, setRows] = useState(GOOD_ROWS);
  const [off, setOff] = useState<string[]>([]);
  const [picker, setPicker] = useState<string | null>(null);
  const [pickTop, setPickTop] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [to, setTo] = useState("tomas");
  const toast = useToast(4200);
  const prev = useRef<Record<string, Row> | null>(null);

  const assign = (k: string, id: string | null) => {
    setPicker(null);
    if (rows[k].assignee === id) return;
    prev.current = rows;
    setRows((r) => ({ ...r, [k]: { ...r[k], assignee: id, flash: Date.now() } }));
    toast.show(
      <>
        {id ? (
          <>
            Assigned {k} to {id === ME.id ? "you" : first(id)}
            {id !== ME.id && <span className="as-toastsub"> · 1 inbox item sent</span>}
          </>
        ) : (
          <>Unassigned {k}</>
        )}
        <button
          onClick={() => {
            if (prev.current) setRows(prev.current);
            toast.hide();
          }}
        >
          Undo
        </button>
      </>,
    );
  };

  const samIssues = KEYS.filter((k) => rows[k].assignee === "sam");

  const finishLeave = (mode: "reassign" | "review") => {
    if (!leaving) return;
    const now = Date.now();
    setRows((r) => {
      const next = { ...r };
      for (const k of KEYS)
        if (next[k].assignee === leaving)
          next[k] = { ...next[k], assignee: mode === "reassign" ? to : null, flash: now, subs: next[k].subs.filter((s) => s !== leaving) };
        else next[k] = { ...next[k], subs: next[k].subs.filter((s) => s !== leaving) };
      return next;
    });
    setOff((o) => [...o, leaving]);
    toast.show(
      mode === "reassign"
        ? `Sam deactivated · ${samIssues.length} issues and 2 docs reassigned to ${first(to)}`
        : `Sam deactivated · ${samIssues.length} issues need an assignee`,
    );
    setLeaving(null);
  };

  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.tagName === "INPUT" || picker) return;
    if ((e.key === "i" || e.key === "I") && hover) {
      e.preventDefault();
      assign(hover, ME.id);
    }
  };

  return (
    <div className="as-root" tabIndex={-1} onKeyDown={onKey}>
      <header className="as-head">
        <b>Open issues</b>
        <span className="dk-faint dk-small">{KEYS.length}</span>
        <span className="dk-grow" />
        <MembersButton deactivated={off} onDeactivate={(id) => setLeaving(id)} />
      </header>
      <div className="as-body">
        <table className="dk-table as-table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Assignee</th>
              <th>Subscribers</th>
            </tr>
          </thead>
          <tbody>
            {KEYS.map((k) => {
              const r = rows[k];
              return (
                <tr
                  key={k}
                  onMouseEnter={() => setHover(k)}
                  onMouseLeave={() => setHover((h) => (h === k ? null : h))}
                  className={r.flash ? "as-flash" : ""}
                  data-flash={r.flash}
                >
                  <td className="as-issue">
                    <span className="dk-mono dk-faint">{k}</span> <span className="dk-truncate">{title(k)}</span>
                  </td>
                  <td className="as-rel">
                    <button
                      key={r.flash}
                      className={`as-assignee ${r.assignee ? "" : "is-empty"} ${r.flash ? "as-pulse" : ""}`}
                      aria-haspopup="dialog"
                      aria-expanded={picker === k}
                      onClick={(e) => {
                        setPickTop(placeIn(e.currentTarget, 262));
                        setPicker(picker === k ? null : k);
                      }}
                    >
                      {r.assignee ? (
                        <>
                          <Avatar id={r.assignee} size={20} />
                          <span className="dk-truncate">{r.assignee === ME.id ? "You" : first(r.assignee)}</span>
                        </>
                      ) : (
                        <>
                          <span className="as-none" />
                          <span>{off.length ? "Needs assignee" : "Assign"}</span>
                        </>
                      )}
                    </button>
                    {picker === k && (
                      <Picker current={r.assignee} off={off} top={pickTop} onPick={(id) => assign(k, id)} onClose={() => setPicker(null)} />
                    )}
                  </td>
                  <td>
                    <span className="as-subs" title={r.subs.map((s) => person(s).name).join(", ")}>
                      <Icon name="eye" size={14} />
                      {r.subs.map((s) => (
                        <Avatar key={s} id={s} size={18} ring="#fff" />
                      ))}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="dk-tiny dk-faint as-tip">
          Tip: hover a row and press <kbd className="as-kbd">I</kbd> to assign it to yourself.
        </p>
      </div>
      {picker && <div className="as-scrim" onClick={() => setPicker(null)} />}
      {leaving && (
        <div className="dk-backdrop" onClick={() => setLeaving(null)}>
          <div className="dk-dialog" role="dialog" aria-labelledby="as-leave-h" onClick={(e) => e.stopPropagation()}>
            <div className="dk-row">
              <Avatar id={leaving} size={32} />
              <div>
                <h3 id="as-leave-h">Deactivate {person(leaving).name}?</h3>
                <div className="dk-small dk-muted">
                  {first(leaving)} owns <b>{samIssues.length} open issues</b> and <b>2 docs</b>.
                </div>
              </div>
            </div>
            <div className="as-leavelist">
              {samIssues.map((k) => (
                <div key={k} className="dk-small dk-truncate">
                  <span className="dk-mono dk-faint">{k}</span> {title(k)}
                </div>
              ))}
            </div>
            <label className="dk-field">
              <span className="dk-label">Reassign everything to</span>
              <select className="dk-input" value={to} onChange={(e) => setTo(e.target.value)}>
                {PEOPLE.filter((p) => p.id !== leaving && !off.includes(p.id)).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => finishLeave("review")}>
                Review individually
              </button>
              <button className="dk-btn dk-btn--primary" onClick={() => finishLeave("reassign")}>
                Reassign to {first(to)}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Work out who owns each issue, then deactivate Sam from Members.",
  height: 440,
};
