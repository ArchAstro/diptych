import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./collab-concurrent-edit.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

const PRIYA = person("priya");
const PRIYA_C = `oklch(0.6 0.15 ${PRIYA.hue})`;
const PRIORITIES = ["Urgent", "High", "Medium", "Low"];
const STATUSES = ["Todo", "In progress", "In review", "Done"];
const BASE_DESC = "Invoices for EUR workspaces show “$” instead of “€”.\n\nExpected: the symbol matches the workspace currency.";
const PRIYA_LINE = " Also affects GBP.";

function IssueHead({ right }: { right?: ReactNode }) {
  return (
    <header className="cce-top">
      <span className="dk-faint dk-small">Billing v2 ›</span>
      <b className="dk-mono">REL-142</b>
      <span className="dk-grow" />
      {right}
    </header>
  );
}

/* ── BAD: classic edit form, silent last-write-wins ───────── */

export function Bad() {
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("In progress");
  const [desc, setDesc] = useState(BASE_DESC);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [lost, setLost] = useState<string[] | null>(null);
  const timers = useRef<number[]>([]);
  const mine = useRef({ priority, desc });
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const save = () => {
    setSaveState("saving");
    mine.current = { priority, desc };
    timers.current.push(
      window.setTimeout(() => setSaveState("saved"), 450),
      // Priya opened REL-142 ten minutes ago. Her stale copy saves now and wins.
      window.setTimeout(() => {
        const l: string[] = [];
        if (mine.current.priority !== "Low") l.push(`Priority ${mine.current.priority}`);
        if (mine.current.desc !== BASE_DESC) l.push("your description edit");
        setPriority("Low");
        setStatus("In progress");
        setDesc(BASE_DESC + "\n\nRepro: invoice #4471.");
        setLost(l);
      }, 3600),
    );
  };

  return (
    <div className="cce-root">
      <IssueHead right={<span className="dk-tiny dk-faint">{lost ? "Updated just now" : "Opened 9:02 AM"}</span>} />
      <div className="cce-body">
        <input className="cce-bad-title" defaultValue="Invoice PDF renders wrong currency symbol" aria-label="Title" />
        <div className="cce-bad-grid">
          <label>
            Status
            <select className="cce-bad-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select className="cce-bad-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="cce-bad-label">
          Description
          <textarea className="cce-bad-text" rows={6} value={desc} onChange={(e) => setDesc(e.target.value)} />
        </label>
        <div className="dk-row">
          <button className="cce-bad-save" onClick={save} disabled={saveState === "saving"}>
            {saveState === "saving" ? "Saving…" : "Save"}
          </button>
          {saveState === "saved" && <span className="cce-bad-ok">✓ Saved</span>}
        </div>
      </div>
      {lost && (
        <Note tone="bad">
          Priya opened REL-142 before you and just saved her copy.{" "}
          {lost.length ? <>Your {lost.join(" and ")} were overwritten. </> : null}
          “Saved” is still showing. Nobody was told.
        </Note>
      )}
    </div>
  );
}

/* ── GOOD: live fields, field-level presence, notice + undo ── */

interface LogEntry {
  who: string;
  text: ReactNode;
  id: number;
}
type FieldNote = { text: ReactNode; undo?: () => void } | null;

