import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import "./motion-modal-scale-from-zero.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { LabButton, MotionLab, useMotionLab } from "./motion-shared-a";

function useFlash(ms = 2600) {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return {
    msg,
    show: (m: string) => {
      setMsg(m);
      window.clearTimeout(t.current);
      t.current = window.setTimeout(() => setMsg(null), ms);
    },
  };
}

function Page({ name, onRename, btnRef }: { name: string; onRename: () => void; btnRef?: Ref<HTMLButtonElement> }) {
  return (
    <div className="mmz-page">
      <div className="mmz-head">
        <span className="mmz-crumb">Projects</span>
        <Icon name="chevron-right" size={13} className="mmz-sep" />
        <span className="mmz-cur">{name}</span>
      </div>
      <div className="mmz-body">
        <h2 className="mmz-h">Project settings</h2>
        <div className="mmz-card">
          <div className="mmz-field">
            <div>
              <div className="mmz-label">Name</div>
              <div className="mmz-val">{name}</div>
            </div>
            <button ref={btnRef} type="button" className="dk-btn mmz-open" onClick={onRename}>
              <Icon name="edit" size={13} /> Rename
            </button>
          </div>
          <div className="mmz-field">
            <div>
              <div className="mmz-label">Identifier</div>
              <div className="mmz-val dk-mono">ATL</div>
            </div>
          </div>
          <div className="mmz-field">
            <div>
              <div className="mmz-label">Members</div>
              <div className="mmz-avatars">
                {PEOPLE.slice(0, 5).map((p) => (
                  <Avatar key={p.id} p={p} size={22} ring="#fff" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DialogBody({
  name,
  setName,
  onCancel,
  onSave,
  inputRef,
  titleId,
}: {
  titleId: string;
  name: string;
  setName: (s: string) => void;
  onCancel: () => void;
  onSave: () => void;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <form
      className="mmz-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <h3 id={titleId} className="mmz-dtitle">
        Rename project
      </h3>
      <p className="mmz-dsub">Everyone in Halcyon Labs will see the new name.</p>
      <input ref={inputRef} className="dk-input" value={name} onChange={(e) => setName(e.target.value)} aria-label="Project name" />
      <div className="mmz-actions">
        <button type="button" className="dk-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="dk-btn dk-btn--primary">
          Save
        </button>
      </div>
    </form>
  );
}

/* ───────────── Bad: 500ms ease-in keyframe from scale(0), queued Escape ───────────── */
type Phase = "closed" | "opening" | "open" | "closing";

export function Bad() {
  const lab = useMotionLab();
  const titleId = useId();
  const [phase, setPhase] = useState<Phase>("closed");
  const [animId, setAnimId] = useState(0);
  const [name, setName] = useState("Atlas launch");
  const [draft, setDraft] = useState(name);
  const phaseRef = useRef<Phase>("closed");
  phaseRef.current = phase;
  const pending = useRef(false);
  const flash = useFlash();
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const start = (p: "opening" | "closing") => {
    if (p === "opening") setDraft(name);
    setPhase(p);
    setAnimId((n) => n + 1); // remount → keyframes restart from 0
  };
  const toggle = (want?: boolean) => {
    const ph = phaseRef.current;
    if (ph === "closed" && want !== false) start("opening");
    else if (ph === "open" && want !== true) start("closing");
    else if (ph === "opening" || ph === "closing") {
      // A running @keyframes can't change its mind: hold the intent until it ends.
      pending.current = !pending.current;
      flash.show("Input held: the 500ms keyframe has to finish before it can reverse.");
    }
  };
  const onEnd = () => {
    const next: Phase = phaseRef.current === "opening" ? "open" : "closed";
    phaseRef.current = next;
    setPhase(next);
    if (pending.current) {
      pending.current = false;
      start(next === "open" ? "closing" : "opening");
    }
  };
  const spam = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [0, 1, 2, 3].map((i) => window.setTimeout(() => toggle(), i * 150));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") toggle(false);
  };

  return (
    <div className="mmz-root mmz-root--bad" {...lab.rootProps} tabIndex={-1} onKeyDown={onKey}>
      <div className="mmz-app">
        <Page name={name} onRename={() => toggle(true)} />
        {phase !== "closed" && (
          <>
            <div className="mmz-bad-scrim" onClick={() => toggle(false)} />
            <div
              key={animId}
              className={`mmz-dialog-box mmz-bad-dialog is-${phase}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              onAnimationEnd={onEnd}
            >
              <DialogBody
                titleId={titleId}
                name={draft}
                setName={setDraft}
                onCancel={() => toggle(false)}
                onSave={() => {
                  setName(draft.trim() || name);
                  toggle(false);
                }}
              />
            </div>
          </>
        )}
        {flash.msg && <Note tone="bad">{flash.msg}</Note>}
        {lab.reduced && phase !== "closed" && <div className="mmz-rm">Reduced motion is on. This keyframe ignores it.</div>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          <>
            @keyframes pop {"{"} 0% {"{"} <b>scale(0)</b> {"}"} 60% {"{"} <b>scale(1.1)</b> {"}"} {"}"} · <b>500ms ease-in</b>, same in reverse
          </>
        }
      >
        <LabButton onClick={spam}>Spam open/close</LabButton>
      </MotionLab>
    </div>
  );
}

/* ───────────── Good: <dialog> + transitions + @starting-style, faster exit ───────────── */
export function Good() {
  const lab = useMotionLab();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Atlas launch");
  const [draft, setDraft] = useState(name);
  const openedAt = useRef(0);
  const btnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const flash = useFlash();
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const openRef = useRef(false);
  const set = (next: boolean, refocus = true) => {
    const cur = openRef.current;
    if (cur === next) return;
    openRef.current = next;
    const running = (cur ? 200 : 150) * lab.kRef.current;
    if (performance.now() - openedAt.current < running) flash.show("Reversed from the current frame. Transitions never make you wait.");
    openedAt.current = performance.now();
    if (next) setDraft(name);
    setOpen(next);
    if (next) requestAnimationFrame(() => inputRef.current?.select());
    else if (refocus) btnRef.current?.focus({ preventScroll: true });
  };
  const spam = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    let want = !openRef.current;
    timers.current = [0, 1, 2, 3].map((i) =>
      window.setTimeout(() => {
        set(want, false);
        want = !want;
      }, i * 150),
    );
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      set(false);
    }
  };

  return (
    <div className="mmz-root mmz-root--good" {...lab.rootProps} tabIndex={-1} onKeyDown={onKey}>
      <div className="mmz-app">
        <div className="mmz-under" inert={open}>
          <Page name={name} onRename={() => set(true)} btnRef={btnRef} />
        </div>
        <div className="mmz-scrim" data-open={open} onClick={() => set(false)} aria-hidden />
        {/* Non-modal <dialog> so it stays inside the demo frame (showModal() would use the page's top layer). */}
        <dialog className="mmz-dialog-box mmz-dialog" open={open} aria-modal="true" aria-labelledby={titleId}>
          <DialogBody
            titleId={titleId}
            name={draft}
            setName={setDraft}
            inputRef={inputRef}
            onCancel={() => set(false)}
            onSave={() => {
              setName(draft.trim() || name);
              set(false);
            }}
          />
        </dialog>
        {flash.msg && <Note tone="good">{flash.msg}</Note>}
      </div>
      <MotionLab
        lab={lab}
        chip={
          lab.reduced ? (
            <>
              reduced: <i>opacity 150ms</i>, no scale · @starting-style {"{"} opacity: 0 {"}"}
            </>
          ) : (
            <>
              transition: opacity, transform <i>200ms cubic-bezier(.23,1,.32,1)</i>, display allow-discrete · @starting-style {"{"}{" "}
              <i>scale(.96)</i> {"}"} · exit <i>150ms</i>
            </>
          )
        }
      >
        <LabButton onClick={spam}>Spam open/close</LabButton>
      </MotionLab>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click Rename, then press Escape while it's still opening. Turn on 5× to see where each dialog grows from.",
  height: 440,
};
