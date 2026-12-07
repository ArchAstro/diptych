/** Concept A — Workbench. Library lives in a persistent rail; the pattern page is a
 *  two-up stage with a "spine" that pairs each failure with its fix. Sans + mono only. */
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Scenario } from "../lib/types";
import { PLATFORM_LABEL, principleName, PRINCIPLE_BY_ID } from "../lib/data";
import { CATEGORIES, ResetIcon, SearchIcon, Stage, hostOf, scenariosIn, useDemo, usePager } from "./shared";
import "./a.css";

export function ConceptA({ s }: { s: Scenario }) {
  const demo = useDemo(s.id);
  const { prev, next, href, cat, fig, index, total } = usePager(s, "a");
  const [nonce, setNonce] = useState({ bad: 0, good: 0 });
  const [view, setView] = useState<"bad" | "good">("bad");
  const [openP, setOpenP] = useState<string | null>(null);
  const pairs = Math.max(s.bad.why.length, s.good.why.length);

  return (
    <div className="ca">
      <aside className="ca-rail" aria-label="Library">
        <Link to="/" className="ca-brand"><span className="cx-mark"><i /><i /></span> Diptych</Link>
        <button type="button" className="ca-search"><SearchIcon /> <span>Search 185 patterns</span> <kbd>⌘K</kbd></button>
        <nav className="ca-sections" aria-label="Sections">
          <a aria-current="page" href="#library">Library</a>
          <a href="#guides">Guides</a>
          <a href="#skills">Skills</a>
        </nav>
        <ol className="ca-topics">
          {CATEGORIES.map((c) => {
            const items = scenariosIn(c.slug);
            const open = c.slug === s.category;
            return (
              <li key={c.slug} data-open={open || undefined}>
                <Link to={href(items[0]?.id ?? s.id)} className="ca-topic">
                  <span className="ca-topic__n">{c.index}</span>
                  <span className="ca-topic__name">{c.name}</span>
                  <span className="ca-topic__count">{items.length}</span>
                </Link>
                {open && (
                  <ol className="ca-patterns">
                    {items.map((p) => (
                      <li key={p.id}>
                        <Link to={href(p.id)} aria-current={p.id === s.id ? "page" : undefined}>{p.title}</Link>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </aside>

      <main className="ca-main">
        <header className="ca-head">
          <div className="ca-head__id">
            <span className="ca-fig">{fig}</span>
            <span>{cat?.name}</span>
            <span className="ca-tag">{PLATFORM_LABEL[s.platform] ?? s.platform}</span>
          </div>
          <h1>{s.title}</h1>
          <p>{s.problem}</p>
          <nav className="ca-pager" aria-label="Pattern">
            <span>{index} / {total}</span>
            {prev ? <Link to={href(prev.id)} aria-label={`Previous: ${prev.title}`}><kbd>[</kbd></Link> : <span className="ca-pager__off"><kbd>[</kbd></span>}
            {next ? <Link to={href(next.id)} aria-label={`Next: ${next.title}`}><kbd>]</kbd></Link> : <span className="ca-pager__off"><kbd>]</kbd></span>}
          </nav>
        </header>

        <div className="ca-switch" role="tablist" aria-label="Show version">
          <button type="button" role="tab" aria-selected={view === "bad"} onClick={() => setView("bad")}>✕ Don’t</button>
          <button type="button" role="tab" aria-selected={view === "good"} onClick={() => setView("good")}>✓ Do</button>
        </div>

        <section className="ca-bench" data-view={view} aria-label="Live comparison">
          {(["bad", "good"] as const).map((tone) => (
            <div key={tone} className={`ca-pane ca-pane--${tone}`}>
              <header>
                <span className="ca-verdict">{tone === "bad" ? "✕ Don’t" : "✓ Do"}</span>
                <h2>{s[tone].title}</h2>
                <button type="button" onClick={() => setNonce((n) => ({ ...n, [tone]: n[tone] + 1 }))} aria-label={`Reset the ${tone} demo`}><ResetIcon /> Reset</button>
              </header>
              <Stage s={s} tone={tone} demo={demo} nonce={nonce[tone]} />
            </div>
          ))}
        </section>

        <section className="ca-spine" aria-labelledby="ca-spine-h">
          <h2 id="ca-spine-h">What changes, point by point</h2>
          <ol>
            {Array.from({ length: pairs }, (_, i) => (
              <li key={i}>
                <p className="ca-spine__bad">{s.bad.why[i] ?? "—"}</p>
                <span className="ca-spine__n" aria-hidden>{i + 1}</span>
                <p className="ca-spine__good">{s.good.why[i] ?? "—"}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="ca-lower">
          <section aria-labelledby="ca-ways-h">
            <h2 id="ca-ways-h">Three ways to solve it</h2>
            <table className="ca-ways">
              <thead><tr><th>Idiom</th><th>Use when</th><th>Trade-off</th></tr></thead>
              <tbody>
                {s.approaches.map((a) => (
                  <tr key={a.name}><th scope="row">{a.name}</th><td>{a.when}</td><td>{a.tradeoffs}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
          <section aria-labelledby="ca-pr-h">
            <h2 id="ca-pr-h">Principles</h2>
            <ul className="ca-principles">
              {s.principles.map((id) => (
                <li key={id}>
                  <button type="button" aria-expanded={openP === id} onClick={() => setOpenP(openP === id ? null : id)}>{principleName(id)}</button>
                  {openP === id && <p>{PRINCIPLE_BY_ID.get(id)?.summary}</p>}
                </li>
              ))}
            </ul>
            <h2>Sources</h2>
            <ul className="ca-sources">
              {s.sources.map((src) => (
                <li key={src.url}><a href={src.url} target="_blank" rel="noreferrer">{src.title}</a> <span>{hostOf(src.url)}</span></li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <nav className="ca-tabbar" aria-label="Primary">
        <a aria-current="page" href="#library">Library</a>
        <a href="#guides">Guides</a>
        <a href="#skills">Skills</a>
        <a href="#search">Search</a>
      </nav>
    </div>
  );
}
