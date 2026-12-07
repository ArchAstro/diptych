/** Concept C — Flip. No header, no rail: a command bar at the bottom is the whole shell.
 *  The pattern page is one stage; Don't and Do occupy the same pixels and you flip
 *  between them (X), with the notes beside the stage changing to match. Mono + sans. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Scenario } from "../lib/types";
import { PLATFORM_LABEL, principleName, PRINCIPLE_BY_ID } from "../lib/data";
import { ResetIcon, SearchIcon, Stage, hostOf, useDemo, usePager } from "./shared";
import "./c.css";

export function ConceptC({ s }: { s: Scenario }) {
  const demo = useDemo(s.id);
  const { prev, next, href, cat, fig, index, total } = usePager(s, "c");
  const [nonce, setNonce] = useState({ bad: 0, good: 0 });
  const [view, setView] = useState<"bad" | "good">("bad");
  const [openP, setOpenP] = useState<string | null>(null);
  const side = s[view];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest(".dk") || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
      if (e.key.toLowerCase() === "x") setView((v) => (v === "bad" ? "good" : "bad"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="cc" data-view={view}>
      <main className="cc-main">
        <header className="cc-head">
          <p className="cc-path"><Link to="#library">{cat?.index} {cat?.name}</Link> / {fig} / {PLATFORM_LABEL[s.platform] ?? s.platform}</p>
          <h1>{s.title}</h1>
          <p className="cc-problem">{s.problem}</p>
        </header>

        <div className="cc-work">
          <section className="cc-stagewrap" aria-label="Live comparison">
            <div className="cc-flip" role="tablist" aria-label="Show version">
              <button type="button" role="tab" aria-selected={view === "bad"} onClick={() => setView("bad")}><span aria-hidden>✕</span> Don’t</button>
              <button type="button" role="tab" aria-selected={view === "good"} onClick={() => setView("good")}><span aria-hidden>✓</span> Do</button>
              <span className="cc-flip__hint">Press <kbd>X</kbd> to flip</span>
              <button type="button" className="cc-reset" onClick={() => setNonce((n) => ({ ...n, [view]: n[view] + 1 }))} aria-label={`Reset the ${view} demo`}><ResetIcon /> Reset</button>
            </div>
            <div className="cc-stage">
              <div hidden={view !== "bad"}><Stage s={s} tone="bad" demo={demo} nonce={nonce.bad} /></div>
              <div hidden={view !== "good"}><Stage s={s} tone="good" demo={demo} nonce={nonce.good} /></div>
            </div>
          </section>

          <aside className="cc-notes" aria-live="polite">
            <p className="cc-notes__verdict">{view === "bad" ? "✕ Don’t" : "✓ Do"}</p>
            <h2>{side.title}</h2>
            <p>{side.description}</p>
            <ul>{side.why.map((w, i) => <li key={i}>{w}</li>)}</ul>
          </aside>
        </div>

        <section className="cc-ways" aria-labelledby="cc-ways-h">
          <h2 id="cc-ways-h">Three ways to solve it</h2>
          <div className="cc-ways__grid">
            {s.approaches.map((a, i) => (
              <article key={a.name}>
                <span>{i + 1}</span>
                <h3>{a.name}</h3>
                <dl><dt>When</dt><dd>{a.when}</dd><dt>Cost</dt><dd>{a.tradeoffs}</dd></dl>
              </article>
            ))}
          </div>
        </section>

        <section className="cc-refs">
          <div>
            <h2>Principles</h2>
            <ul className="cc-principles">
              {s.principles.map((id) => (
                <li key={id}>
                  <button type="button" aria-expanded={openP === id} onClick={() => setOpenP(openP === id ? null : id)}>{principleName(id)}</button>
                  {openP === id && <p>{PRINCIPLE_BY_ID.get(id)?.summary}</p>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Sources</h2>
            <ul className="cc-sources">
              {s.sources.map((src) => (
                <li key={src.url}><a href={src.url} target="_blank" rel="noreferrer">{src.title}</a> <span>{hostOf(src.url)}</span></li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <nav className="cc-dock" aria-label="Primary">
        <Link to="/" className="cc-dock__brand" aria-label="Diptych home"><span className="cx-mark"><i /><i /></span></Link>
        <button type="button" className="cc-dock__search"><SearchIcon /> <span>Search 185 patterns, principles, guides</span> <kbd>⌘K</kbd></button>
        <div className="cc-dock__links">
          <a aria-current="page" href="#library">Library</a>
          <a href="#guides">Guides</a>
          <a href="#skills">Skills</a>
        </div>
        <div className="cc-dock__pager">
          {prev ? <Link to={href(prev.id)} aria-label={`Previous: ${prev.title}`}><kbd>[</kbd></Link> : <span><kbd>[</kbd></span>}
          <span>{index}/{total}</span>
          {next ? <Link to={href(next.id)} aria-label={`Next: ${next.title}`}><kbd>]</kbd></Link> : <span><kbd>]</kbd></span>}
        </div>
      </nav>
    </div>
  );
}
