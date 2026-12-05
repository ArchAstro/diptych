import "./forms-toggle-vs-checkbox.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../kit/Icon";
import { AppShell, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

type Prefs = Record<string, boolean>;

const NOTIF = [
  { id: "mention", label: "Email me when mentioned", desc: "When someone @mentions you in an issue or comment" },
  { id: "digest", label: "Weekly digest", desc: "A Monday summary of activity in your projects" },
  { id: "desktop", label: "Desktop notifications", desc: "Banners for assignments and replies" },
  { id: "assigned", label: "Email me when assigned", desc: "When an issue is assigned to you" },
  { id: "status", label: "Status changes", desc: "When issues you follow change status" },
];
const NOTIF_INIT: Prefs = { mention: true, digest: true, desktop: false, assigned: true, status: false };

const APPEAR = [
  { id: "compact", label: "Compact lists", desc: "Show more rows on screen" },
  { id: "avatars", label: "Show avatars in lists", desc: "Display assignee avatars beside issues" },
];
const APPEAR_INIT: Prefs = { compact: false, avatars: true };

const EMAIL = [
  { id: "product", label: "Product updates" },
  { id: "tips", label: "Tips and tutorials" },
  { id: "research", label: "Invitations to user research" },
];
const EMAIL_INIT: Prefs = { product: true, tips: false, research: false };

type Page = "notifications" | "appearance" | "profile";

function Side({ page, go }: { page: Page; go: (p: Page) => void }) {
  const items: { id: Page; label: string; icon: string }[] = [
    { id: "profile", label: "Profile", icon: "user" },
    { id: "notifications", label: "Notifications", icon: "bell" },
    { id: "appearance", label: "Appearance", icon: "sun" },
  ];
  return (
    <>
      <div className="dk-navsection">Account settings</div>
      {items.map((it) => (
        <button key={it.id} className="dk-navitem" aria-current={page === it.id ? "page" : undefined} onClick={() => go(it.id)}>
          <Icon name={it.icon} size={16} /> {it.label}
        </button>
      ))}
    </>
  );
}

function Switch({ checked, onChange, labelledBy, describedBy, busy }: { checked: boolean; onChange: () => void; labelledBy: string; describedBy?: string; busy?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-busy={busy || undefined}
      className="ftc-switch"
      onClick={onChange}
    >
      <span className="ftc-switch__knob" />
    </button>
  );
}

function Profile() {
  return (
    <div className="ftc-page">
      <h2 className="ftc-h">Profile</h2>
      <div className="dk-field ftc-narrow">
        <span className="dk-label">Display name</span>
        <input className="dk-input" defaultValue="Mina Park" />
      </div>
    </div>
  );
}

/* ── Bad: switches that secretly need a Save button ───────── */

function BadNotifications({ saved, onSave, onDirty }: { saved: Prefs; onSave: (p: Prefs) => void; onDirty: (d: boolean) => void }) {
  const [draft, setDraft] = useState<Prefs>(saved);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    onDirty(NOTIF.some((n) => draft[n.id] !== saved[n.id]));
  }, [draft, saved, onDirty]);
  return (
    <div className="ftc-page">
      <h2 className="ftc-h">Notifications</h2>
      <p className="dk-muted dk-small ftc-sub">Choose how Relay keeps you in the loop.</p>
      <div className="ftc-list">
        {NOTIF.map((n) => (
          <div key={n.id} className="ftc-row ftc-row--bad">
            <div className="dk-grow">
              <div className="ftc-row__label" id={`ftc-b-${n.id}`}>{n.label}</div>
              <div className="ftc-row__desc">{n.desc}</div>
            </div>
            <Switch checked={draft[n.id]} labelledBy={`ftc-b-${n.id}`} onChange={() => setDraft((d) => ({ ...d, [n.id]: !d[n.id] }))} />
          </div>
        ))}
      </div>
      <div className="ftc-spacer" />
      <div className="ftc-badfoot">
        <button
          className="dk-btn dk-btn--primary"
          onClick={() => {
            onSave(draft);
            setFlash(true);
          }}
        >
          Save changes
        </button>
        {flash && <span className="dk-small dk-muted">Saved.</span>}
      </div>
    </div>
  );
}

