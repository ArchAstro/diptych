import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CATEGORIES, PLATFORM_LABEL, PRINCIPLES, SCENARIOS, scenariosIn } from "../lib/data";
import { hasDemo } from "../demos/registry";
import { score } from "../lib/search";
import { HeroSpecimen } from "../components/HeroSpecimen";
import { ScenarioCard } from "../components/ScenarioCard";
import "./Home.css";

const PLATFORMS = ["any", "desktop", "ios", "android", "mobile-web"] as const;

export function Home() {
  const [params, setParams] = useSearchParams();
  const platform = params.get("platform") ?? "any";
  const q = params.get("q") ?? "";

  useEffect(() => {
    document.title = "Diptych — a field guide to interface design";
  }, []);

  const setPlatform = (p: string) => {
    const next = new URLSearchParams(params);
    if (p === "any") next.delete("platform");
    else next.set("platform", p);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const setQ = (val: string) => {
    const next = new URLSearchParams(params);
    if (!val) next.delete("q");
    else next.set("q", val);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const filtered = useMemo(() => {
    const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return SCENARIOS.filter((s) => {
      if (platform !== "any" && s.platform !== platform && s.platform !== "all") return false;
      if (tokens.length) {
        const hay = `${s.title} ${s.problem} ${s.bad.title} ${s.good.title} ${s.category} ${s.id} ${s.approaches.map((a) => a.name).join(" ")}`;
        const lower = hay.toLowerCase();
        return score(q, hay) > 0 && tokens.every((tok) => lower.includes(tok));
      }
      return true;
    });
  }, [platform, q]);

  const liveCount = SCENARIOS.filter((s) => hasDemo(s.id)).length;

  const scrollToIndex = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById("index");
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  };

  return (
    <>
      <section className="hero page">
        <div className="hero__copy">
          <p className="eyebrow rise">A field guide to interface design</p>
          <h1 className="hero__title rise" style={{ ["--i" as string]: 1 }}>
            Every interface is a decision. <span className="hero__title-soft">Here are both.</span>
          </h1>
          <p className="hero__lede rise" style={{ ["--i" as string]: 2 }}>
            {SCENARIOS.length} small, specific scenarios from building complex, multi-user web apps. Each is built
            twice, wrong and right, on desktop, iOS, Android and the mobile web. Poke at both. The difference is the lesson.
          </p>
          <div className="hero__actions rise" style={{ ["--i" as string]: 3 }}>
            <a className="btn btn--primary" href="#index" onClick={scrollToIndex}>
              Browse the patterns
            </a>
            <Link className="btn" to="/research">Read the research</Link>
          </div>
        </div>
        <div className="hero__specimen rise" style={{ ["--i" as string]: 3 }}>
          <HeroSpecimen />
          <p className="hero__caption">Same button, same backend. Click both.</p>
        </div>
      </section>

      <section className="toc page" aria-labelledby="toc-h">
        <h2 id="toc-h" className="visually-hidden">Topics</h2>
        <ol className="toc__list">
          {CATEGORIES.map((c, i) => {
            const n = scenariosIn(c.slug).length;
            return (
              <li key={c.slug} className="rise" style={{ ["--i" as string]: Math.min(i + 4, 6) }}>
                <Link to={`/patterns/${c.slug}`} className="toc__item">
                  <span className="toc__n">{c.index}</span>
                  <span className="toc__name">{c.name}</span>
                  <span className="toc__blurb">{c.blurb}</span>
                  <span className="toc__count">{n} {n === 1 ? "pattern" : "patterns"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="toc__stats">
          <span><strong>{SCENARIOS.length}</strong> scenarios</span>
          <span><strong>{liveCount}</strong> live demos</span>
          <span><strong>{PRINCIPLES.length}</strong> principles</span>
        </p>
      </section>

      <section id="index" tabIndex={-1} className="index page" aria-labelledby="index-h">
        <div className="filterbar">
          <h2 id="index-h" className="filterbar__title">All patterns</h2>
          <label className="filterbar__search">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" /></svg>
            <span className="visually-hidden">Filter patterns</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter: menu, table, invite…" type="search" />
          </label>
          <div
            className="filterbar__platforms"
            role="radiogroup"
            aria-label="Platform"
            onKeyDown={(e) => {
              const idx = PLATFORMS.indexOf(platform as (typeof PLATFORMS)[number]);
              if (idx < 0) return;
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                const next = PLATFORMS[(idx + 1) % PLATFORMS.length];
                setPlatform(next);
                e.currentTarget.querySelector<HTMLButtonElement>(`[data-platform="${next}"]`)?.focus();
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                const prev = PLATFORMS[(idx - 1 + PLATFORMS.length) % PLATFORMS.length];
                setPlatform(prev);
                e.currentTarget.querySelector<HTMLButtonElement>(`[data-platform="${prev}"]`)?.focus();
              }
            }}
          >
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                data-platform={p}
                aria-checked={platform === p}
                tabIndex={platform === p ? 0 : -1}
                onClick={() => setPlatform(p)}
              >
                {p === "any" ? "Any platform" : PLATFORM_LABEL[p]}
              </button>
            ))}
          </div>
        </div>
        <p className="visually-hidden" role="status" aria-live="polite">
          Showing {filtered.length} {filtered.length === 1 ? "pattern" : "patterns"}
        </p>

        {filtered.length === 0 && (
          <div className="index__empty">
            <p>No patterns match <strong>“{q}”</strong>{platform !== "any" && <> on {PLATFORM_LABEL[platform]}</>}.</p>
            <button type="button" className="btn" onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>Clear filters</button>
          </div>
        )}

        {CATEGORIES.map((c) => {
          const items = filtered.filter((s) => s.category === c.slug);
          if (!items.length) return null;
          return (
            <div key={c.slug} className="index__group">
              <div className="index__group-head">
                <span className="index__n">{c.index}</span>
                <h3>
                  <Link to={`/patterns/${c.slug}`}>{c.name}</Link>
                </h3>
                <span className="index__count">{items.length}</span>
              </div>
              <div className="scard-grid">
                {items.map((s) => (
                  <ScenarioCard key={s.id} s={s} headingLevel="h4" />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
