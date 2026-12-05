import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PRINCIPLES, SCENARIOS } from "../lib/data";
import "./PrinciplesPage.css";

const GROUPS: { key: string; name: string; blurb: string }[] = [
  { key: "norman", name: "Norman’s design principles", blurb: "From The Design of Everyday Things: how people discover what an object does and whether it worked." },
  { key: "heuristic", name: "Usability heuristics", blurb: "Nielsen, Shneiderman and Tognazzini: broad rules of thumb for evaluating any interface." },
  { key: "law", name: "Laws of UX", blurb: "Empirical findings from psychology and HCI that predict how people perceive and act." },
  { key: "gestalt", name: "Gestalt perception", blurb: "How the eye groups what it sees into structure before the brain reads a single word." },
  { key: "cognitive", name: "Cognition", blurb: "Memory, attention and mental models: the limits every interface has to design within." },
  { key: "color", name: "Color", blurb: "Perceptual spaces, contrast, color-vision deficiency and restraint." },
  { key: "typography", name: "Typography", blurb: "Hierarchy, legibility, numerals, fluid scaling and layout stability." },
  { key: "spacing", name: "Spacing & layout", blurb: "Proximity, rhythm, optical alignment, density and logical properties." },
  { key: "systems", name: "Design systems", blurb: "Tokens, component APIs, theming and governance." },
  { key: "motion", name: "Motion", blurb: "Physics, easing, choreography, frequency budgets and reduced motion." },
  { key: "craft", name: "Craft & anti-slop", blurb: "Finishing details, restraint, perceived speed and taste." },
  { key: "ios", name: "iOS, Liquid Glass & Duo", blurb: "Floating control chrome, fold reserved regions, vertical strips and posture adaptation." },
  { key: "other", name: "Other principles", blurb: "Patterns of thought from interaction design practice." },
];

export function PrinciplesPage() {
  const { hash } = useLocation();
  const targetId = hash ? decodeURIComponent(hash.slice(1)) : "";
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    document.title = "Principles — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);

  const usage = new Map<string, { id: string; title: string }[]>();
  for (const s of SCENARIOS) for (const p of s.principles) usage.set(p, [...(usage.get(p) ?? []), { id: s.id, title: s.title }]);

  const jumpTo = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  };

  return (
    <div className="page principles">
      <header className="principles__head">
        <p className="eyebrow rise">The theory underneath</p>
        <h1 className="rise" style={{ ["--i" as string]: 1 }}>Principles</h1>
        <p className="rise" style={{ ["--i" as string]: 2 }}>
          {PRINCIPLES.length} ideas from psychology, HCI research and design practice. Each links to the patterns where you can
          watch it succeed or fail.
        </p>
        <nav className="principles__jump rise" style={{ ["--i" as string]: 3 }} aria-label="Jump to group">
          {GROUPS.filter((g) => PRINCIPLES.some((p) => (GROUPS.some((x) => x.key === p.category) ? p.category : "other") === g.key)).map((g) => (
            <a key={g.key} href={`#/principles#g-${g.key}`} className="chip" onClick={jumpTo(`g-${g.key}`)}>{g.name}</a>
          ))}
        </nav>
      </header>
      {GROUPS.map((g) => {
        const items = PRINCIPLES.filter((p) => (GROUPS.some((x) => x.key === p.category) ? p.category : "other") === g.key);
        if (!items.length) return null;
        return (
          <section key={g.key} id={`g-${g.key}`} tabIndex={-1} className="pgroup">
            <div className="pgroup__head">
              <h2>{g.name}</h2>
              <p>{g.blurb}</p>
            </div>
            <dl className="pgroup__list">
              {items.map((p) => {
                const used = usage.get(p.id) ?? [];
                const showAll = !!expanded[p.id];
                const visibleUsed = showAll ? used : used.slice(0, 6);
                return (
                  <div key={p.id} id={p.id} className={`principle ${targetId === p.id ? "is-target" : ""}`}>
                    <dt>{p.name}</dt>
                    <dd>
                      <p>{p.summary}</p>
                      {used.length > 0 && (
                        <p className="principle__used">
                          <span className="eyebrow">Seen in</span>{" "}
                          {visibleUsed.map((u, i) => (
                            <span key={u.id}>
                              {i > 0 && ", "}
                              <Link to={`/p/${u.id}`}>{u.title}</Link>
                            </span>
                          ))}
                          {used.length > 6 && !showAll && (
                            <>
                              {" "}
                              <button
                                type="button"
                                className="principle__more"
                                onClick={() => setExpanded((prev) => ({ ...prev, [p.id]: true }))}
                              >
                                +{used.length - 6} more
                              </button>
                            </>
                          )}
                        </p>
                      )}
                      {p.source && (
                        <a className="principle__src" href={p.source.url} target="_blank" rel="noreferrer">
                          {p.source.title}
                          <span aria-hidden="true"> ↗</span>
                          <span className="visually-hidden"> (opens in new tab)</span>
                        </a>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
