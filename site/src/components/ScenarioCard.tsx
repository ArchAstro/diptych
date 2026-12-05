import { Link } from "react-router-dom";
import type { Scenario } from "../lib/types";
import { PLATFORM_LABEL } from "../lib/data";
import { hasDemo } from "../demos/registry";
import "./ScenarioCard.css";

export function ScenarioCard({ s, i = 0, headingLevel = "h3" }: { s: Scenario; i?: number; headingLevel?: "h2" | "h3" | "h4" }) {
  const live = hasDemo(s.id);
  const Heading = headingLevel;
  return (
    <Link to={`/p/${s.id}`} className="scard" style={{ ["--i" as string]: i }}>
      <div className="scard__top">
        <span className="scard__platform" data-platform={s.platform}>{PLATFORM_LABEL[s.platform] ?? s.platform}</span>
        {live && <span className="scard__live">Live</span>}
      </div>
      <Heading className="scard__title">{s.title}</Heading>
      <p className="scard__problem">{s.problem}</p>
      <div className="scard__vs">
        <span className="scard__side scard__side--bad">
          <span className="scard__glyph scard__glyph--bad" aria-hidden="true">✕</span>
          <span className="visually-hidden">Don’t: </span>
          {s.bad.title}
        </span>
        <span className="scard__side scard__side--good">
          <span className="scard__glyph scard__glyph--good" aria-hidden="true">✓</span>
          <span className="visually-hidden">Do: </span>
          {s.good.title}
        </span>
      </div>
    </Link>
  );
}
