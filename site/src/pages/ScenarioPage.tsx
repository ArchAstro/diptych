import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Diptych } from "../components/Diptych";
import { PLATFORM_LABEL, PRINCIPLE_BY_ID, SCENARIO_BY_ID, categoryOf, principleName, scenariosIn } from "../lib/data";
import { hasDemo } from "../demos/registry";
import { NotFound } from "./NotFound";
import "./ScenarioPage.css";

function PrincipleChip({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const p = PRINCIPLE_BY_ID.get(id);
  return (
    <li className={`pchip ${open ? "is-open" : ""}`}>
      <button type="button" className="pchip__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{principleName(id)}</span>
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 4v12M4 10h12" /></svg>
      </button>
      {open && (
        <div className="pchip__body">
          <p>{p?.summary ?? "Definition coming soon."}</p>
          <Link to={`/principles#${id}`}>All about {principleName(id)} →</Link>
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
      if (e.key === "[" && prev) nav(`/p/${prev.id}`);
      if (e.key === "]" && next) nav(`/p/${next.id}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, nav]);

  if (!s) return <NotFound />;
  const cat = categoryOf(s.category);

  return (
    <article className="scenario page" key={s.id}>
      <nav className="crumbs rise" aria-label="Breadcrumb">
        <Link to="/">Patterns</Link>
        <span aria-hidden>/</span>
        <Link to={`/patterns/${s.category}`}>{cat?.name ?? s.category}</Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{s.title}</span>
      </nav>

      <header className="scenario__head">
        <div className="scenario__meta rise" style={{ ["--i" as string]: 1 }}>
          <span className="eyebrow">{cat?.index} · {cat?.name}</span>
          <span className="platform-pill" data-platform={s.platform}>{PLATFORM_LABEL[s.platform] ?? s.platform}</span>
          {!hasDemo(s.id) && <span className="platform-pill platform-pill--muted">Demo in progress</span>}
        </div>
        <h1 className="scenario__title rise" style={{ ["--i" as string]: 2 }}>{s.title}</h1>
        <p className="scenario__problem rise" style={{ ["--i" as string]: 3 }}>{s.problem}</p>
      </header>

      <Diptych s={s} />

      <section className="ways" aria-labelledby="ways-h">
        <div className="section-head">
          <span className="eyebrow">Proven idioms</span>
          <h2 id="ways-h">
            {s.approaches.length === 3 ? "The three ways to solve it" : `${s.approaches.length} ways to solve it`}
          </h2>
        </div>
        <ol className="ways__list">
          {s.approaches.map((a, i) => (
            <li key={a.name} className="way">
              <span className="way__n" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <h3 className="way__name">{a.name}</h3>
              <dl>
                <dt>Use when</dt>
                <dd>{a.when}</dd>
                <dt>Trade-offs</dt>
                <dd>{a.tradeoffs}</dd>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <div className="scenario__foot">
        <section aria-labelledby="pr-h">
          <h2 id="pr-h" className="eyebrow">Principles at work</h2>
          <ul className="pchips">
            {s.principles.map((p) => (
              <PrincipleChip key={p} id={p} />
            ))}
          </ul>
        </section>
        {s.sources.length > 0 && (
          <section aria-labelledby="src-h">
            <h2 id="src-h" className="eyebrow">Sources</h2>
            <ul className="sources">
              {s.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noreferrer">
                    {src.title}
                    <span aria-hidden="true"> ↗</span>
                    <span className="visually-hidden"> (opens in new tab)</span>
                  </a>
                  <span className="sources__host">{hostOf(src.url)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <nav className="pager" aria-label="More in this topic">
        {prev && (
          <Link to={`/p/${prev.id}`} className="pager__link">
            <span className="eyebrow"><span className="kbd">[</span> Previous</span>
            <span className="pager__title">{prev.title}</span>
          </Link>
        )}
        {next ? (
          <Link to={`/p/${next.id}`} className={`pager__link pager__link--next ${!prev ? "pager__link--solo" : ""}`}>
            <span className="eyebrow">Next <span className="kbd">]</span></span>
            <span className="pager__title">{next.title}</span>
          </Link>
        ) : (
          <Link to={`/patterns/${s.category}`} className={`pager__link pager__link--next ${!prev ? "pager__link--solo" : ""}`}>
            <span className="eyebrow">Done with this topic</span>
            <span className="pager__title">Back to {cat?.name}</span>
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
