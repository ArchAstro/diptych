/** Concept B — Plate. An illustrated reference book: a slim top bar, the diptych as a
 *  full-width numbered plate, and the argument set beneath it as captions and footnotes.
 *  Serif display, generous measure, no cards. */
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Scenario } from "../lib/types";
import { PLATFORM_LABEL, principleName, PRINCIPLE_BY_ID } from "../lib/data";
import { ResetIcon, SearchIcon, Stage, hostOf, useDemo, usePager } from "./shared";
import "./b.css";

export function ConceptB({ s }: { s: Scenario }) {
  const demo = useDemo(s.id);
  const { prev, next, href, cat, fig, index, total } = usePager(s, "b");
  const [nonce, setNonce] = useState({ bad: 0, good: 0 });
  const [view, setView] = useState<"bad" | "good">("bad");
  const [openP, setOpenP] = useState<string | null>(null);

  return (
    <div className="cb">
      <header className="cb-bar">
        <Link to="/" className="cb-brand"><span className="cx-mark"><i /><i /></span> Diptych</Link>
        <nav aria-label="Primary">
          <a aria-current="page" href="#library">Library</a>
          <a href="#guides">Guides</a>
          <a href="#skills">Skills</a>
        </nav>
        <button type="button" className="cb-search" aria-label="Search patterns"><SearchIcon /> <span>Search</span> <kbd>⌘K</kbd></button>
      </header>

      <main className="cb-page">
        <div className="cb-running">
          <span><Link to="#library">{cat?.index} {cat?.name}</Link> <i aria-hidden>·</i> Plate {fig} <i aria-hidden>·</i> {PLATFORM_LABEL[s.platform] ?? s.platform}</span>
          <nav aria-label="Pattern">
            {prev ? <Link to={href(prev.id)}>← <span>{prev.title}</span></Link> : <span />}
            <span className="cb-running__n">{index} of {total}</span>
            {next ? <Link to={href(next.id)}><span>{next.title}</span> →</Link> : <span />}
          </nav>
        </div>

        <h1 className="cb-title">{s.title}</h1>

        <div className="cb-switch" role="tablist" aria-label="Show version">
          <button type="button" role="tab" aria-selected={view === "bad"} onClick={() => setView("bad")}>Fig. {fig}a <b>Don’t</b></button>
          <button type="button" role="tab" aria-selected={view === "good"} onClick={() => setView("good")}>Fig. {fig}b <b>Do</b></button>
        </div>

        <section className="cb-plate" data-view={view} aria-label="Live comparison">
          {(["bad", "good"] as const).map((tone) => (
            <figure key={tone} className={`cb-fig cb-fig--${tone}`}>
              <Stage s={s} tone={tone} demo={demo} nonce={nonce[tone]} />
              <figcaption>
                <span className="cb-fig__n">Fig. {fig}{tone === "bad" ? "a" : "b"}</span>
                <span className="cb-fig__verdict">{tone === "bad" ? "Don’t." : "Do."}</span>
                <span className="cb-fig__title">{s[tone].title}</span>
                <button type="button" onClick={() => setNonce((n) => ({ ...n, [tone]: n[tone] + 1 }))} aria-label={`Reset the ${tone} demo`}><ResetIcon /> Reset</button>
              </figcaption>
            </figure>
          ))}
        </section>

        <div className="cb-brief">
        <p className="cb-problem">{s.problem}</p>
        <section className="cb-argument">
          {(["bad", "good"] as const).map((tone) => (
            <div key={tone} className={`cb-side cb-side--${tone}`}>
              <h2>{tone === "bad" ? "Why it fails" : "Why it works"}</h2>
              <p>{s[tone].description}</p>
              <ul>{s[tone].why.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </div>
          ))}
        </section>
        </div>

        <section className="cb-ways" aria-labelledby="cb-ways-h">
          <h2 id="cb-ways-h">Three ways to solve it</h2>
          <ol>
            {s.approaches.map((a) => (
              <li key={a.name}>
                <h3>{a.name}</h3>
                <p><b>Use when</b> {a.when}</p>
                <p><b>Trade-off</b> {a.tradeoffs}</p>
              </li>
            ))}
          </ol>
        </section>

        <footer className="cb-notes">
          <section>
            <h2>Principles at work</h2>
            <ul className="cb-principles">
              {s.principles.map((id) => (
                <li key={id}>
                  <button type="button" aria-expanded={openP === id} onClick={() => setOpenP(openP === id ? null : id)}>{principleName(id)}</button>
                  {openP === id && <p>{PRINCIPLE_BY_ID.get(id)?.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Sources</h2>
            <ol className="cb-sources">
              {s.sources.map((src) => (
                <li key={src.url}><a href={src.url} target="_blank" rel="noreferrer">{src.title}</a> <span>{hostOf(src.url)}</span></li>
              ))}
            </ol>
          </section>
        </footer>
      </main>

      <nav className="cb-tabbar" aria-label="Primary">
        <a aria-current="page" href="#library">Library</a>
        <a href="#guides">Guides</a>
        <a href="#skills">Skills</a>
        <a href="#search">Search</a>
      </nav>
    </div>
  );
}
