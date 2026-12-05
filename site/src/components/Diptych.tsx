import { Component, useEffect, useState, type ReactNode } from "react";
import type { Scenario } from "../lib/types";
import { cachedDemo, frameFor, hasDemo, loadDemo, type DemoModule } from "../demos/registry";
import { DeviceFrame } from "./DeviceFrame";
import { categoryOf, scenariosIn } from "../lib/data";
import "./Diptych.css";

class DemoBoundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? <div className="dk-pad dk-muted">This demo crashed. Reset to try again.</div> : this.props.children;
  }
}

function SpecMock({ side, tone }: { side: Scenario["bad"]; tone: "bad" | "good" }) {
  return (
    <div className={`spec-mock spec-mock--${tone}`}>
      <span className="spec-mock__label">Described pattern</span>
      <strong>{side.title}</strong>
      <p>{side.description}</p>
    </div>
  );
}

function Pane({
  s,
  tone,
  fig,
  demo,
  loading,
  err,
  onRetry,
}: {
  s: Scenario;
  tone: "bad" | "good";
  fig: string;
  demo?: DemoModule;
  loading: boolean;
  err: boolean;
  onRetry: () => void;
}) {
  const [nonce, setNonce] = useState(0);
  const side = s[tone];
  const Comp = demo ? (tone === "bad" ? demo.Bad : demo.Good) : null;
  const kind = frameFor(s.platform, demo?.meta?.frame);

  return (
    <section
      id={`pane-${tone}`}
      className={`pane pane--${tone}`}
      aria-labelledby={`${tone}-title`}
    >
      <header className="pane__head">
        <span className="pane__fig">Fig. {fig}{tone === "bad" ? "a" : "b"}</span>
        <span className={`stamp stamp--${tone}`}>
          <span aria-hidden="true">{tone === "bad" ? "✕" : "✓"}</span> {tone === "bad" ? "Don’t" : "Do"}
        </span>
        <h2 id={`${tone}-title`} className="pane__title">{side.title}</h2>
        {Comp && (
          <button type="button" className="pane__reset" onClick={() => setNonce((n) => n + 1)} aria-label={`Reset the ${tone} demo`}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 10a6 6 0 1 1-1.8-4.3M16 4v3.5h-3.5" /></svg>
            Reset
          </button>
        )}
      </header>
      {/* motion demos implement prefers-reduced-motion themselves (with an in-demo toggle),
          so the site's global flattening must not erase the Don't they demonstrate */}
      <div className={`pane__stage pane__stage--${kind}`} data-own-motion={s.category === "motion" || undefined}>
        <DeviceFrame kind={kind} height={demo?.meta?.height}>
          {Comp ? (
            <DemoBoundary key={nonce}>
              <Comp key={nonce} />
            </DemoBoundary>
          ) : err ? (
            <div className="demo-error" role="alert">
              <p>Couldn’t load this interactive demo.</p>
              <button type="button" className="btn" onClick={onRetry}>Retry</button>
            </div>
          ) : loading ? (
            <div className="demo-loading" role="status" aria-label="Loading demo" />
          ) : (
            <SpecMock side={side} tone={tone} />
          )}
        </DeviceFrame>
      </div>
      <div className="pane__body">
        <p className="pane__desc">{side.description}</p>
        <ul className="pane__why">
          {side.why.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Diptych({ s, capture = false, onReady }: { s: Scenario; capture?: boolean; onReady?: (ok: boolean) => void }) {
  const [view, setView] = useState<"bad" | "good">("bad");
  const [demo, setDemo] = useState<DemoModule | undefined>(() => cachedDemo(s.id));
  const [err, setErr] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loading = !demo && !err && hasDemo(s.id);
  useEffect(() => {
    let live = true;
    setDemo(cachedDemo(s.id));
    setErr(false);
    loadDemo(s.id)
      .then((m) => {
        if (!live) return;
        setDemo(m);
        onReady?.(!!m);
      })
      .catch((e) => {
        if (!live) return;
        const msg = String(e ?? "");
        const isChunkErr = /dynamically imported module|module script|Failed to fetch|Load failed/i.test(msg);
        if (isChunkErr) {
          const key = "diptych:chunk-reload";
          const last = Number(sessionStorage.getItem(key) || 0);
          if (Date.now() - last > 15_000) {
            sessionStorage.setItem(key, String(Date.now()));
            window.location.reload();
            return;
          }
        }
        setErr(true);
        onReady?.(false);
      });
    return () => {
      live = false;
    };
  }, [s.id, attempt]);
  const retry = () => {
    setAttempt((a) => a + 1);
  };
  const hint = demo?.meta?.hint;
  const fig = `${Number(categoryOf(s.category)?.index ?? 0)}.${scenariosIn(s.category).findIndex((x) => x.id === s.id) + 1}`;
  return (
    <div className={`diptych-wrap ${capture ? "diptych-wrap--capture" : ""}`}>
      {!capture && <div className="diptych-bar">
        {hint ? (
          <p className="diptych-hint">
            <span className="diptych-hint__icon" aria-hidden>↳</span> {hint}
          </p>
        ) : (
          <p className="diptych-hint"><span className="diptych-hint__icon" aria-hidden>↳</span> Both sides are live. Click, type and tap to feel the difference.</p>
        )}
        <div
          className="seg"
          role="tablist"
          aria-label="Show version"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              const next = view === "bad" ? "good" : "bad";
              setView(next);
              const target = e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`);
              target?.focus();
            }
          }}
        >
          <button
            type="button"
            role="tab"
            data-tab="bad"
            aria-selected={view === "bad"}
            aria-controls="pane-bad"
            tabIndex={view === "bad" ? 0 : -1}
            onClick={() => setView("bad")}
          >
            <span className="seg__glyph seg__glyph--bad" aria-hidden="true">✕</span> Don’t
          </button>
          <button
            type="button"
            role="tab"
            data-tab="good"
            aria-selected={view === "good"}
            aria-controls="pane-good"
            tabIndex={view === "good" ? 0 : -1}
            onClick={() => setView("good")}
          >
            <span className="seg__glyph seg__glyph--good" aria-hidden="true">✓</span> Do
          </button>
          <span className="seg__thumb" data-pos={view} aria-hidden="true" />
        </div>
      </div>}
      {capture && hint && <p className="diptych-hint capture-hint"><span className="diptych-hint__icon" aria-hidden>↳</span> {hint}</p>}
      <div className={`diptych ${capture ? "diptych--capture" : ""}`} data-view={view}>
        <Pane s={s} tone="bad" fig={fig} demo={demo} loading={loading} err={err} onRetry={retry} />
        <Pane s={s} tone="good" fig={fig} demo={demo} loading={loading} err={err} onRetry={retry} />
      </div>
    </div>
  );
}
