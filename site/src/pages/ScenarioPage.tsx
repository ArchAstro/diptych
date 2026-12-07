import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Diptych } from "../components/Diptych";
import { PLATFORM_LABEL, PRINCIPLE_BY_ID, SCENARIO_BY_ID, categoryOf, principleName, scenariosIn } from "../lib/data";
import { hasDemo } from "../demos/registry";
import { patternUrl, principleUrl, topicUrl } from "../lib/routes";
import { NotFound } from "./NotFound";
import "./ScenarioPage.css";

function PrincipleRow({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const p = PRINCIPLE_BY_ID.get(id);
  return (
    <li>
      <button type="button" className="rowbtn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{principleName(id)}</span>
        <span className="rowbtn__sign" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="rowbtn__body">
          <p>{p?.summary ?? "Definition coming soon."}</p>
          <Link to={principleUrl(id)}>Every pattern that uses it →</Link>
        </div>
      )}
    </li>
  );
}

export function ScenarioPage() {
  const { id = "" } = useParams();
  const s = SCENARIO_BY_ID.get(id);
  const nav = useNavigate();

  const siblings = s ? scenariosIn(s.category) : [];
  const idx = siblings.findIndex((x) => x.id === id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];

  useEffect(() => {
    if (s) document.title = `${s.title} — Diptych`;
    return () => {
      document.title = "Diptych — a field guide to interface design";
    };
  }, [s]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || t.closest?.(".dk") || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "[" && prev) nav(patternUrl(prev.id));
      if (e.key === "]" && next) nav(patternUrl(next.id));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, nav]);

  if (!s) return <NotFound />;
  const cat = categoryOf(s.category);

  const pairs = Math.max(s.bad.why.length, s.good.why.length);

  return (
    <article className="pat" key={s.id}>
      <header className="pat__head">
        <p className="pat__id">
          <span className="num pat__fig">{Number(cat?.index ?? 0)}.{idx + 1}</span>
          <Link to={topicUrl(s.category)}>{cat?.name ?? s.category}</Link>
          <span className="pat__tag">{PLATFORM_LABEL[s.platform] ?? s.platform}</span>
          {!hasDemo(s.id) && <span className="pat__tag">Demo in progress</span>}
        </p>
        <nav className="pat__pager" aria-label="More in this topic">
          <span className="num">{idx + 1} / {siblings.length}</span>
          {prev ? (
            <Link className="ctl" to={patternUrl(prev.id)} aria-label={`Previous: ${prev.title}`} title={prev.title}><span className="kbd" aria-hidden="true">[</span><span className="pat__pager-word">Previous</span></Link>
          ) : (
            <span className="ctl" aria-disabled="true"><span className="kbd" aria-hidden="true">[</span><span className="pat__pager-word">Previous</span></span>
          )}
          {next ? (
            <Link className="ctl" to={patternUrl(next.id)} aria-label={`Next: ${next.title}`} title={next.title}><span className="pat__pager-word">Next</span><span className="kbd" aria-hidden="true">]</span></Link>
          ) : (
            <span className="ctl" aria-disabled="true"><span className="pat__pager-word">Next</span><span className="kbd" aria-hidden="true">]</span></span>
          )}
        </nav>
        <h1 className="pat__title">{s.title}</h1>
        <p className="pat__problem">{s.problem}</p>
      </header>

      <Diptych s={s} />

      <section className="spine" aria-labelledby="spine-h">
        <h2 id="spine-h" className="visually-hidden">What changes, point by point</h2>
        <ol>
          <li className="spine__row spine__row--lede">
            <p className="spine__bad">{s.bad.description}</p>
            <span className="spine__n" aria-hidden="true" />
            <p className="spine__good">{s.good.description}</p>
          </li>
          {Array.from({ length: pairs }, (_, i) => (
            <li key={i} className="spine__row">
              <p className="spine__bad">{s.bad.why[i] && <><span className="visually-hidden">Don’t: </span>{s.bad.why[i]}</>}</p>
              <span className="spine__n num" aria-hidden="true">{i + 1}</span>
              <p className="spine__good">{s.good.why[i] && <><span className="visually-hidden">Do: </span>{s.good.why[i]}</>}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="pat__lower">
        <section aria-labelledby="ways-h">
          <h2 id="ways-h" className="label">
            {s.approaches.length === 3 ? "Three ways to solve it" : `${s.approaches.length} ways to solve it`}
          </h2>
          <table className="ways">
            <thead>
              <tr><th scope="col">Idiom</th><th scope="col">Use when</th><th scope="col">Trade-off</th></tr>
            </thead>
            <tbody>
              {s.approaches.map((a) => (
                <tr key={a.name}>
                  <th scope="row">{a.name}</th>
                  <td data-label="Use when">{a.when}</td>
                  <td data-label="Trade-off">{a.tradeoffs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div className="pat__refs">
          <section aria-labelledby="pr-h">
            <h2 id="pr-h" className="label">Principles</h2>
            <ul className="rows">
              {s.principles.map((p) => (
                <PrincipleRow key={p} id={p} />
              ))}
            </ul>
          </section>
          {s.sources.length > 0 && (
            <section aria-labelledby="src-h">
              <h2 id="src-h" className="label">Sources</h2>
              <ul className="rows rows--sources">
                {s.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noreferrer">
                      {src.title}
                      <span className="visually-hidden"> (opens in new tab)</span>
                    </a>
                    <span className="num">{hostOf(src.url)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <nav className="pat__next" aria-label="Continue">
        {prev && (
          <Link to={patternUrl(prev.id)}>
            <span className="label"><span className="kbd">[</span> Previous</span>
            <span>{prev.title}</span>
          </Link>
        )}
        {next ? (
          <Link to={patternUrl(next.id)} className="pat__next-fwd">
            <span className="label">Next <span className="kbd">]</span></span>
            <span>{next.title}</span>
          </Link>
        ) : (
          <Link to={topicUrl(s.category)} className="pat__next-fwd">
            <span className="label">End of topic</span>
            <span>All of {cat?.name}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
