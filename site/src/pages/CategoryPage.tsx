import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CATEGORIES, categoryOf, scenariosIn } from "../lib/data";
import { ScenarioCard } from "../components/ScenarioCard";
import { NotFound } from "./NotFound";
import "./CategoryPage.css";

export function CategoryPage() {
  const { category = "" } = useParams();
  const c = categoryOf(category);

  useEffect(() => {
    if (c) document.title = `${c.name} — Diptych`;
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, [c]);

  if (!c) return <NotFound />;
  const items = scenariosIn(c.slug);
  const i = CATEGORIES.indexOf(c);
  const prev = CATEGORIES[(i - 1 + CATEGORIES.length) % CATEGORIES.length];
  const next = CATEGORIES[(i + 1) % CATEGORIES.length];
  return (
    <div className="page catpage">
      <nav className="crumbs rise" aria-label="Breadcrumb">
        <Link to="/">Patterns</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{c.name}</span>
      </nav>
      <header className="catpage__head">
        <span className="catpage__n rise" style={{ ["--i" as string]: 1 }}>{c.index}</span>
        <div>
          <h1 className="rise" style={{ ["--i" as string]: 1 }}>{c.name}</h1>
          <p className="rise" style={{ ["--i" as string]: 2 }}>{c.blurb}</p>
        </div>
      </header>
      {items.length ? (
        <div className="scard-grid">
          {items.map((s, idx) => (
            <div key={s.id} className="rise" style={{ ["--i" as string]: Math.min(idx + 3, 6) }}>
              <ScenarioCard s={s} headingLevel="h2" />
            </div>
          ))}
        </div>
      ) : (
        <p className="catpage__empty">Scenarios for this topic are still being researched.</p>
      )}
      <nav className="catpage__pager" aria-label="Adjacent topics">
        <Link to={`/patterns/${prev.slug}`} className="catpage__next">
          <span className="eyebrow">← Previous topic · {prev.index}</span>
          <span className="catpage__next-name">{prev.name}</span>
        </Link>
        <Link to={`/patterns/${next.slug}`} className="catpage__next catpage__next--right">
          <span className="eyebrow">Next topic · {next.index} →</span>
          <span className="catpage__next-name">{next.name}</span>
        </Link>
      </nav>
    </div>
  );
}
