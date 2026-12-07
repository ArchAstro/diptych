import type { Category, Principle, ResearchDoc, Scenario } from "./types";
import researchIndex from "virtual:research-index";

export const CATEGORIES: Category[] = [
  { slug: "foundations", index: "01", name: "Foundations", blurb: "Affordances, feedback, mapping and the laws of perception that sit under every screen." },
  { slug: "navigation", index: "02", name: "Navigation & Menus", blurb: "Getting people where they need to go: sidebars, tab bars, menus, palettes and URLs." },
  { slug: "forms", index: "03", name: "Forms & Input", blurb: "Labels, validation, keyboards and pickers. Where most data enters your product." },
  { slug: "data", index: "04", name: "Data & Views", blurb: "Tables, filters, search, empty and loading states for information-dense apps." },
  { slug: "collaboration", index: "05", name: "Multi-user", blurb: "Permissions, sharing, presence, conflicts, comments and notifications." },
  { slug: "feedback", index: "06", name: "Feedback & Overlays", blurb: "Dialogs, toasts, undo, tooltips and sheets: how the system talks back." },
  { slug: "visual", index: "07", name: "Visual Craft", blurb: "Hierarchy, type, spacing, color and motion that make an interface legible." },
  { slug: "mobile", index: "08", name: "Mobile Web", blurb: "Thumbs, safe areas, viewport quirks and touch-first interaction." },
  { slug: "accessibility", index: "09", name: "Accessibility", blurb: "Focus, contrast, labels and keyboard paths that make it work for everyone." },
  { slug: "color", index: "10", name: "Color", blurb: "Palettes, contrast, semantic meaning and dark themes built on perceptual color." },
  { slug: "typography", index: "11", name: "Typography", blurb: "Typefaces, scales, measure, leading and the details that make text effortless to read." },
  { slug: "spacing", index: "12", name: "Spacing & Layout", blurb: "Margins, padding, grids and rhythm: the invisible structure that groups and separates." },
  { slug: "systems", index: "13", name: "Design Systems", blurb: "Tokens, components and governance that keep a hundred screens feeling like one product." },
  { slug: "motion", index: "14", name: "Motion", blurb: "Easing, timing, choreography and the techniques that make movement explain instead of decorate." },
  { slug: "craft", index: "15", name: "Craft & Techniques", blurb: "The moves the best teams and the best agent design skills use to make interfaces feel exceptional." },
  { slug: "onboarding", index: "16", name: "Onboarding", blurb: "First runs, sign-up, permissions, checklists, tours, tips and announcements: getting people to value." },
  { slug: "ios-liquid-glass", index: "17", name: "iOS Liquid Glass", blurb: "Floating control chrome, concentric geometry, tint restraint and Reduce Transparency parity." },
  { slug: "ios-duo", index: "18", name: "iPhone Duo vs iPhone", blurb: "Postures, folds, vertical trailing strips, 50/50 split views and adaptive iOS chrome." },
];

export const PLATFORM_LABEL: Record<string, string> = {
  desktop: "Desktop",
  ios: "iOS",
  android: "Android",
  "mobile-web": "Mobile web",
  all: "All platforms",
};

const scenarioModules = import.meta.glob<Scenario[]>("@research/scenarios/*.json", {
  eager: true,
  import: "default",
});
const principleModules = import.meta.glob<Principle[]>("@research/principles*.json", {
  eager: true,
  import: "default",
});
const docBodies = import.meta.glob<string>("@research/*.md", { query: "?raw", import: "default" });

const catOrder = new Map(CATEGORIES.map((c, i) => [c.slug, i]));

export const SCENARIOS: Scenario[] = Object.values(scenarioModules)
  .flatMap((arr) => (Array.isArray(arr) ? arr : []))
  .filter((s) => s && s.id && s.bad && s.good)
  .sort((a, b) => (catOrder.get(a.category) ?? 99) - (catOrder.get(b.category) ?? 99));

export const SCENARIO_BY_ID = new Map(SCENARIOS.map((s) => [s.id, s]));

export const PRINCIPLES: Principle[] = Object.values(principleModules)
  .flatMap((arr) => (Array.isArray(arr) ? arr : []))
  .sort((a, b) => a.name.localeCompare(b.name));

export const PRINCIPLE_BY_ID = new Map(PRINCIPLES.map((p) => [p.id, p]));

export function principleName(id: string): string {
  return PRINCIPLE_BY_ID.get(id)?.name ?? id.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export const RESEARCH_DOCS: ResearchDoc[] = researchIndex;

/** Research note bodies are code-split; fetch on demand. */
export function loadResearchBody(slug: string): Promise<string> {
  const entry = Object.entries(docBodies).find(([path]) => path.endsWith(`/${slug}.md`));
  return entry ? entry[1]() : Promise.resolve("");
}

export function scenariosIn(category: string) {
  return SCENARIOS.filter((s) => s.category === category);
}

export function categoryOf(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
