import { useEffect, useRef, useState } from "react";
import "./HeroSpecimen.css";

/**
 * Text that changes in place must not change the layout: every variant is stacked
 * in one grid cell (inactive ones invisible + aria-hidden), so the box is always as
 * tall as the longest variant and nothing below it moves.
 */
function StableText({ value, variants, className }: { value: string; variants: string[]; className?: string }) {
  const all = variants.includes(value) ? variants : [...variants, value];
  return (
    <p className={`stable-text ${className ?? ""}`}>
      {all.map((v) => (
        <span key={v} aria-hidden={v !== value} data-on={v === value || undefined}>
          {v}
        </span>
      ))}
    </p>
  );
}

/** The signature moment: one button, built twice. */
export function HeroSpecimen() {
  const [badCount, setBadCount] = useState(0);
  const [good, setGood] = useState<"idle" | "saving" | "saved">("idle");
  const goodTimer = useRef<number | undefined>(undefined);
  const badTimers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      window.clearTimeout(goodTimer.current);
      badTimers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const saveBad = () => {
    const id = window.setTimeout(() => setBadCount((c) => c + 1), 1400);
    badTimers.current.push(id);
  };
  const saveGood = () => {
    if (good === "saving") return;
    setGood("saving");
    window.clearTimeout(goodTimer.current);
    goodTimer.current = window.setTimeout(() => {
      setGood("saved");
      goodTimer.current = window.setTimeout(() => setGood("idle"), 1800);
    }, 1400);
  };

  return (
    <div className="specimen" role="region" aria-label="Interactive example: the same Save button, built badly and well">
      <div className="specimen__half specimen__half--bad">
        <span className="tag tag--bad"><span className="dot" aria-hidden="true" />Don’t</span>
        <div className="specimen__card">
          <div className="specimen__field"><span>Project name</span><b>Atlas launch</b></div>
          <button type="button" className="sp-bad-btn" onClick={saveBad}>submit</button>
          <StableText
            className="specimen__meta"
            value={badCount === 0 ? "Clicked? Nothing seems to happen…" : `Saved ${badCount}× — did you mean to?`}
            variants={["Clicked? Nothing seems to happen…", "Saved 88× — did you mean to?"]}
          />
        </div>
        <ul className="specimen__why">
          <li>No pressed state, no progress</li>
          <li>Vague label, double submits</li>
        </ul>
      </div>
      <div className="specimen__half specimen__half--good">
        <span className="tag tag--good"><span className="dot" aria-hidden="true" />Do</span>
        <div className="specimen__card">
          <div className="specimen__field"><span>Project name</span><b>Atlas launch</b></div>
          <button type="button" className="sp-good-btn" data-state={good} onClick={saveGood}>
            <span className="sp-good-btn__label sp-good-btn__label--idle" aria-hidden={good !== "idle"}>Save changes</span>
            <span className="sp-good-btn__label sp-good-btn__label--saving" aria-hidden={good !== "saving"}><i className="sp-spinner" aria-hidden="true" />Saving…</span>
            <span className="sp-good-btn__label sp-good-btn__label--saved" aria-hidden={good !== "saved"}>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10.5 4 4 8-9" /></svg>
              Saved
            </span>
          </button>
          <StableText
            className="specimen__meta"
            value={good === "saved" ? "Saved just now · visible to 4 teammates" : "Press it. It answers back."}
            variants={["Press it. It answers back.", "Saved just now · visible to 4 teammates"]}
          />
          <span className="visually-hidden" role="status" aria-live="polite">
            {good === "saving" ? "Saving changes…" : good === "saved" ? "Saved just now, visible to 4 teammates" : ""}
          </span>
        </div>
        <ul className="specimen__why">
          <li>Physical press, clear progress</li>
          <li>Says what it does and what happened</li>
        </ul>
      </div>
    </div>
  );
}
