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
  capture,
}: {
  s: Scenario;
  tone: "bad" | "good";
  fig: string;
  demo?: DemoModule;
  loading: boolean;
  err: boolean;
  onRetry: () => void;
  capture: boolean;
}) {
  const [nonce, setNonce] = useState(0);
  const side = s[tone];
  const Comp = demo ? (tone === "bad" ? demo.Bad : demo.Good) : null;
  const kind = frameFor(s.platform, demo?.meta?.frame);

  return (
    <section id={`pane-${tone}`} className={`pane pane--${tone}`} aria-labelledby={`${tone}-title`}>
      <header className="pane__head">
        <span className="pane__verdict">
          <span aria-hidden="true">{tone === "bad" ? "✕" : "✓"}</span> {tone === "bad" ? "Don’t" : "Do"}
          {capture && <span className="pane__fig"> · Fig. {fig}{tone === "bad" ? "a" : "b"}</span>}
        </span>
        <h2 id={`${tone}-title`} className="pane__title">{side.title}</h2>
        {Comp && !capture && (
          <button type="button" className="ctl pane__reset" onClick={() => setNonce((n) => n + 1)} aria-label={`Reset the ${tone === "bad" ? "Don’t" : "Do"} demo`}>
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
      {capture && (
        <div className="pane__body">
          <p className="pane__desc">{side.description}</p>
          <ul className="pane__why">
            {side.why.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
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
    <div className={`bench-wrap ${capture ? "bench-wrap--capture" : ""}`}>
      {!capture && (
        <div
          className="seg"
          role="tablist"
          aria-label="Show version"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              const next = view === "bad" ? "good" : "bad";
              setView(next);
              e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
            }
          }}
        >
          {(["bad", "good"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              data-tab={t}
              aria-selected={view === t}
              aria-controls={`pane-${t}`}
              tabIndex={view === t ? 0 : -1}
              onClick={() => setView(t)}
            >
              <span className={`seg__glyph seg__glyph--${t}`} aria-hidden="true">{t === "bad" ? "✕" : "✓"}</span> {t === "bad" ? "Don’t" : "Do"}
            </button>
          ))}
        </div>
      )}
      <div className={`bench ${capture ? "bench--capture" : ""}`} data-view={view}>
        <Pane s={s} tone="bad" fig={fig} demo={demo} loading={loading} err={err} onRetry={retry} capture={capture} />
        <Pane s={s} tone="good" fig={fig} demo={demo} loading={loading} err={err} onRetry={retry} capture={capture} />
      </div>
      <p className="bench__hint">{hint ?? "Both sides are live. Click, type and tap to feel the difference."}</p>
    </div>
  );
}
