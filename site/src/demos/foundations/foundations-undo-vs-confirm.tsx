import "./foundations-undo-vs-confirm.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ISSUES, PEOPLE, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";

const PROJECT = "Atlas launch";
const TOAST_MS = 8000;

function ProjectMenu({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);
  return (
    <div className="uc-anchor" ref={ref}>
      <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Project actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="more-h" size={18} />
      </button>
      {open && (
        <div className="dk-menu uc-menu" role="menu">
          <button className="dk-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="edit" size={15} /> Rename
          </button>
          <button className="dk-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="archive" size={15} /> Archive
          </button>
          <div className="dk-menu__sep" />
          <button className="dk-menu__item dk-menu__item--danger" role="menuitem" onClick={() => { setOpen(false); onDelete(); }}>
            <Icon name="trash" size={15} /> Delete project…
          </button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────── Bad ─────────────────────────────── */

export function Bad() {
  const [tasks, setTasks] = useState<Issue[]>(ISSUES);
  const [pending, setPending] = useState<{ kind: "task"; issue: Issue } | { kind: "project" } | null>(null);
  const [confirms, setConfirms] = useState(0);
  const [lastGone, setLastGone] = useState<string | null>(null);
  const [projectGone, setProjectGone] = useState(false);

  const ok = () => {
    if (!pending) return;
    if (pending.kind === "task") {
      const key = pending.issue.key;
      setTasks((t) => t.filter((x) => x.key !== key));
      setLastGone(key);
    } else {
      setProjectGone(true);
      setTasks([]);
    }
    setConfirms((c) => c + 1);
    setPending(null);
  };

  return (
    <div className="uc-root" tabIndex={-1} onKeyDown={(e) => e.key === "Escape" && setPending(null)}>
      <div className="uc-head">
        <h3><span className="uc-proj" /> {PROJECT}</h3>
        <span className="dk-grow" />
        {!projectGone && <ProjectMenu onDelete={() => setPending({ kind: "project" })} />}
      </div>
      <div className="uc-list">
        {projectGone ? (
          <div className="uc-empty">
            <b>Project not found</b>
            <span>It may have been deleted.</span>
          </div>
        ) : (
          tasks.map((t) => (
            <div className="uc-row" key={t.key}>
              <span className="uc-key">{t.key}</span>
              <span className="uc-title">{t.title}</span>
              <Avatar id={t.assignee} size={20} />
              <button className="uc-del" aria-label={`Delete ${t.key}`} onClick={() => setPending({ kind: "task", issue: t })}>
                <Icon name="trash" size={15} />
              </button>
            </div>
          ))
        )}
      </div>
      {pending && (
        <div className="dk-backdrop">
          <div className="dk-dialog uc-dlg-bad" role="alertdialog" aria-labelledby="ucb-t" aria-describedby="ucb-d">
            <h3 id="ucb-t" style={{ fontSize: 15 }}>Delete item</h3>
            <p id="ucb-d">Are you sure you want to delete this item? This cannot be undone.</p>
            <div className="uc-dlg-actions">
              <button className="dk-btn" onClick={() => setPending(null)}>Cancel</button>
              <button className="dk-btn dk-btn--primary" autoFocus onClick={ok}>OK</button>
            </div>
          </div>
        </div>
      )}
      {!pending && projectGone && <Note tone="bad">Same dialog, same OK. The whole project — 10 tasks for 6 people — is gone, with no Trash to restore from.</Note>}
      {!pending && !projectGone && confirms >= 3 && (
        <Note tone="bad">{confirms} confirms in a row: OK is muscle memory now. Hit the wrong row? {lastGone} is gone for everyone, for good.</Note>
      )}
    </div>
  );
}

/* ─────────────────────────────── Good ────────────────────────────── */

interface Deleted { issue: Issue; index: number; at: number }
interface Toast { id: number; items: Deleted[]; project?: boolean }

export function Good() {
  const [tasks, setTasks] = useState<Issue[]>(ISSUES);
  const [trash, setTrash] = useState<Deleted[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showTrash, setShowTrash] = useState(false);
  const [dialog, setDialog] = useState<"project" | null>(null);
  const [projectItems, setProjectItems] = useState<Deleted[]>([]);
  const [typed, setTyped] = useState("");
  const [projectGone, setProjectGone] = useState(false);
  const [restored, setRestored] = useState<Set<string>>(new Set());
  const [undone, setUndone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const noteTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => { window.clearTimeout(timer.current); window.clearTimeout(noteTimer.current); }, []);

  const showToast = (items: Deleted[], project = false) => {
    window.clearTimeout(timer.current);
    setUndone(false);
    const id = Date.now();
    setToast({ id, items, project });
    timer.current = window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), TOAST_MS);
  };

  const softDelete = (keys: string[]) => {
    const items: Deleted[] = [];
    tasks.forEach((t, index) => {
      if (keys.includes(t.key)) items.push({ issue: t, index, at: Date.now() });
    });
    setTasks((ts) => ts.filter((t) => !keys.includes(t.key)));
    setTrash((tr) => [...items, ...tr]);
    setSelected(new Set());
    showToast(items);
  };

  const restore = (items: Deleted[]) => {
    const keys = items.map((d) => d.issue.key);
    setTasks((ts) => {
      const next = [...ts];
      [...items].sort((a, b) => a.index - b.index).forEach((d) => next.splice(Math.min(d.index, next.length), 0, d.issue));
      return next;
    });
    setTrash((tr) => tr.filter((d) => !keys.includes(d.issue.key)));
    setRestored(new Set(keys));
  };

  const undo = () => {
    if (!toast) return;
    if (toast.project) setProjectGone(false);
    restore(toast.items);
    setToast(null);
    setUndone(true);
    window.clearTimeout(timer.current);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setUndone(false), 3600);
  };

  const deleteProject = () => {
    const items = tasks.map((issue, index) => ({ issue, index, at: Date.now() }));
    setTrash((tr) => [...items, ...tr]);
    setProjectItems(items);
    setTasks([]);
    setSelected(new Set());
    setProjectGone(true);
    setDialog(null);
    setTyped("");
    showToast(items, true);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      if (dialog) setDialog(null);
      else if (showTrash) setShowTrash(false);
      else if (selected.size) setSelected(new Set());
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && toast) { e.preventDefault(); undo(); }
  };

  const toggle = (key: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });

  const toastText = toast
    ? toast.project
      ? `Project “${PROJECT}” moved to Trash`
      : toast.items.length === 1
        ? `${toast.items[0].issue.key} deleted for everyone`
        : `${toast.items.length} tasks deleted for everyone`
    : "";

  return (
    <div className="uc-root" tabIndex={-1} onKeyDown={onKey}>
      <div className="uc-head">
        <h3><span className="uc-proj" /> {PROJECT}</h3>
        <span className="dk-grow" />
        <button className="dk-btn dk-btn--ghost" aria-expanded={showTrash} onClick={() => setShowTrash((s) => !s)}>
          <Icon name="trash" size={15} /> Trash{trash.length ? ` · ${trash.length}` : ""}
        </button>
        {!projectGone && <ProjectMenu onDelete={() => { setTyped(""); setDialog("project"); }} />}
      </div>
      <div className="uc-list" role="list">
        {projectGone ? (
          <div className="uc-empty">
            <b>“{PROJECT}” is in Trash</b>
            <span>Restorable for 30 days by any admin.</span>
            <button className="dk-btn" onClick={() => { setProjectGone(false); restore(projectItems); setToast(null); }}>
              <Icon name="undo" size={14} /> Restore project
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="uc-empty"><b>No tasks</b><span>Deleted tasks are in Trash for 30 days.</span></div>
        ) : (
          tasks.map((t) => (
            <div className={`uc-row ${restored.has(t.key) ? "uc-row--back" : ""}`} key={t.key} role="listitem" data-selected={selected.has(t.key)}>
              <input type="checkbox" className="uc-check" checked={selected.has(t.key)} onChange={() => toggle(t.key)} aria-label={`Select ${t.key}`} />
              <span className="uc-key">{t.key}</span>
              <span className="uc-title">{t.title}</span>
              <Avatar id={t.assignee} size={20} />
              <button className="uc-del" aria-label={`Delete ${t.key}`} title="Delete" onClick={() => softDelete([t.key])}>
                <Icon name="trash" size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      {showTrash && (
        <aside className="uc-trash" aria-label="Trash">
          <div className="uc-trash__head">
            <b>Trash</b>
            <span className="dk-tiny dk-faint">Kept 30 days</span>
            <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close trash" onClick={() => setShowTrash(false)}>
              <Icon name="x" size={15} />
            </button>
          </div>
          <div className="uc-trash__list">
            {trash.length === 0 ? (
              <div className="uc-empty" style={{ padding: 24 }}><span>Nothing in Trash.</span></div>
            ) : (
              trash.map((d) => (
                <div className="uc-trash__row" key={d.issue.key}>
                  <span><span className="dk-faint">{d.issue.key}</span> {d.issue.title}</span>
                  <button className="dk-btn" onClick={() => { if (projectGone) setProjectGone(false); restore([d]); }}>Restore</button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {selected.size > 0 && !toast && (
        <div className="uc-bulk" role="toolbar" aria-label="Bulk actions">
          <span>{selected.size} selected</span>
          <button className="dk-btn dk-btn--danger" onClick={() => softDelete([...selected])}>
            <Icon name="trash" size={14} /> Delete
          </button>
          <button className="uc-bulk__x" aria-label="Clear selection" onClick={() => setSelected(new Set())}>
            <Icon name="x" size={14} />
          </button>
        </div>
      )}

      {toast && (
        <div className="dk-toast uc-toast" role="status" key={toast.id}>
          <Icon name="trash" size={15} />
          <span>{toastText}</span>
          <button className="uc-toast__undo" onClick={undo}>
            Undo <kbd>⌘Z</kbd>
          </button>
          <span className="uc-toast__bar" style={{ animationDuration: `${TOAST_MS}ms` }} />
        </div>
      )}

      {dialog && (
        <div className="dk-backdrop" onPointerDown={(e) => e.target === e.currentTarget && setDialog(null)}>
          <form
            className="dk-dialog uc-dlg-good"
            role="alertdialog"
            aria-labelledby="ucg-t"
            aria-describedby="ucg-d"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed.trim() === PROJECT) deleteProject();
            }}
          >
            <h3 id="ucg-t" style={{ fontSize: 15 }}>Delete project “{PROJECT}”?</h3>
            <div className="uc-impact" id="ucg-d">
              <div><Icon name="alert" size={14} /> Removes {tasks.length} tasks for all {PEOPLE.length} members of Halcyon Labs.</div>
              <div><Icon name="clock" size={14} /> Recoverable from Trash for 30 days.</div>
            </div>
            <label className="dk-field">
              <span className="dk-hint">
                Type <span className="dk-mono">{PROJECT}</span> to confirm
              </span>
              <input className="dk-input" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={PROJECT} spellCheck={false} />
            </label>
            <div className="uc-dlg-actions">
              <button type="button" className="dk-btn" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" className="dk-btn dk-btn--danger" disabled={typed.trim() !== PROJECT}>Delete project</button>
            </div>
          </form>
        </div>
      )}

      {undone && !toast && !dialog && <Note tone="good">Restored in place. Routine deletes cost one click and are always reversible.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  height: 460,
  hint: "Delete four or five tasks quickly. Then try deleting the whole project from the ⋯ menu.",
};