function BadAppearance({ saved, onSave }: { saved: Prefs; onSave: (p: Prefs) => void }) {
  return (
    <div className="ftc-page">
      <h2 className="ftc-h">Appearance</h2>
      <p className="dk-muted dk-small ftc-sub">Customize how Relay looks.</p>
      <div className="ftc-list">
        {APPEAR.map((n) => (
          <div key={n.id} className="ftc-row ftc-row--bad">
            <div className="dk-grow">
              <div className="ftc-row__label" id={`ftc-ba-${n.id}`}>{n.label}</div>
              <div className="ftc-row__desc">{n.desc}</div>
            </div>
            <Switch checked={saved[n.id]} labelledBy={`ftc-ba-${n.id}`} onChange={() => onSave({ ...saved, [n.id]: !saved[n.id] })} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Bad() {
  const [page, setPage] = useState<Page>("notifications");
  const [notif, setNotif] = useState<Prefs>(NOTIF_INIT);
  const [appear, setAppear] = useState<Prefs>(APPEAR_INIT);
  const [lost, setLost] = useState(false);
  const [visits, setVisits] = useState(0);
  // Track the unsaved draft from outside only so the demo can name the failure.
  const dirtyRef = useRef(false);
  const setDirty = useCallback((d: boolean) => {
    dirtyRef.current = d;
  }, []);

  const go = (p: Page) => {
    if (p === page) return;
    if (page === "notifications" && dirtyRef.current) setLost(true);
    dirtyRef.current = false;
    setPage(p);
    setVisits((v) => v + 1);
  };

  return (
    <AppShell sidebar={<Side page={page} go={go} />}>
      <div className="ftc-body">
        {page === "notifications" && <BadNotifications key={visits} saved={notif} onSave={(p) => { setNotif(p); setLost(false); }} onDirty={setDirty} />}
        {page === "appearance" && <BadAppearance saved={appear} onSave={setAppear} />}
        {page === "profile" && <Profile />}
      </div>
      {lost && page === "notifications" && (
        <Note tone="bad">Your switch flipped back. It needed “Save changes”, which sits below the fold. Nothing said so.</Note>
      )}
    </AppShell>
  );
}

/* ── Good: switches apply now; checkboxes wait for a button ── */

type RowState = "idle" | "saving" | "saved" | "failed";

function useInstantPrefs(init: Prefs, failOnceId?: string) {
  const [prefs, setPrefs] = useState<Prefs>(init);
  const [state, setState] = useState<Record<string, RowState>>({});
  const failed = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const set = (id: string, s: RowState) => setState((m) => ({ ...m, [id]: s }));
  const flip = (id: string, to?: boolean) => {
    const next = to ?? !prefs[id];
    setPrefs((p) => ({ ...p, [id]: next }));
    set(id, "saving");
    const willFail = id === failOnceId && !failed.current;
    timers.current.push(
      window.setTimeout(() => {
        if (willFail) {
          failed.current = true;
          setPrefs((p) => ({ ...p, [id]: !next }));
          set(id, "failed");
          return;
        }
        set(id, "saved");
        timers.current.push(window.setTimeout(() => setState((m) => (m[id] === "saved" ? { ...m, [id]: "idle" } : m)), 2000));
      }, 550),
    );
  };
  return { prefs, state, flip };
}

function InstantRow({ id, label, desc, on, st, onFlip, onRetry, prefix }: { id: string; label: string; desc: string; on: boolean; st: RowState; onFlip: () => void; onRetry: () => void; prefix: string }) {
  return (
    <div className="ftc-row">
      <div className="dk-grow">
        <div className="ftc-row__label" id={`${prefix}-${id}`}>{label}</div>
        <div className="ftc-row__desc">{desc}</div>
      </div>
      <span className="ftc-status" role="status" id={`${prefix}-${id}-st`}>
        {st === "saving" && <span className="ftc-status__saving">Saving…</span>}
        {st === "saved" && <span className="ftc-status__saved"><Icon name="check" size={13} stroke={2.2} /> Saved</span>}
        {st === "failed" && (
          <span className="ftc-status__failed">
            Couldn’t save <span aria-hidden>·</span>{" "}
            <button type="button" className="ftc-retry" onClick={onRetry}>Retry</button>
          </span>
        )}
      </span>
      <Switch checked={on} labelledBy={`${prefix}-${id}`} describedBy={`${prefix}-${id}-st`} busy={st === "saving"} onChange={onFlip} />
    </div>
  );
}

function GoodNotifications({ n, email }: { n: ReturnType<typeof useInstantPrefs>; email: { saved: Prefs; setSaved: (p: Prefs) => void } }) {
  const [draft, setDraft] = useState<Prefs>(email.saved);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const dirty = EMAIL.some((e) => draft[e.id] !== email.saved[e.id]);

  return (
    <div className="ftc-page">
      <h2 className="ftc-h">Notifications</h2>
      <p className="dk-muted dk-small ftc-sub">Changes to these switches apply immediately.</p>
      <div className="ftc-list">
        {NOTIF.slice(0, 3).map((x) => (
          <InstantRow
            key={x.id}
            prefix="ftc-g"
            {...x}
            on={n.prefs[x.id]}
            st={n.state[x.id] ?? "idle"}
            onFlip={() => n.flip(x.id)}
            onRetry={() => n.flip(x.id, !n.prefs[x.id])}
          />
        ))}
      </div>

      <form
        className="ftc-emailform"
        onSubmit={(e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          t.current = window.setTimeout(() => {
            email.setSaved(draft);
            setBusy(false);
            setDone(true);
          }, 700);
        }}
      >
        <fieldset className="ftc-fieldset">
          <legend className="ftc-legend">Email preferences</legend>
          <p className="dk-muted dk-small">Marketing email from Relay. Applied when you click Update.</p>
          <div className="ftc-checks">
            {EMAIL.map((x) => (
              <label key={x.id} className="ftc-check">
                <input
                  type="checkbox"
                  checked={draft[x.id]}
                  onChange={() => {
                    setDraft((d) => ({ ...d, [x.id]: !d[x.id] }));
                    setDone(false);
                  }}
                />
                {x.label}
              </label>
            ))}
          </div>
          <div className="dk-row ftc-emailform__foot">
            <button className="dk-btn dk-btn--primary" aria-disabled={busy || undefined}>
              {busy ? "Updating…" : "Update preferences"}
            </button>
            <span className="dk-small" role="status">
              {dirty && !busy && <span className="ftc-dirty"><span className="ftc-dirty__dot" /> Unsaved changes</span>}
              {done && !dirty && <span className="ftc-status__saved"><Icon name="check" size={13} stroke={2.2} /> Preferences updated</span>}
            </span>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

export function Good() {
  const [page, setPage] = useState<Page>("notifications");
  const notif = useInstantPrefs(NOTIF_INIT, "desktop");
  const appear = useInstantPrefs(APPEAR_INIT);
  const [email, setEmail] = useState<Prefs>(EMAIL_INIT);
  const failedNow = notif.state.desktop === "failed";

  return (
    <AppShell sidebar={<Side page={page} go={setPage} />}>
      <div className="ftc-body">
        {page === "notifications" && <GoodNotifications n={notif} email={{ saved: email, setSaved: setEmail }} />}
        {page === "appearance" && (
          <div className="ftc-page">
            <h2 className="ftc-h">Appearance</h2>
            <p className="dk-muted dk-small ftc-sub">Changes to these switches apply immediately.</p>
            <div className="ftc-list">
              {APPEAR.map((x) => (
                <InstantRow key={x.id} prefix="ftc-ga" {...x} on={appear.prefs[x.id]} st={appear.state[x.id] ?? "idle"} onFlip={() => appear.flip(x.id)} onRetry={() => appear.flip(x.id, !appear.prefs[x.id])} />
              ))}
            </div>
          </div>
        )}
        {page === "profile" && <Profile />}
      </div>
      {failedNow && page === "notifications" && <Note tone="good">The save failed, so the switch moved back and says so. It never pretends.</Note>}
    </AppShell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Turn off Weekly digest, then click Appearance and come back. Also try Desktop notifications.",
  height: 460,
};
