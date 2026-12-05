import { useEffect, useRef, useState } from "react";
import "./collab-offline-mobile.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

const ITEMS = [
  "Shut off main breaker",
  "Photograph panel label",
  "Test GFCI outlets (kitchen)",
  "Check smoke detector battery",
  "Inspect water heater venting",
  "Measure CO near furnace",
  "Check attic insulation depth",
  "Verify sump pump float",
  "Photograph meter reading",
  "Note any water staining",
  "Confirm egress window opens",
  "Tenant signature collected",
];
type Mark = "open" | "done" | "na";
interface Item {
  text: string;
  mark: Mark;
  pending: boolean;
  by?: string;
}
const start = (): Item[] => ITEMS.map((text, i) => ({ text, mark: i < 2 ? "done" : "open", pending: false }));

function useTimers() {
  const set = useRef(new Set<number>());
  useEffect(() => {
    const s = set.current;
    return () => s.forEach((t) => window.clearTimeout(t));
  }, []);
  const add = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      set.current.delete(t);
      fn();
    }, ms);
    set.current.add(t);
    return t;
  };
  const clear = (t: number | undefined) => {
    if (t === undefined) return;
    window.clearTimeout(t);
    set.current.delete(t);
  };
  return { add, clear };
}

/** Demo-only control, visually separated from the product UI. */
function SignalControl({ online, onChange }: { online: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="om-ctrl">
      <span className="om-ctrl__lbl">Demo</span>
      <button className="om-ctrl__btn" role="switch" aria-checked={online} onClick={() => onChange(!online)}>
        <Icon name={online ? "cloud" : "cloud-off"} size={15} />
        {online ? "Signal: on" : "Signal: off (basement)"}
        <span className="om-ctrl__track">
          <span className="om-ctrl__knob" />
        </span>
      </button>
    </div>
  );
}

function Header({ dim, onBlocked }: { dim: boolean; onBlocked?: () => void }) {
  return (
    <header className="om-head">
      <div className="dk-grow" style={{ minWidth: 0 }}>
        <div className="om-title dk-truncate">Unit 4B inspection</div>
        <div className="om-sub">
          <Avatar id="tomas" size={14} /> Shared with Tomás
        </div>
      </div>
      <button className={`om-icon ${dim ? "is-dim" : ""}`} aria-label="Invite" aria-disabled={dim} onClick={() => dim && onBlocked?.()}>
        <Icon name="users" size={17} />
      </button>
      <button className={`om-icon ${dim ? "is-dim" : ""}`} aria-label="Share" aria-disabled={dim} onClick={() => dim && onBlocked?.()}>
        <Icon name="share" size={17} />
      </button>
    </header>
  );
}

function Row({ it, idx, onToggle, conflict }: { it: Item; idx: number; onToggle: () => void; conflict?: boolean }) {
  return (
    <button className={`om-row ${it.mark !== "open" ? "is-done" : ""} ${conflict ? "is-conflict" : ""}`} onClick={onToggle} role="checkbox" aria-checked={it.mark === "done"}>
      <span className={`om-box om-box--${it.mark}`}>
        {it.mark === "done" && <Icon name="check" size={13} stroke={2.6} />}
        {it.mark === "na" && <span className="om-na">N/A</span>}
      </span>
      <span className="om-num">{idx + 1}</span>
      <span className="dk-grow om-text">
        {it.text}
        {it.by && <span className="om-by">Marked N/A by {it.by}</span>}
      </span>
      {it.pending && <Icon name="clock" size={13} className="om-clock" title="Saved on this phone, not synced yet" />}
    </button>
  );
}

/* ── BAD ──────────────────────────────────────────────────── */

export function Bad() {
  const [items, setItems] = useState(start);
  const [online, setOnline] = useState(true);
  const [phase, setPhase] = useState<"ok" | "offline" | "retrying" | "reloading">("ok");
  const [gen, setGen] = useState(0);
  const [lost, setLost] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const timers = useTimers();
  const syncT = useRef(new Map<number, number>());

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 5200);
    return () => window.clearTimeout(t);
  }, [note]);

  const toggle = (i: number) => {
    setItems((its) => its.map((it, j) => (j === i ? { ...it, mark: it.mark === "done" ? "open" : "done", pending: true } : it)));
    timers.clear(syncT.current.get(i));
    // A slow, flaky cell connection: each save takes ~2 s.
    syncT.current.set(
      i,
      timers.add(() => {
        setItems((its) => its.map((it, j) => (j === i ? { ...it, pending: false } : it)));
        syncT.current.delete(i);
      }, 2000),
    );
  };

  const setSignal = (on: boolean) => {
    setOnline(on);
    if (!on) {
      // Unsynced checks are thrown away and the page is blocked.
      syncT.current.forEach((t) => timers.clear(t));
      syncT.current.clear();
      setLost(items.filter((it) => it.pending).length);
      setItems(items.map((it) => (it.pending ? { ...it, pending: false, mark: it.mark === "done" ? "open" : "done" } : it)));
      setPhase("offline");
    } else if (phase !== "ok") {
      setPhase("reloading");
      timers.add(() => {
        setPhase("ok");
        setGen((g) => g + 1);
        setNote(
          lost > 0
            ? `${lost} check${lost === 1 ? "" : "s"} you made just before the drop ${lost === 1 ? "is" : "are"} gone, and the page jumped back to the top.`
            : "The page reloaded and dropped you back at the top of the list.",
        );
      }, 900);
    }
  };

  return (
    <div className="om-root">
      <div className="om-app">
        <Header dim={false} />
        <div className="om-list" key={gen}>
          {items.map((it, i) => (
            <Row key={i} it={{ ...it, pending: false }} idx={i} onToggle={() => toggle(i)} />
          ))}
        </div>
        {phase !== "ok" && (
          <div className="om-block">
            {phase === "reloading" ? (
              <div className="om-spinner" />
            ) : (
              <>
                <Icon name="cloud-off" size={40} stroke={1.3} />
                <h2>No internet connection</h2>
                <p>Check your connection and try again.</p>
                <button
                  className="om-retry"
                  disabled={phase === "retrying"}
                  onClick={() => {
                    setPhase("retrying");
                    timers.add(() => setPhase((p) => (p === "retrying" ? "offline" : p)), 1100);
                  }}
                >
                  {phase === "retrying" ? "Retrying…" : "Retry"}
                </button>
              </>
            )}
          </div>
        )}
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <SignalControl online={online} onChange={setSignal} />
    </div>
  );
}

