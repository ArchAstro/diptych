import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CopyLine } from "../components/CopyLine";
import { categoryOf, scenariosIn } from "../lib/data";
import { topicUrl } from "../lib/routes";
import { DOMAIN_SKILLS, INSTALL_ALL, SKILLS, WORKFLOW_SKILLS } from "../lib/skills";
import "./SkillsPage.css";

const ROLE: Record<string, string> = {
  "diptych-design": "Build. The entry point when making or changing UI; routes to the topic skills below.",
  "diptych-review": "Check. An adversarial review of a UI change with browser probes; blocks or approves.",
  "diptych-overhaul": "Redo. A gated, ticketed overhaul of a whole site or app the owner is unhappy with.",
  "diptych-storybook": "Catalogue. A systematic Storybook with every state of every component.",
};

export function SkillsPage() {
  useEffect(() => {
    document.title = "Skills — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);
  return (
    <div className="skills">
      <header className="skills__head">
        <h1>Skills</h1>
        <p>
          The Library, packaged for coding agents. {SKILLS.length} skills teach an agent the same Don’t → Do pairs you
          can try on this site, with the rules, numbers and checks behind them.
        </p>
      </header>

      <section className="skills__install" aria-labelledby="install-h">
        <h2 id="install-h" className="label">Install</h2>
        <ol>
          <li>
            <span>All {SKILLS.length} skills</span>
            <CopyLine text={INSTALL_ALL} />
          </li>
          <li>
            <span>Only some</span>
            <CopyLine text={`${INSTALL_ALL} --skill diptych-design --skill diptych-review`} />
          </li>
          <li>
            <span>See what is available</span>
            <CopyLine text={`${INSTALL_ALL} --list`} />
          </li>
        </ol>
        <p>Then ask your agent to build or review UI. It loads the skill that matches the work; you can also name one, for example “use diptych-review on this branch”.</p>
      </section>

      <section aria-labelledby="flow-h">
        <h2 id="flow-h" className="label">Four workflow skills</h2>
        <ul className="skills__rows">
          {WORKFLOW_SKILLS.map((s) => (
            <li key={s.name}>
              <code>{s.name}</code>
              <p>{ROLE[s.name]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="topic-h">
        <h2 id="topic-h" className="label">{DOMAIN_SKILLS.length} topic skills</h2>
        <ul className="skills__rows skills__rows--topics">
          {DOMAIN_SKILLS.map((s) => {
            const cat = s.topic ? categoryOf(s.topic) : undefined;
            return (
              <li key={s.name}>
                <code>{s.name}</code>
                <p>{s.when ? `Use when ${s.when}.` : s.what}</p>
                {cat ? (
                  <Link to={topicUrl(cat.slug)}>{scenariosIn(cat.slug).length} patterns in {cat.name}</Link>
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
