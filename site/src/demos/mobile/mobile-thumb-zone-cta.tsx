import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import "./mobile-thumb-zone-cta.css";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import { PEOPLE, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { AccessoryBar, ACC_H, DemoChip, KB_H, LVH, SafariScreen, SimKeyboard, TB_EXPANDED, useFinger } from "./mob-shared";

type TextField = "title" | "desc" | "estimate";
const ORDER: TextField[] = ["title", "estimate", "desc"];

function ThumbMap() {
  return (
    <div className="tz-heat" aria-hidden>
      <span className="tz-heat__lbl tz-heat__lbl--hard">Hard</span>
      <span className="tz-heat__lbl tz-heat__lbl--ok">Stretch</span>
      <span className="tz-heat__lbl tz-heat__lbl--easy">Easy</span>
    </div>
  );
}

function EditTask({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const finger = useFinger(rootRef, 9, 8); // corners: worst touch accuracy
  const toast = useToast(2400);
  const [vals, setVals] = useState<Record<TextField, string>>({
    title: "Onboarding checklist skips team invite step",
    estimate: "2",
    desc: "After creating a workspace, the checklist jumps from “Profile” straight to “Connect calendar”. The invite step never shows.",
  });
  const [status, setStatus] = useState("Todo");
  const [assignee, setAssignee] = useState("priya");
  const [project, setProject] = useState("mobile");
  const [active, setActive] = useState<TextField | null>(null);
  const [heat, setHeat] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [note, setNote] = useState<string | null>(null);
  const refs = useRef<Partial<Record<TextField, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const kbOpen = active !== null;

  const save = () => {
    if (saving === "saving") return;
    setSaving("saving");
    timers.current.push(
      window.setTimeout(() => {
        setSaving("saved");
        toast.show(
          <>
            <Icon name="check" size={16} /> Task saved
          </>,
        );
        timers.current.push(window.setTimeout(() => setSaving("idle"), 1600));
      }, 650),
    );
  };

  const onHeaderClick = (e: MouseEvent<HTMLElement>) => {
    const intended = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
    if (!intended || intended.dataset.act !== "save") return;
    if (e.detail === 0) return save();
    const r = finger.land(e.clientX, e.clientY, "[data-act]");
    const ok = r.hit === intended;
    finger.show(r.x, r.y, ok ? "ok" : "miss");
    if (ok) save();
    else {
      setNote("Missed Save. Touch is least accurate in the corners, and this target is 28px.");
      timers.current.push(window.setTimeout(() => setNote(null), 3000));
    }
  };

  const onFocus = (e: FocusEvent) => {
    const name = (e.target as HTMLElement).dataset.field as TextField | undefined;
    if (!name) return;
    setActive(name);
    const el = e.target as HTMLElement;
    const sc = scrollRef.current;
    if (sc) requestAnimationFrame(() => (sc.scrollTop = Math.max(0, el.offsetTop - 70)));
  };
  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget as HTMLElement | null;
    if (next?.dataset.field) return;
    setActive(null);
  };

  const type = (k: string) => active && setVals((v) => ({ ...v, [active]: v[active] + k }));
  const back = () => active && setVals((v) => ({ ...v, [active]: v[active].slice(0, -1) }));
  const go = (d: 1 | -1) => {
    if (!active) return;
    const i = ORDER.indexOf(active) + d;
    refs.current[ORDER[i]]?.focus();
  };

  // Good: the sticky bar sits on the dynamic viewport bottom: above Safari's toolbar,
  // or above the keyboard when it is open.
  const barLift = kbOpen ? KB_H + ACC_H : TB_EXPANDED;

  return (
    <div ref={rootRef} className={`tz-root ${bad ? "tz-root--bad" : "tz-root--good"}`}>
      <SafariScreen toolbar={kbOpen ? "hidden" : "expanded"}>
        <div className="tz-page" style={{ height: LVH }}>
          <header className="tz-head" onClick={onHeaderClick}>
            <button className="tz-cancel" data-act="cancel" type="button">
              Cancel
            </button>
            <b>Edit task</b>
            {bad ? (
              <button className="tz-savelink" data-act="save" type="button" disabled={saving === "saving"}>
                {saving === "saving" ? "Saving…" : "Save"}
              </button>
            ) : (
              <span style={{ width: 64 }} />
            )}
          </header>

          <div
            ref={scrollRef}
            className="tz-body"
            onFocus={onFocus}
            onBlur={onBlur}
            style={{ paddingBottom: bad ? (kbOpen ? KB_H + ACC_H + 16 : TB_EXPANDED + 16) : barLift + 88 }}
          >
            <label className="tz-field">
              <span>Title</span>
              <input
                ref={(el) => {
                  refs.current.title = el;
                }}
                data-field="title"
                value={vals.title}
                onChange={(e) => setVals({ ...vals, title: e.target.value })}
                enterKeyHint="next"
              />
            </label>
            <div className="tz-grid">
              <label className="tz-field">
                <span>Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {["Backlog", "Todo", "In progress", "In review", "Done"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="tz-field">
                <span>Estimate</span>
                <input
                  ref={(el) => {
                    refs.current.estimate = el;
                  }}
                  data-field="estimate"
                  inputMode="numeric"
                  value={vals.estimate}
                  onChange={(e) => setVals({ ...vals, estimate: e.target.value.replace(/\D/g, "") })}
                />
              </label>
            </div>
            <label className="tz-field">
              <span>Assignee</span>
              <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                {PEOPLE.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="tz-field">
              <span>Project</span>
              <select value={project} onChange={(e) => setProject(e.target.value)}>
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="tz-field">
              <span>Description</span>
              <textarea
                ref={(el) => {
                  refs.current.desc = el;
                }}
                data-field="desc"
                rows={4}
                value={vals.desc}
                onChange={(e) => setVals({ ...vals, desc: e.target.value })}
              />
            </label>
          </div>

          {!bad && (
            <div className="tz-bar" style={{ transform: `translateY(${-barLift}px)` }}>
              <button
                type="button"
                className={`tz-primary ${saving === "saved" ? "is-done" : ""}`}
                onClick={save}
                disabled={saving === "saving"}
                aria-busy={saving === "saving"}
              >
                {saving === "saving" ? <span className="tz-spin" aria-label="Saving" /> : saving === "saved" ? <><Icon name="check" size={18} stroke={2.2} /> Saved</> : "Save task"}
              </button>
            </div>
          )}

          {kbOpen && (
            <>
              <AccessoryBar
                onPrev={ORDER.indexOf(active!) > 0 ? () => go(-1) : undefined}
                onNext={ORDER.indexOf(active!) < ORDER.length - 1 ? () => go(1) : undefined}
                onDone={() => (document.activeElement as HTMLElement | null)?.blur()}
              />
              <SimKeyboard
                kind={active === "estimate" ? "numeric" : "qwerty"}
                enterLabel={active === "title" ? "next" : "return"}
                onKey={type}
                onBackspace={back}
                onEnter={() => (active === "title" ? go(1) : active === "desc" ? type("\n") : undefined)}
              />
            </>
          )}
        </div>
      </SafariScreen>

      {heat && <ThumbMap />}
      <div className="tz-demo">
        <DemoChip pressed={heat} onClick={() => setHeat((h) => !h)}>
          <span className="mob-chip__dot" /> Thumb zone
        </DemoChip>
      </div>
      {finger.node}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

export function Bad() {
  return <EditTask variant="bad" />;
}
export function Good() {
  return <EditTask variant="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "iphone",
  hint: "Turn on “Thumb zone”, then save the task. Tap a field to see where Save goes when the keyboard opens.",
};
