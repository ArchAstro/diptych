import "./forms-unsaved-changes.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { AppShell, Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";

interface Settings { description: string; assignee: string; policy: string }

const INITIAL: Settings = {
  description:
    "Billing v2 replaces the legacy invoicing service with usage-based plans, proration and dunning. Scope covers the invoice PDF, plan changes mid-cycle and failed-payment emails.",
  assignee: "tomas",
  policy: "warn",
};

const FIELD_NAMES: Record<keyof Settings, string> = { description: "Description", assignee: "Default assignee", policy: "Due-date policy" };

type Page = "overview" | "members" | "settings";

function Side({ page, go }: { page: Page; go: (p: Page) => void }) {
  const items: { id: Page; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "home" },
    { id: "members", label: "Members", icon: "users" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
  return (
    <>
      <div className="fuc-proj"><span className="fuc-proj__dot" /> Billing v2</div>
      {items.map((it) => (
        <button key={it.id} className="dk-navitem" aria-current={page === it.id ? "page" : undefined} onClick={() => go(it.id)}>
          <Icon name={it.icon} size={16} /> {it.label}
        </button>
      ))}
    </>
  );
}

function Members() {
  return (
    <div className="fuc-page">
      <h2 className="fuc-h">Members</h2>
      <p className="dk-muted dk-small fuc-sub">6 people have access to Billing v2.</p>
      <div className="fuc-members">
        {PEOPLE.map((p) => (
          <div key={p.id} className="fuc-member">
            <Avatar p={p} size={26} />
            <div className="dk-grow">
              <div style={{ fontWeight: 500 }}>{p.name}</div>
              <div className="dk-tiny dk-faint">{p.email}</div>
            </div>
            <span className="dk-badge">{p.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Overview() {
  return (
    <div className="fuc-page">
      <h2 className="fuc-h">Overview</h2>
      <p className="dk-muted dk-small fuc-sub">12 open issues · 4 in progress · due 19 Dec</p>
    </div>
  );
}

function Fields({ v, set }: { v: Settings; set: (patch: Partial<Settings>) => void }) {
  return (
    <>
      <div className="dk-field">
        <label className="dk-label" htmlFor="fuc-desc">Description</label>
        <textarea id="fuc-desc" className="dk-input fuc-textarea" rows={5} value={v.description} onChange={(e) => set({ description: e.target.value })} />
      </div>
      <div className="dk-field">
        <label className="dk-label" htmlFor="fuc-asg">Default assignee</label>
        <select id="fuc-asg" className="dk-input" value={v.assignee} onChange={(e) => set({ assignee: e.target.value })}>
          {PEOPLE.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div className="dk-field">
        <label className="dk-label" htmlFor="fuc-pol">Due-date policy</label>
        <select id="fuc-pol" className="dk-input" value={v.policy} onChange={(e) => set({ policy: e.target.value })}>
          <option value="none">No due dates</option>
          <option value="warn">Warn when overdue</option>
          <option value="block">Block closing overdue issues</option>
        </select>
      </div>
    </>
  );
}

/* ── Bad ──────────────────────────────────────────────────── */

function BadSettings({ saved, onSave, onEdit }: { saved: Settings; onSave: (s: Settings) => void; onEdit: (dirty: boolean) => void }) {
  const [v, setV] = useState<Settings>(saved);
  const toast = useToast();
  return (
    <div className="fuc-page">
      <h2 className="fuc-h">Project settings</h2>
      <p className="dk-muted dk-small fuc-sub">Billing v2</p>
      <div className="fuc-form">
        <Fields
          v={v}
          set={(p) => {
            const next = { ...v, ...p };
            setV(next);
            onEdit(JSON.stringify(next) !== JSON.stringify(saved));
          }}
        />
        <div className="fuc-bottom">
          <button
            className="dk-btn dk-btn--primary"
            onClick={() => {
              onSave(v);
              onEdit(false);
              toast.show("Settings saved");
            }}
          >
            Save
          </button>
        </div>
      </div>
      {toast.node}
    </div>
  );
}

export function Bad() {
  const [page, setPage] = useState<Page>("settings");
  const [saved, setSaved] = useState<Settings>(INITIAL);
  const dirty = useRef(false);
  const [lost, setLost] = useState(false);

  const go = (p: Page) => {
    if (p === page) return;
    if (page === "settings" && dirty.current) setLost(true);
    if (p === "settings") dirty.current = false;
    setPage(p);
  };

  return (
    <AppShell sidebar={<Side page={page} go={go} />}>
      <div className="fuc-body">
        {page === "settings" && <BadSettings saved={saved} onSave={setSaved} onEdit={(d) => (dirty.current = d)} />}
        {page === "members" && <Members />}
        {page === "overview" && <Overview />}
      </div>
      {lost && page === "settings" && <Note tone="bad">Your edits are gone. The page left without a word and nothing marked it as unsaved.</Note>}
    </AppShell>
  );
}

/* ── Good ─────────────────────────────────────────────────── */

const fmtTime = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

interface Draft { v: Settings; at: Date }

function changedFields(a: Settings, b: Settings) {
  return (Object.keys(FIELD_NAMES) as (keyof Settings)[]).filter((k) => a[k] !== b[k]);
}

function listWords(xs: string[]) {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

export function Good() {
  const [page, setPage] = useState<Page>("settings");
  const [saved, setSaved] = useState<Settings>(INITIAL);
  const [v, setV] = useState<Settings>(INITIAL);
  // Stands in for localStorage: survives the simulated reload below.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [offerRestore, setOfferRestore] = useState<Draft | null>(null);
  const [pending, setPending] = useState<Page | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const toast = useToast();
  const keepRef = useRef<HTMLButtonElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const changed = changedFields(v, saved);
  const dirty = changed.length > 0;

  // Write-through draft, like a debounced localStorage save.
  useEffect(() => {
    if (!dirty) return;
    const id = window.setTimeout(() => setDraft({ v, at: new Date() }), 400);
    return () => window.clearTimeout(id);
  }, [v, dirty]);

  useEffect(() => {
    if (pending) keepRef.current?.focus();
  }, [pending]);

  const go = (p: Page) => {
    if (p === page) return;
    if (page === "settings" && dirty) {
      setPending(p);
      return;
    }
    setPage(p);
  };

  const save = (then?: () => void) => {
    setSaving(true);
    t.current = window.setTimeout(() => {
      setSaved(v);
      setDraft(null);
      setSaving(false);
      toast.show(<><Icon name="check" size={16} /> Settings saved</>);
      then?.();
    }, 700);
  };

  const discard = () => {
    setV(saved);
    setDraft(null);
  };

  const reload = () => {
    // Simulates closing the tab / a crash: in-memory edits vanish, the draft survives.
    setPending(null);
    setOfferRestore(draft && changedFields(draft.v, saved).length ? draft : null);
    setV(saved);
    setPage("settings");
    setReloadKey((k) => k + 1);
  };

  const dialogKeys = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setPending(null);
    }
    if (e.key === "Tab") {
      const btns = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("button"));
      const i = btns.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.shiftKey ? (i <= 0 ? btns.length - 1 : i - 1) : (i + 1) % btns.length;
      e.preventDefault();
      btns[next]?.focus();
    }
  };

  const header = (
    <>
      <span className="dk-faint dk-small">Billing v2</span>
      <Icon name="chevron-right" size={13} className="dk-faint" />
      <span className="dk-small" style={{ fontWeight: 500 }}>{page === "settings" ? "Settings" : page === "members" ? "Members" : "Overview"}</span>
      <span className="dk-grow" />
      <button className="dk-btn dk-btn--ghost fuc-reload" onClick={reload} title="Simulates closing and reopening the tab">
        <Icon name="refresh" size={14} /> Reload tab
      </button>
    </>
  );

  return (
    <AppShell sidebar={<Side page={page} go={go} />} header={header}>
      <div className="fuc-body" key={reloadKey}>
        {page === "settings" && (
          <div className="fuc-page fuc-page--good">
            {offerRestore && (
              <div className="fuc-restore" role="status">
                <Icon name="clock" size={16} />
                <span className="dk-grow">Restore unsaved draft from {fmtTime(offerRestore.at)}?</span>
                <button
                  className="dk-btn"
                  onClick={() => {
                    setV(offerRestore.v);
                    setOfferRestore(null);
                  }}
                >
                  Restore
                </button>
                <button
                  className="dk-btn dk-btn--ghost"
                  onClick={() => {
                    setOfferRestore(null);
                    setDraft(null);
                  }}
                >
                  Dismiss
                </button>
              </div>
            )}
            <h2 className="fuc-h">Project settings</h2>
            <p className="dk-muted dk-small fuc-sub">Billing v2</p>
            <div className="fuc-form">
              <Fields v={v} set={(p) => setV((cur) => ({ ...cur, ...p }))} />
            </div>
          </div>
        )}
        {page === "members" && <Members />}
        {page === "overview" && <Overview />}
      </div>

      {page === "settings" && dirty && (
        <div className="fuc-bar" role="region" aria-label="Unsaved changes">
          <span className="fuc-bar__dot" aria-hidden />
          <span className="dk-grow">Unsaved changes</span>
          <button className="dk-btn dk-btn--ghost" onClick={discard} disabled={saving}>Discard</button>
          <button className="dk-btn dk-btn--primary" onClick={() => save()} aria-disabled={saving || undefined}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}

      {pending && (
        <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setPending(null)}>
          <div className="dk-dialog" role="alertdialog" aria-modal="true" aria-labelledby="fuc-dlg-t" aria-describedby="fuc-dlg-d" onKeyDown={dialogKeys}>
            <h3 id="fuc-dlg-t" className="fuc-dlg-title">Leave without saving?</h3>
            <p id="fuc-dlg-d" className="dk-muted">
              Your changes to {listWords(changed.map((k) => FIELD_NAMES[k]))} will be lost.
            </p>
            <div className="fuc-dlg-actions">
              <button
                className="dk-btn"
                onClick={() => {
                  const to = pending;
                  discard();
                  setPending(null);
                  setPage(to);
                }}
              >
                Discard changes
              </button>
              <span className="dk-grow" />
              <button
                className="dk-btn"
                aria-disabled={saving || undefined}
                onClick={() => {
                  const to = pending;
                  save(() => {
                    setPending(null);
                    setPage(to);
                  });
                }}
              >
                {saving ? "Saving…" : "Save and leave"}
              </button>
              <button ref={keepRef} className="dk-btn dk-btn--primary" onClick={() => setPending(null)}>
                Keep editing
              </button>
            </div>
          </div>
        </div>
      )}
      {toast.node}
    </AppShell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Edit the description, then click Members in the sidebar. In Good, also try Reload tab.",
  height: 500,
};
