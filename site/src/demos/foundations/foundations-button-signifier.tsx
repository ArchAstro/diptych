import "./foundations-button-signifier.css";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, ME, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { Spinner, UserPlusIcon } from "./fnd-shared";

const ISSUE = ISSUES.find((i) => i.key === "REL-139")!;
const PROJECT = PROJECTS.find((p) => p.id === ISSUE.project)!;

function TopBar() {
  return (
    <div className="sig-top">
      <span className="sig-top__btn" aria-hidden>
        <Icon name="chevron-left" size={20} />
      </span>
      <span className="sig-top__key">{ISSUE.key}</span>
      <span className="sig-top__btn" aria-hidden>
        <Icon name="more-h" size={20} />
      </span>
    </div>
  );
}

function Rest() {
  return (
    <>
      <div className="sig-section">Description</div>
      <p className="sig-desc">
        New workspaces skip the “Invite your team” step when the user dismisses the welcome sheet. Repro on iOS Safari and Chrome Android.
      </p>
      <div className="sig-section">Activity</div>
      <div className="sig-activity">
        <Avatar id="ada" size={20} />
        <span>
          <b>Ada Okafor</b> set priority to High · 2d
        </span>
      </div>
      <div className="sig-activity">
        <Avatar id="priya" size={20} />
        <span>
          <b>Priya Shah</b> unassigned herself · 1d
        </span>
      </div>
    </>
  );
}

export function Bad() {
  const [assigned, setAssigned] = useState(false);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  const req = useRef<number | undefined>(undefined);
  useEffect(() => () => { window.clearTimeout(t.current); window.clearTimeout(req.current); }, []);

  const flash = (msg: string) => {
    setNote(msg);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setNote(null), 4200);
  };

  const onBodyClick = (e: MouseEvent) => {
    if (assigned) return;
    if ((e.target as HTMLElement).closest("[data-action]")) return;
    const n = misses + 1;
    setMisses(n);
    if (n === 2) flash("Missed. Nothing here looks tappable: “Assign to me” is gray 14px text, styled like the metadata around it.");
    if (n === 4) flash("Still hunting? On touch there's no hover, so the only cue (turning blue) never appears.");
  };

  return (
    <div className="sig-root">
      <TopBar />
      <div className="sig-body" onClick={onBodyClick}>
        <h2 className="sig-title">{ISSUE.title}</h2>
        <dl className="sig-meta">
          <dt>Status</dt>
          <dd>
            <StatusDot status={ISSUE.status} /> {ISSUE.status}
          </dd>
          <dt>Priority</dt>
          <dd>{ISSUE.priority}</dd>
          <dt>Assignee</dt>
          <dd>
            {assigned ? (
              ME.name
            ) : (
              <>
                Unassigned ·{" "}
                <span
                  className="sig-flat"
                  data-action
                  onClick={() => {
                    // Fires a request with no pressed state, no spinner, no confirmation.
                    if (req.current) return;
                    req.current = window.setTimeout(() => {
                      setAssigned(true);
                      flash("Did it work? No pressed state, no spinner, no confirmation — the row just quietly changed.");
                    }, 900);
                  }}
                >
                  Assign to me
                </span>
              </>
            )}
          </dd>
          <dt>Project</dt>
          <dd className="dk-truncate">{PROJECT.name}</dd>
          <dt>Labels</dt>
          <dd>{ISSUE.labels.join(", ")}</dd>
        </dl>
        <Rest />
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

type State = "idle" | "busy" | "done";

export function Good() {
  const [state, setState] = useState<State>("idle");
  const [flashKey, setFlashKey] = useState(0);
  const [note, setNote] = useState(false);
  const t = useRef<number[]>([]);
  useEffect(() => () => t.current.forEach((id) => window.clearTimeout(id)), []);

  const assign = () => {
    if (state !== "idle") return;
    setState("busy");
    t.current.push(
      window.setTimeout(() => {
        setState("done");
        setFlashKey((k) => k + 1);
        setNote(true);
        t.current.push(window.setTimeout(() => setNote(false), 3600));
      }, 750),
    );
  };

  return (
    <div className="sig-root">
      <TopBar />
      <div className="sig-body">
        <h2 className="sig-title">{ISSUE.title}</h2>
        <button
          className="sig-cta"
          data-state={state}
          aria-disabled={state !== "idle"}
          aria-live="polite"
          onClick={assign}
        >
          {state === "idle" && (
            <span className="sig-cta__label" key="idle">
              <UserPlusIcon size={19} /> Assign to me
            </span>
          )}
          {state === "busy" && (
            <span className="sig-cta__label" key="busy">
              <Spinner size={16} /> Assigning…
            </span>
          )}
          {state === "done" && (
            <span className="sig-cta__label" key="done">
              <Icon name="check" size={18} stroke={2.2} /> Assigned to you
            </span>
          )}
        </button>
        {state === "done" && (
          <button className="sig-undo" onClick={() => setState("idle")}>
            Unassign
          </button>
        )}
        <dl className="sig-meta">
          <dt>Status</dt>
          <dd>
            <StatusDot status={ISSUE.status} /> {ISSUE.status}
          </dd>
          <dt>Priority</dt>
          <dd>{ISSUE.priority}</dd>
          <dt>Assignee</dt>
          <dd>
            {state === "done" ? (
              <span className="sig-who sig-flash" key={flashKey}>
                <Avatar p={ME} size={20} /> {ME.name}
              </span>
            ) : (
              "Unassigned"
            )}
          </dd>
          <dt>Project</dt>
          <dd className="dk-truncate">{PROJECT.name}</dd>
          <dt>Labels</dt>
          <dd>{ISSUE.labels.join(", ")}</dd>
        </dl>
        <Rest />
      </div>
      {note && <Note tone="good">Shape, fill and label say “tap me” with no hover. The press, spinner and new assignee confirm it worked.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Assign this task to yourself. Find the control by sight first, then tap it.",
};