/* ── GOOD ─────────────────────────────────────────────────── */

const TEAMMATE_ITEM = 3; // item 4

export function Good() {
  const [items, setItems] = useState(start);
  const [online, setOnline] = useState(true);
  const [showOffline, setShowOffline] = useState(false);
  const [back, setBack] = useState<number | null>(null);
  const [conflict, setConflict] = useState<{ mine: Mark } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timers = useTimers();
  const onlineRef = useRef(true);
  const offlineT = useRef<number | undefined>(undefined);
  const backT = useRef<number | undefined>(undefined);
  const toastT = useRef<number | undefined>(undefined);
  const remote = useRef(false); // Tomás marked item 4 N/A while we were offline
  const touchedOffline = useRef(new Set<number>());

  const flashToast = (m: string) => {
    setToast(m);
    timers.clear(toastT.current);
    toastT.current = timers.add(() => setToast(null), 1800);
  };

  const toggle = (i: number) => {
    setItems((its) => its.map((it, j) => (j === i ? { ...it, mark: it.mark === "done" ? "open" : "done", pending: true, by: undefined } : it)));
    if (onlineRef.current) {
      timers.add(() => {
        if (onlineRef.current) setItems((its) => its.map((it, j) => (j === i ? { ...it, pending: false } : it)));
      }, 600);
    } else touchedOffline.current.add(i);
  };

  const setSignal = (on: boolean) => {
    setOnline(on);
    onlineRef.current = on;
    timers.clear(offlineT.current);
    timers.clear(backT.current);
    if (!on) {
      setBack(null);
      touchedOffline.current.clear();
      remote.current = false;
      // Wait 2 s before announcing: brief drops shouldn't flash UI.
      offlineT.current = timers.add(() => setShowOffline(true), 2000);
      // Meanwhile, a teammate on good signal edits item 4.
      timers.add(() => {
        if (!onlineRef.current) remote.current = true;
      }, 1500);
      return;
    }
    const wasShown = showOffline;
    setShowOffline(false);
    const clash = remote.current && touchedOffline.current.has(TEAMMATE_ITEM);
    const hadRemote = remote.current;
    const synced = items.filter((it, j) => it.pending && !(j === TEAMMATE_ITEM && hadRemote)).length;
    setItems(
      items.map((it, j): Item => {
        if (j === TEAMMATE_ITEM && hadRemote) {
          if (clash) return { ...it, pending: false };
          return { ...it, mark: "na", by: "Tomás", pending: false };
        }
        return { ...it, pending: false };
      }),
    );
    if (clash) setConflict({ mine: items[TEAMMATE_ITEM].mark });
    remote.current = false;
    if (wasShown || synced > 0) {
      setBack(synced);
      backT.current = timers.add(() => setBack(null), 2800);
    }
  };

  const pendingCount = items.filter((it) => it.pending).length;

  return (
    <div className="om-root">
      <div className="om-app">
        <Header dim={!online && showOffline} onBlocked={() => flashToast("Needs connection")} />
        {showOffline && (
          <div className="om-pill om-pill--off" role="status">
            <Icon name="cloud-off" size={13} /> Offline · changes saved on this phone{pendingCount ? ` (${pendingCount})` : ""}
          </div>
        )}
        {back !== null && !showOffline && (
          <div className="om-pill om-pill--on" role="status">
            <Icon name="check" size={13} stroke={2.4} /> Back online{back > 0 ? ` · ${back} change${back === 1 ? "" : "s"} synced` : ""}
          </div>
        )}
        <div className="om-list">
          {conflict && (
            <div className="om-conflict" role="alert">
              <div>
                <b>Item 4:</b> Tomás marked it N/A while you were offline.
              </div>
              <div className="om-conflict__acts">
                <button
                  onClick={() => {
                    setConflict(null);
                    flashToast("Kept yours · synced");
                  }}
                >
                  Keep mine
                </button>
                <button
                  onClick={() => {
                    setItems((its) => its.map((it, j) => (j === TEAMMATE_ITEM ? { ...it, mark: "na", by: "Tomás" } : it)));
                    setConflict(null);
                  }}
                >
                  Keep Tomás's
                </button>
              </div>
            </div>
          )}
          {items.map((it, i) => (
            <Row key={i} it={it} idx={i} onToggle={() => toggle(i)} conflict={!!conflict && i === TEAMMATE_ITEM} />
          ))}
        </div>
        {toast && (
          <div className="om-toast" role="status">
            {toast}
          </div>
        )}
      </div>
      <SignalControl online={online} onChange={setSignal} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tick a few items, turn the signal off, keep ticking (include item 4), then turn it back on.",
};
