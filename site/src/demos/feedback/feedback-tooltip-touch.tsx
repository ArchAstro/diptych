import { useEffect, useRef, useState } from "react";
import "./feedback-tooltip-touch.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { useTimeouts } from "./fb-shared";

type Key = "invite" | "guests" | "export" | "delete";
const LABELS: Record<Key, string> = {
  invite: "Can invite members",
  guests: "Can create guests",
  export: "Can export data",
  delete: "Can delete projects",
};
const INIT: Record<Key, boolean> = { invite: true, guests: false, export: true, delete: false };

function Switch({ on, onChange, id, labelledBy }: { on: boolean; onChange?: () => void; id?: string; labelledBy?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      className={`ttt-switch ${on ? "is-on" : ""}`}
      onClick={onChange}
    >
      <span />
    </button>
  );
}

function Top() {
  return (
    <header className="ttt-top">
      <span className="ttt-back">
        <Icon name="chevron-left" size={18} /> Members
      </span>
      <h1>Permissions</h1>
      <p>Role: Member · Halcyon Labs</p>
    </header>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [vals, setVals] = useState(INIT);
  const [flash, setFlash] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const iconTap = useRef(false);

  const toggle = (k: Key) => {
    const next = !vals[k];
    setVals((v) => ({ ...v, [k]: next }));
    if (k === "guests" && iconTap.current) {
      iconTap.current = false;
      setNote(
        next
          ? "Tapped ⓘ: the tip flashed for a frame — and you just turned on guest creation, billed at $8/mo per guest."
          : "Tapped ⓘ again: still no tip. The switch flipped back instead.",
      );
      later(() => setNote(null), 4200);
    }
  };

  return (
    <div className="ttt ttt--touch">
      <Top />
      <div className="ttt-group">
        {(Object.keys(LABELS) as Key[]).map((k) => (
          // The whole row is a <label>: any tap toggles the switch.
          <label key={k} className="ttt-row" onClick={(e) => {
            e.preventDefault();
            toggle(k);
          }}>
            <span className="ttt-label">
              {LABELS[k]}
              {k === "guests" && (
                <span
                  className="ttt-badinfo"
                  onPointerDown={() => {
                    // Touch: no hover. The tip shows for one frame on touchstart, then the tap falls through.
                    iconTap.current = true;
                    setFlash(true);
                    later(() => setFlash(false), 90);
                  }}
                >
                  <Icon name="info" size={13} />
                  {flash && <span className="ttt-badtip">Guests are billed at $8/mo each</span>}
                </span>
              )}
            </span>
            <Switch on={vals[k]} />
          </label>
        ))}
      </div>
      <p className="ttt-foot">Changes apply to every Member in Halcyon Labs.</p>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const [vals, setVals] = useState(INIT);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  // Close on outside tap.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || btn.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btn.current?.focus({ preventScroll: true });
  };

  return (
    <div className="ttt ttt--touch" onKeyDown={(e) => e.key === "Escape" && open && close(true)}>
      <Top />
      <div className="ttt-group">
        {(Object.keys(LABELS) as Key[]).map((k) => (
          <div key={k} className="ttt-row ttt-row--good">
            <div className="ttt-label">
              <span className="ttt-labeltext">
                <span id={`ttt-l-${k}`}>{LABELS[k]}</span>
                {k === "guests" && (
                  <button
                    ref={btn}
                    className="ttt-info"
                    aria-label="About guest billing"
                    aria-expanded={open}
                    aria-controls="ttt-pop"
                    onClick={() => setOpen((o) => !o)}
                  >
                    <Icon name="info" size={16} />
                  </button>
                )}
              </span>
              {k === "guests" && <span className="ttt-help">Guests are billed at $8/month each.</span>}
              {k === "guests" && open && (
                <div ref={pop} id="ttt-pop" className="ttt-pop" role="dialog" aria-label="Guest access">
                  <p>Guests can only see projects shared with them.</p>
                  <a href="#guests" onClick={(e) => e.preventDefault()}>
                    Learn more ›
                  </a>
                  <button className="ttt-pop__x" aria-label="Close" onClick={() => close(true)}>
                    <Icon name="x" size={14} />
                  </button>
                </div>
              )}
            </div>
            <Switch on={vals[k]} labelledBy={`ttt-l-${k}`} onChange={() => setVals((v) => ({ ...v, [k]: !v[k] }))} />
          </div>
        ))}
      </div>
      <p className="ttt-foot">Changes apply to every Member in Halcyon Labs.</p>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "You're on a phone now (no hover): find out what guests cost by tapping the ⓘ.",
};
