import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Diptych } from "../components/Diptych";
import { PLATFORM_LABEL, SCENARIO_BY_ID, categoryOf } from "../lib/data";
import "./CapturePage.css";

/**
 * Screenshot target: #/capture/<scenario-id>?theme=light|dark
 * Renders the plate with no site chrome and no entrance motion, then sets
 * <html data-shot-ready="1"> (or "missing") once fonts + the demo module have loaded
 * and the layout has settled. scripts/shots.mjs waits on that flag.
 */
export function CapturePage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const s = SCENARIO_BY_ID.get(id);
  const [demoOk, setDemoOk] = useState<boolean | null>(null);

  useEffect(() => {
    setDemoOk(null);
  }, [id]);

  useEffect(() => {
    const root = document.documentElement;
    // ?motion=1 keeps animations running (used by the filmstrip recorder)
    const freeze = params.get("motion") !== "1";
    if (freeze) root.classList.add("capture");
    const theme = params.get("theme");
    const prev = root.dataset.theme;
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    delete root.dataset.shotReady;
    return () => {
      root.classList.remove("capture");
      delete root.dataset.shotReady;
      if (prev) root.dataset.theme = prev;
      else delete root.dataset.theme;
    };
  }, [params, id]);

  useEffect(() => {
    if (!s) {
      document.documentElement.dataset.shotReady = "missing";
      return;
    }
    if (demoOk === null) return;
    let cancelled = false;
    (async () => {
      await document.fonts.ready;
      // a beat so demo effects (measurements, timers that settle layout) run.
      // (setTimeout, not rAF: rAF is paused in background headless tabs)
      await new Promise((r) => setTimeout(r, 500));
      if (!cancelled) document.documentElement.dataset.shotReady = demoOk ? "1" : "no-demo";
    })();
    return () => {
      cancelled = true;
    };
  }, [s, demoOk]);

  if (!s) return <p className="capture-missing">Unknown scenario “{id}”.</p>;
  const cat = categoryOf(s.category);
  return (
    <main className="capture-page">
      <header className="capture-head">
        <span className="eyebrow">
          {cat?.index} · {cat?.name} · {PLATFORM_LABEL[s.platform] ?? s.platform} · {s.id}
        </span>
        <h1>{s.title}</h1>
        <p>{s.problem}</p>
      </header>
      <Diptych s={s} capture onReady={setDemoOk} />
    </main>
  );
}
