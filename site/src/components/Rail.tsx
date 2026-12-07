import type { ReactNode } from "react";
import { Link, useLocation, useMatch, useSearchParams } from "react-router-dom";
import { CATEGORIES, SCENARIO_BY_ID, scenariosIn } from "../lib/data";
import { patternUrl, topicUrl } from "../lib/routes";
import { Mark } from "./Layout";
import "./Rail.css";

export interface RailSection { to: string; label: string; current?: "page" }

/** Desktop shell: the whole Library stays on screen. Hidden (display: none) at ≤ 860px. */
export function Rail({ sections, search, foot }: { sections: RailSection[]; search: ReactNode; foot: ReactNode }) {
  const pattern = useMatch("/p/:id");
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const currentId = pattern?.params.id;
  const openTopic = currentId ? SCENARIO_BY_ID.get(currentId)?.category : pathname === "/library" ? params.get("topic") ?? undefined : undefined;

  return (
    <aside className="rail">
      <Link to="/" className="wordmark" aria-label="Diptych home">
        <Mark size={20} />
        <span>Diptych</span>
      </Link>
      {search}
      <nav className="rail__sections" aria-label="Primary">
        {sections.map((s) => (
          <Link key={s.to} to={s.to} aria-current={s.current}>{s.label}</Link>
        ))}
      </nav>
      <nav className="rail__topics" aria-label="Topics">
        <ol>
          {CATEGORIES.map((c) => {
            const items = scenariosIn(c.slug);
            const open = c.slug === openTopic;
            return (
              <li key={c.slug} data-open={open || undefined}>
                <Link to={topicUrl(c.slug)} className="rail__topic" aria-current={open && !currentId ? "page" : undefined}>
                  <span className="num">{c.index}</span>
                  <span className="rail__topic-name">{c.name}</span>
                  <span className="num">{items.length}</span>
                </Link>
                {open && (
                  <ol className="rail__patterns">
                    {items.map((p) => (
                      <li key={p.id}>
                        <Link to={patternUrl(p.id)} aria-current={p.id === currentId ? "page" : undefined}>{p.title}</Link>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="rail__foot">{foot}</div>
    </aside>
  );
}
