import { useRef, useState, type RefObject } from "react";
import "./feedback-modal-vs-nonmodal.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { trapKeys, useInterval, useModalFocus, useTimeouts } from "./fb-shared";

const INCOMING = [
  { who: "tomas", text: "REL-142 fix is on staging — EUR + GBP verified." },
  { who: "priya", text: "REL-139 needs one more design pass, ETA Thu." },
  { who: "sam", text: "Moved REL-136 to next cycle, blocked on billing API." },
  { who: "ada", text: "Hero copy for REL-137 approved 🎉" },
];
const PLACEHOLDER = "What moved this week? Check the issue list and comments as you write…";

function useActivity() {
  const [feed, setFeed] = useState([{ who: "priya", text: "Kickoff notes are in the Launch plan doc.", n: 0 }]);
  useInterval(() => {
    setFeed((f) => (f.length > INCOMING.length ? f : [{ ...INCOMING[f.length - 1], n: f.length }, ...f]));
  }, 3500);
  return [feed, setFeed] as const;
}

function Background({
  feed,
  locked,
  onInsert,
}: {
  feed: { who: string; text: string; n: number }[];
  locked?: boolean;
  onInsert?: (s: string) => void;
}) {
  return (
    <div className={`mvn-body ${locked ? "is-locked" : ""}`}>
      <section>
        <h4 className="mvn-sec">Issues · Atlas launch</h4>
        <ul className="mvn-issues">
          {ISSUES.map((i) => {
            const ref = `${i.key} ${i.title} (${i.status})`;
            return (
              <li
                key={i.key}
                className="mvn-issue"
                draggable={!!onInsert}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", ref)}
              >
                <StatusDot status={i.status} />
                <span className="dk-mono dk-faint mvn-key">{i.key}</span>
                <span className="dk-truncate dk-grow">{i.title}</span>
                <span className="dk-badge mvn-status">{i.status}</span>
                {onInsert && (
                  <button className="dk-btn dk-btn--ghost mvn-insert" onClick={() => onInsert(ref)} aria-label={`Insert ${i.key} into update`}>
                    <Icon name="link" size={14} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h4 className="mvn-sec">Latest comments</h4>
        <ul className="mvn-feed">
          {feed.map((c) => (
            <li key={c.n} className="mvn-comment">
              <Avatar id={c.who} size={22} />
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Header({ onNew, btnRef }: { onNew: () => void; btnRef?: RefObject<HTMLButtonElement | null> }) {
  return (
    <header className="dk-shell__header">
      <h3 className="mvn-h">Atlas launch</h3>
      <span className="dk-badge dk-badge--accent">Weekly update due</span>
      <span className="dk-grow" />
      <button ref={btnRef} className="dk-btn dk-btn--primary" onClick={onNew}>
        <Icon name="edit" size={14} /> New update
      </button>
    </header>
  );
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [feed] = useActivity();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();

  return (
    <div className="mvn">
      <Header onNew={() => setOpen(true)} />
      <Background feed={feed} locked={open} />
      {open && (
        <div
          className="dk-backdrop mvn-scrim"
          onClick={() => {
            // Scrim click closes and throws the draft away.
            if (text.trim()) {
              setNote(`Draft discarded: ${words(text)} word${words(text) === 1 ? "" : "s"} gone, no warning.`);
              later(() => setNote(null), 3800);
            }
            setText("");
            setOpen(false);
          }}
        >
          <div className="dk-dialog mvn-modal" role="dialog" aria-label="New update" onClick={(e) => e.stopPropagation()}>
            <h3>New update</h3>
            <textarea className="dk-input mvn-ta" rows={6} placeholder={PLACEHOLDER} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn dk-btn--primary" onClick={() => { setText(""); setOpen(false); }}>
                Post update
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Mode = "closed" | "docked" | "min" | "max";

export function Good() {
  const [feed, setFeed] = useActivity();
  const [mode, setMode] = useState<Mode>("closed");
  const [text, setText] = useState("");
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [confirm, setConfirm] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const newBtn = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const saveT = useRef<number | undefined>(undefined);
  const later = useTimeouts();
  const toast = useToast(3000);
  useModalFocus(confirm, confirmRef, keepRef);

  const change = (v: string) => {
    setText(v);
    setSaved("saving");
    window.clearTimeout(saveT.current);
    saveT.current = later(() => setSaved("saved"), 700);
  };
  const open = () => {
    setMode("docked");
    requestAnimationFrame(() => ta.current?.focus({ preventScroll: true }));
  };
  const close = () => {
    setMode("closed");
    setConfirm(false);
    setText("");
    setSaved("idle");
    newBtn.current?.focus({ preventScroll: true });
  };
  const tryClose = () => (text.trim() ? setConfirm(true) : close());
  const insert = (s: string) => {
    if (mode === "closed" || mode === "min") setMode("docked");
    const el = ta.current;
    const at = el ? el.selectionStart : text.length;
    const v = text.slice(0, at) + s + text.slice(at);
    change(v);
    requestAnimationFrame(() => {
      ta.current?.focus({ preventScroll: true });
      ta.current?.setSelectionRange(at + s.length, at + s.length);
    });
  };
  const post = () => {
    setFeed((f) => [{ who: ME.id, text: text.trim() || "(empty update)", n: 100 + f.length }, ...f]);
    close();
    toast.show(
      <>
        <Icon name="check" size={15} /> Update posted to Atlas launch
      </>,
    );
  };

  return (
    <div className="mvn">
      <Header onNew={mode === "closed" ? open : () => setMode("docked")} btnRef={newBtn} />
      <Background feed={feed} onInsert={mode === "closed" ? undefined : insert} />

      {mode !== "closed" && (
        <section
          className={`mvn-dock mvn-dock--${mode}`}
          role="dialog"
          aria-modal="false"
          aria-label="New update"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !confirm) {
              e.stopPropagation();
              setMode("min");
            }
          }}
        >
          <header className="mvn-dock__head" onClick={() => mode === "min" && setMode("docked")}>
            <b>New update</b>
            {mode !== "min" && saved !== "idle" && (
              <span className="mvn-saved" aria-live="polite">
                {saved === "saving" ? "Saving…" : (
                  <>
                    <Icon name="check" size={12} /> Draft saved
                  </>
                )}
              </span>
            )}
            <span className="dk-grow" />
            <button
              className="mvn-hbtn"
              aria-label={mode === "min" ? "Restore" : "Minimize"}
              onClick={(e) => {
                e.stopPropagation();
                setMode(mode === "min" ? "docked" : "min");
              }}
            >
              <Icon name={mode === "min" ? "chevron-up" : "minus"} size={15} />
            </button>
            {mode !== "min" && (
              <button className="mvn-hbtn" aria-label={mode === "max" ? "Exit full size" : "Full size"} onClick={() => setMode(mode === "max" ? "docked" : "max")}>
                <Icon name={mode === "max" ? "layers" : "external"} size={14} />
              </button>
            )}
            <button
              className="mvn-hbtn"
              aria-label="Close"
              onClick={(e) => {
                e.stopPropagation();
                tryClose();
              }}
            >
              <Icon name="x" size={15} />
            </button>
          </header>
          <div className="mvn-dock__body" hidden={mode === "min"}>
            <div className="mvn-to">
              <span className="dk-faint">To</span> Atlas launch followers <span className="dk-faint">· 9 people</span>
            </div>
            <textarea
              ref={ta}
              className="mvn-dock__ta"
              placeholder={PLACEHOLDER + " Drag an issue in, or click its link icon."}
              value={text}
              onChange={(e) => change(e.target.value)}
              onDrop={(e) => {
                const s = e.dataTransfer.getData("text/plain");
                if (!s) return;
                e.preventDefault();
                insert(s);
              }}
            />
            <footer className="mvn-dock__foot">
              <button className="dk-btn dk-btn--primary" disabled={!text.trim()} onClick={post}>
                <Icon name="send" size={14} /> Post update
              </button>
              <span className="dk-faint dk-small">{words(text)} words</span>
            </footer>
            {confirm && (
              <div className="mvn-confirm">
                <div ref={confirmRef} className="mvn-confirm__card" role="alertdialog" aria-label="Discard draft?" onKeyDown={(e) => trapKeys(e, confirmRef.current, () => setConfirm(false))}>
                  <b>Discard draft?</b>
                  <p className="dk-muted dk-small">Your {words(text)}-word update will be deleted.</p>
                  <div className="dk-row">
                    <button ref={keepRef} className="dk-btn" onClick={() => { setConfirm(false); ta.current?.focus(); }}>
                      Keep editing
                    </button>
                    <button className="dk-btn dk-btn--danger" onClick={close}>
                      Discard
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click New update, write a sentence, then check REL-142’s status behind it.",
  height: 500,
};
