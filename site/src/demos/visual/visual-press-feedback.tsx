import { useEffect, useRef, useState } from "react";
import "./visual-press-feedback.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { VisControls, VisSpinner, VisToggle } from "./vis-shared";

const NET_MS = 1500;
interface Req {
  id: number;
  state: "pending" | "200" | "500";
}

function useTimers() {
  const ts = useRef<number[]>([]);
  useEffect(() => () => ts.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ts.current.push(window.setTimeout(fn, ms));
  };
}

function Network({ reqs }: { reqs: Req[] }) {
  return (
    <div className="vpf-net" aria-label="Network log">
      <div className="vpf-net__h">Network</div>
      {reqs.length === 0 && <div className="vpf-net__empty">No requests yet</div>}
      {reqs.map((r) => (
        <div key={r.id} className="vpf-net__row">
          <span className="vpf-net__m">PATCH</span>
          <span className="vpf-net__u">/api/workspace</span>
          <span className={`vpf-net__s vpf-net__s--${r.state}`}>{r.state === "pending" ? "…" : r.state}</span>
        </div>
      ))}
    </div>
  );
}

function Fields() {
  return (
    <>
      <div className="dk-field">
        <label className="dk-label" htmlFor="vpf-name">
          Workspace name
        </label>
        <input id="vpf-name" className="dk-input" defaultValue="Halcyon Labs" />
      </div>
      <div className="dk-field">
        <label className="dk-label" htmlFor="vpf-url">
          URL
        </label>
        <input id="vpf-url" className="dk-input" defaultValue="relay.test/halcyon" />
      </div>
    </>
  );
}

/* ───────────── Bad ───────────── */
export function Bad() {
  const later = useTimers();
  const [fail, setFail] = useState(false);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [spinning, setSpinning] = useState(0);
  const nextId = useRef(1);

  const save = () => {
    const id = nextId.current++;
    setReqs((r) => [...r, { id, state: "pending" }]);
    const willFail = fail;
    later(() => setSpinning((n) => n + 1), 300); // nothing visible for 300ms
    later(() => {
      setReqs((r) => r.map((x) => (x.id === id ? { ...x, state: willFail ? "500" : "200" } : x)));
      setSpinning((n) => n - 1);
    }, NET_MS);
  };
  const dupes = reqs.length > 1;

  return (
    <div className="vpf-root">
      <form className="vpf-form" onSubmit={(e) => e.preventDefault()}>
        <h2>General</h2>
        <Fields />
        <div className="vpf-actions">
          <button type="button" className="vpf-bad-cancel">
            Cancel
          </button>
          <button type="button" className={`vpf-bad-save${spinning > 0 ? " is-loading" : ""}`} onClick={save}>
            {spinning > 0 ? <VisSpinner size={16} /> : "Save changes"}
          </button>
        </div>
      </form>
      <Network reqs={reqs} />
      {dupes && <Note tone="bad">{reqs.length} requests sent. The button didn’t react to the press, so clicking again looked necessary.</Note>}
      <VisControls>
        <VisToggle on={fail} onChange={setFail}>
          Fail next save
        </VisToggle>
      </VisControls>
    </div>
  );
}

/* ───────────── Good ───────────── */
type St = "idle" | "saving" | "saved" | "error";
export function Good() {
  const later = useTimers();
  const [fail, setFail] = useState(false);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [st, setSt] = useState<St>("idle");
  const nextId = useRef(1);

  const save = () => {
    if (st === "saving") return; // no duplicate submits
    const id = nextId.current++;
    const willFail = fail;
    setSt("saving");
    setReqs((r) => [...r, { id, state: "pending" }]);
    later(() => {
      setReqs((r) => r.map((x) => (x.id === id ? { ...x, state: willFail ? "500" : "200" } : x)));
      if (willFail) {
        setSt("error");
        setFail(false);
      } else {
        setSt("saved");
        later(() => setSt((s) => (s === "saved" ? "idle" : s)), 1500);
      }
    }, NET_MS);
  };

  const label =
    st === "saving" ? (
      <>
        <VisSpinner size={13} /> Saving…
      </>
    ) : st === "saved" ? (
      <>
        <Icon name="check" size={15} stroke={2.2} /> Saved
      </>
    ) : (
      "Save changes"
    );

  return (
    <div className="vpf-root">
      <form
        className="vpf-form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <h2>General</h2>
        <Fields />
        <div className="vpf-actions">
          <button type="button" className="dk-btn">
            Cancel
          </button>
          <button
            type="submit"
            className={`dk-btn dk-btn--primary vpf-good-save is-${st}`}
            aria-disabled={st === "saving"}
            aria-busy={st === "saving"}
          >
            {/* Every label stacked in one grid cell: the widest one sets the width, so nothing shifts. */}
            <span className="vpf-stack" aria-hidden>
              <span>Save changes</span>
              <span>
                <VisSpinner size={13} /> Saving…
              </span>
            </span>
            <span className="vpf-label">{label}</span>
          </button>
        </div>
        <div className="vpf-status" role="status" aria-live="polite">
          {st === "error" && (
            <span className="dk-error">
              <Icon name="alert" size={14} /> Couldn’t save. Check your connection and try again.
            </span>
          )}
          {st === "saved" && <span className="vpf-sr">Changes saved</span>}
        </div>
      </form>
      <Network reqs={reqs} />
      {st === "saved" && <Note tone="good">One request, a stable button, and a clear “Saved”.</Note>}
      <VisControls>
        <VisToggle on={fail} onChange={setFail}>
          Fail next save
        </VisToggle>
      </VisControls>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click Save changes once and watch the button and Cancel. Then try Fail next save.",
  height: 420,
};