export function Good() {
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("In progress");
  const [desc, setDesc] = useState(BASE_DESC);
  const [here, setHere] = useState(false);
  const [priyaOn, setPriyaOn] = useState<"priority" | "description" | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [pNote, setPNote] = useState<FieldNote>(null);
  const [dNote, setDNote] = useState<FieldNote>(null);
  const [saving, setSaving] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const toast = useToast(4200);

  const timers = useRef<number[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const priorityRef = useRef(priority);
  priorityRef.current = priority;
  const mineRef = useRef<string | null>(null); // last Priority the visitor chose
  const lastSetBy = useRef<"me" | "priya" | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const pendingSel = useRef<[number, number] | null>(null);
  const logId = useRef(0);

  const addLog = (who: string, text: ReactNode) => setLog((l) => [{ who, text, id: ++logId.current }, ...l].slice(0, 6));
  const autosave = () => {
    setSaving(true);
    later(500, () => setSaving(false));
  };
  const flashField = (f: string) => {
    setFlash(f);
    later(1200, () => setFlash((x) => (x === f ? null : x)));
  };

  // keep the visitor's caret where it was while Priya's characters land
  useLayoutEffect(() => {
    if (pendingSel.current && taRef.current) {
      taRef.current.setSelectionRange(...pendingSel.current);
      pendingSel.current = null;
    }
  }, [desc]);

  // Priya types at the end of the first line; each char lands just before the first line break
  const priyaInsert = (ch: string) => {
    setDesc((v) => {
      const at = v.includes("\n") ? v.indexOf("\n") : v.length;
      const ta = taRef.current;
      if (ta && document.activeElement === ta) {
        const s = ta.selectionStart >= at ? ta.selectionStart + ch.length : ta.selectionStart;
        const e = ta.selectionEnd >= at ? ta.selectionEnd + ch.length : ta.selectionEnd;
        pendingSel.current = [s, e];
      }
      return v.slice(0, at) + ch + v.slice(at);
    });
  };

  // Priya's session, simulated
  useEffect(() => {
    later(1000, () => setHere(true));
    later(3200, () => setPriyaOn("priority"));
    later(7200, () => {
      const mine = mineRef.current;
      const from = priorityRef.current;
      const to = mine && mine !== "Low" ? "Low" : "High";
      setPriority(to);
      lastSetBy.current = "priya";
      setPriyaOn(null);
      flashField("priority");
      if (mine) {
        setPNote({
          text: (
            <>
              <b>Priya</b> changed Priority {from} → {to} · just now
            </>
          ),
          undo: () => {
            setPriority(from);
            lastSetBy.current = "me";
            setPNote({ text: <>Restored to {from}. Priya sees “Mina changed Priority {to} → {from}”.</> });
            addLog(ME.id, <>restored Priority {to} → {from}</>);
          },
        });
      } else {
        setPNote({
          text: (
            <>
              Changed to {to} by <b>Priya</b> · just now
            </>
          ),
        });
      }
      addLog("priya", <>changed Priority {from} → {to}</>);
    });
    later(9200, () => setPriyaOn("description"));
    PRIYA_LINE.split("").forEach((ch, i) => later(9800 + i * 85, () => priyaInsert(ch)));
    later(9800 + PRIYA_LINE.length * 85 + 300, () => {
      setPriyaOn(null);
      flashField("description");
      setDNote({ text: <><b>Priya</b> added “{PRIYA_LINE.trim()}” · merged with your text</> });
      addLog("priya", <>edited Description</>);
    });
    const ts = timers.current;
    return () => ts.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choosePriority = (v: string) => {
    const from = priority;
    setPriority(v);
    mineRef.current = v;
    if (lastSetBy.current === "priya") {
      toast.show(
        <span>
          Priya sees: “Mina changed Priority {from} → {v} · <u>Undo</u>”
        </span>,
      );
      setPNote(null);
    }
    lastSetBy.current = "me";
    addLog(ME.id, <>changed Priority {from} → {v}</>);
    autosave();
  };

  const fieldStyle = (f: "priority" | "description"): CSSProperties | undefined =>
    priyaOn === f ? ({ "--pc": PRIYA_C } as CSSProperties) : undefined;

  return (
    <div className="cce-root">
      <IssueHead
        right={
          <>
            <span className="cce-saved dk-tiny dk-faint" aria-live="polite">
              {saving ? (
                "Saving…"
              ) : (
                <>
                  <Icon name="cloud" size={13} /> Saved
                </>
              )}
            </span>
            {here && (
              <span className="cce-here" title={`Priya Shah · ${priyaOn ? `editing ${priyaOn === "priority" ? "Priority" : "Description"}` : "viewing"}`}>
                <Avatar p={PRIYA} size={22} ring={PRIYA_C} />
              </span>
            )}
            <Avatar p={ME} size={22} />
          </>
        }
      />
      <div className="cce-body">
        <div className="cce-title">Invoice PDF renders wrong currency symbol</div>
        <div className="cce-grid">
          <div className="cce-field">
            <label className="cce-label" htmlFor="cce-status">
              Status
            </label>
            <div className="cce-control">
              <StatusDot status={status} />
              <select
                id="cce-status"
                className="cce-select"
                value={status}
                onChange={(e) => {
                  addLog(ME.id, <>changed Status {status} → {e.target.value}</>);
                  setStatus(e.target.value);
                  autosave();
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={`cce-field ${priyaOn === "priority" ? "is-remote" : ""}`} style={fieldStyle("priority")}>
            <label className="cce-label" htmlFor="cce-priority">
              Priority
              {priyaOn === "priority" && <span className="cce-who">Priya is editing</span>}
            </label>
            <div className={`cce-control ${flash === "priority" ? "cce-flashing" : ""}`}>
              <Icon name="alert" size={13} className="dk-faint" />
              <select id="cce-priority" className="cce-select" value={priority} onChange={(e) => choosePriority(e.target.value)}>
                {PRIORITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {pNote && (
              <div className="cce-note" role="status">
                <Avatar p={PRIYA} size={14} />
                <span className="dk-grow">{pNote.text}</span>
                {pNote.undo && (
                  <button className="cce-undo" onClick={pNote.undo}>
                    Undo
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        <div className={`cce-field ${priyaOn === "description" ? "is-remote" : ""}`} style={fieldStyle("description")}>
          <label className="cce-label" htmlFor="cce-desc">
            Description
            {priyaOn === "description" && <span className="cce-who">Priya is typing…</span>}
          </label>
          <textarea
            id="cce-desc"
            ref={taRef}
            className={`dk-input cce-text ${flash === "description" ? "cce-flashing" : ""}`}
            rows={4}
            value={desc}
            onChange={(e) => {
              setDesc(e.target.value);
              autosave();
            }}
          />
          {dNote && (
            <div className="cce-note" role="status">
              <Avatar p={PRIYA} size={14} />
              <span className="dk-grow">{dNote.text}</span>
            </div>
          )}
        </div>
        <div className="cce-activity">
          <div className="cce-label">Activity</div>
          {log.length === 0 ? (
            <div className="dk-tiny dk-faint">No changes yet.</div>
          ) : (
            log.map((l) => (
              <div key={l.id} className="cce-log">
                <Avatar id={l.who} size={16} />
                <span className="dk-grow dk-truncate">
                  <b>{l.who === ME.id ? "You" : person(l.who).name.split(" ")[0]}</b> {l.text}
                </span>
                <span className="dk-faint">now</span>
              </div>
            ))
          )}
        </div>
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Set Priority to High and type in the Description (in Bad, then Save). Priya is editing REL-142 at the same time.",
  height: 520,
};
