import { Link } from "react-router-dom";
import { CopyLine } from "../components/CopyLine";
import { HeroSpecimen } from "../components/HeroSpecimen";
import { CATEGORIES, PRINCIPLES, RESEARCH_DOCS, SCENARIOS } from "../lib/data";
import { hasDemo } from "../demos/registry";
import { INSTALL_ALL, SKILLS } from "../lib/skills";
import "./Home.css";

/** The pitch and three doors. The index of patterns lives in the Library. */
export function Home() {
  const live = SCENARIOS.filter((s) => hasDemo(s.id)).length;
  const words = RESEARCH_DOCS.reduce((n, d) => n + d.words, 0);
  return (
    <div className="home">
      <section className="hero">
        <div className="hero__copy">
          <h1 className="hero__title">
            Every interface is a decision. <span className="hero__title-soft">Here are both.</span>
          </h1>
          <p className="hero__lede">
            Diptych is a field guide to interface design. {SCENARIOS.length} specific situations from building
            complex web and mobile apps, each built twice: once wrong, once right. Use both and feel the difference.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/library">Open the Library</Link>
            <Link className="btn" to="/skills">Install the skills</Link>
          </div>
        </div>
        <div className="hero__specimen">
          <HeroSpecimen />
          <p className="hero__caption">Same button, same backend. Click both.</p>
        </div>
      </section>

      <nav className="doors" aria-label="What is here">
        <Link to="/library" className="door">
          <span className="door__name">Library</span>
          <span className="door__what">Look a pattern up by topic, platform or principle, then try it.</span>
          <span className="door__n num">{SCENARIOS.length} patterns{live < SCENARIOS.length ? ` · ${live} live` : ", all live"} · {CATEGORIES.length} topics · {PRINCIPLES.length} principles</span>
        </Link>
        <Link to="/guides" className="door">
          <span className="door__name">Guides</span>
          <span className="door__what">The long-form research behind the patterns, with sources.</span>
          <span className="door__n num">{RESEARCH_DOCS.length} guides · {Math.round(words / 1000)}k words</span>
        </Link>
        <Link to="/skills" className="door">
          <span className="door__name">Skills</span>
          <span className="door__what">The same rules packaged for coding agents: build, review, overhaul.</span>
          <span className="door__n num">{SKILLS.length} skills</span>
        </Link>
      </nav>

      <section className="home__install" aria-labelledby="home-install">
        <h2 id="home-install" className="label">Give it to your agent</h2>
        <CopyLine text={INSTALL_ALL} />
      </section>
    </div>
  );
}
