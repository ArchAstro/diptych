import raw from "virtual:skills-index";
import { CATEGORIES } from "./data";

export interface Skill {
  name: string;
  /** What it covers: the description up to "Use when". */
  what: string;
  /** When to reach for it. */
  when: string;
  /** What it is not for, if the description says. */
  not: string;
  kind: "workflow" | "domain";
  topic?: string;
}

const WORKFLOW = ["diptych-design", "diptych-review", "diptych-overhaul", "diptych-storybook"];
const TOPIC: Record<string, string> = { "diptych-ios": "ios-liquid-glass" };

function split(description: string) {
  const not = description.match(/\bNot for ([^.]*(?:\([^)]*\)[^.]*)*)\./)?.[1] ?? "";
  const rest = description.replace(/\s*Not for [\s\S]*$/, "");
  const m = rest.match(/^([\s\S]*?)\.\s*Use when\s+([\s\S]*?)\.?$/);
  return m ? { what: m[1].replace(/^Apply Diptych\s+/, "").replace(/\s+standards?\s*\(.*\)$/, ""), when: m[2], not } : { what: rest.replace(/\.$/, ""), when: "", not };
}

export const SKILLS: Skill[] = raw.map((r) => {
  const s = { name: r.name, description: r.description.replace(/`/g, "") };
  const slug = s.name.replace(/^diptych-/, "");
  const topic = TOPIC[s.name] ?? (CATEGORIES.some((c) => c.slug === slug) ? slug : undefined);
  return { name: s.name, ...split(s.description), kind: WORKFLOW.includes(s.name) ? "workflow" : "domain", topic };
});
export const WORKFLOW_SKILLS = WORKFLOW.map((n) => SKILLS.find((s) => s.name === n)).filter((s): s is Skill => Boolean(s));
export const DOMAIN_SKILLS = SKILLS.filter((s) => s.kind === "domain");
export const INSTALL_ALL = "npx skills add archastro/diptych";
