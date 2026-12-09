#!/usr/bin/env node
/**
 * Compiles Diptych's canonical research (guides, principles, scenarios)
 * and demo references into the modular `skills/` Agent Skill library.
 *
 * Run: node scripts/build-skills.mjs
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const RESEARCH = join(ROOT, "research");
const DEMOS = join(ROOT, "site/src/demos");
const SKILLS = join(ROOT, "skills");

const DOMAIN_META = [
  {
    slug: "foundations",
    name: "Foundations & Interaction Psychology",
    guide: "01-foundations.md",
    triggers: "designing affordances, button signifiers, click feedback, control mapping, choice lists, form proximity, navigation ordering, or undo vs confirmation flows",
    notFor: "low-level CSS token architecture (use diptych-systems) or WCAG ARIA mechanics (use diptych-accessibility)",
    rules: [
      "Every interactive control needs a clear signifier, immediate press feedback (< 100ms), and visible state change.",
      "Apply Hick's Law: cap top-level choices or group them meaningfully; never dump 20 flat options.",
      "Apply Gestalt Proximity: label-to-input gap must be clearly smaller than field-to-field gap.",
      "Apply Serial Position Effect: place primary navigation destinations at the start and end of bars.",
      "Prefer reversible Undo over modal confirmation dialogs for routine destructive actions.",
      "Apply Von Restorff Effect: one primary CTA per view; everything else recedes.",
    ],
    reminder: "You will drift toward flat un-signified text buttons, equal visual weight on every CTA, and confirmation modals for routine deletes. Don't.",
  },
  {
    slug: "navigation",
    name: "Navigation, Menus & Information Architecture",
    guide: "02-navigation.md",
    triggers: "building sidebars, bottom tab bars, dropdown menus, context menus, overflow menus, tabs, breadcrumbs, command palettes (⌘K), workspace switchers, settings IA, keyboard shortcuts, or deep-linked URLs",
    notFor: "table filtering, search inputs or list-detail side panels (use diptych-data) or modal dialogs (use diptych-feedback)",
    rules: [
      "On mobile (iOS/Android), expose 3–5 peer destinations in a bottom tab bar, never hidden in a hamburger drawer.",
      "Use real `<a href>` links for navigation and reflect view/filter/tab state in the URL for deep linking and Back.",
      "Keep command palettes (⌘K) instant (0ms open/close, keyboard-first, real links, result count announced).",
      "On desktop menus, open on mousedown/click cleanly, support arrow keys + Escape, and avoid dead hover gaps.",
      "Never let tabs wrap into two rows or hide overflow without a clear scroll cue or overflow menu.",
      "Measure bar crowding at every width from 320 to 1440 (including 1024 and 1280): no two header/nav children may overlap and no title may clip to a stub. Uncrowd by moving utility links into the account menu and collapsing labels to icons with tooltips, not with `overflow: hidden`.",
      "Reducing top-level destinations must not bury used features: anything with meaningful user-time keeps a visible one-tap path (chip, tab, inline section), never ⌘K-only.",
      "A link or button that jumps to a control ('Answer below', 'Review changes') opens whatever is collapsed around its target before moving focus; test it with the target collapsed.",
      "Keep settings organized by user mental model with search, not by backend database tables.",
    ],
    reminder: "You will drift toward hamburger drawers on mobile, `<div onClick>` nav items, and animated ⌘K palettes. Don't.",
  },
  {
    slug: "forms",
    name: "Forms, Inputs & Validation",
    guide: "03-forms.md",
    triggers: "building forms, text inputs, labels, inline editing, validation timing, error messages, password fields, toggles vs checkboxes, radio/select choice controls, date pickers, file uploads, mobile keyboards, or unsaved-changes guards",
    notFor: "ARIA form error wiring only (pair with diptych-accessibility) or mobile viewport zoom fixes (pair with diptych-mobile)",
    rules: [
      "Always use visible persistent `<label>` elements above inputs; never rely on placeholders as labels.",
      "Validate on blur / submit (reward early on fix, punish late on entry); never yell while the user is still typing.",
      "Keep submit buttons enabled until clicked, then show progress and focus the first invalid field on failure.",
      "Mark only the minority: if most fields are required, mark `(optional)` instead of cluttering with `*`.",
      "Use toggles only for instant-apply settings; use checkboxes when a Save/Submit step is required.",
      "Use exact `inputMode` / `type` / `autocomplete` attributes and `≥ 16px` font size on mobile inputs.",
    ],
    reminder: "You will drift toward placeholder-only inputs, disabled submit buttons with no explanation, and keystroke-by-keystroke red errors. Don't.",
  },
  {
    slug: "data",
    name: "Data Display, Tables, Filters & Dashboards",
    guide: "04-data.md",
    triggers: "building data tables, responsive mobile tables, filter chips, mobile filter drawers, scoped search, bulk actions, pagination, view switches (list/board/table), detail drawers, list-detail split views, timestamps, KPI dashboards, empty states, skeletons, or partial error states",
    notFor: "chart color palettes alone (pair with diptych-color) or typography numerals alone (pair with diptych-typography)",
    rules: [
      "Left-align text, right-align numbers with `tabular-nums`, keep headers sticky, and never truncate primary identifiers blindly.",
      "Every data view ships all 5 states: populated, loading (matching skeleton, delayed 150–300ms), empty (invites creation), partial error (preserves working regions), and no-filter-results (with 1-click clear).",
      "Show active filters as removable chips with live result counts and URL sync.",
      "Format timestamps relatively for recent events with exact absolute timestamps on hover/focus/detail.",
      "On mobile, transform dense tables into structured cards or prioritize key columns — never force awkward horizontal scrolling of 10-column grids.",
      "KPI cards show value + comparison delta + timeframe + trend context, not naked vanity numbers.",
      "A list-detail side panel is resizable (a `role=\"separator\"` that drags and moves with arrow keys, width remembered per user, clamped so the detail keeps its minimum) and collapses to a rail from a toggle in its header. At 340px it shows at most 3 rows of chrome before the first item: switch, search + primary action, one wrapping row of compact filter chips (guide §11.1).",
    ],
    reminder: "You will drift toward 'No data' empty states, centered numeric columns, and dashboards full of unlabeled vanity cards. Don't.",
  },
  {
    slug: "collaboration",
    name: "Multi-User Collaboration, Permissions & Sync",
    guide: "05-collaboration.md",
    triggers: "building share dialogs, role/permission presets, invite flows, @mentions without access, workspace switchers, presence indicators, live list updates, concurrent edit conflict resolution, optimistic UI sync, offline mobile queues, activity/audit logs, assignment pickers, notification preferences, or view-as-user previews",
    notFor: "single-user CRUD forms (use diptych-forms) or generic toast notifications (use diptych-feedback)",
    rules: [
      "Use human-readable role presets (Viewer / Commenter / Editor / Admin) before exposing raw permission matrices.",
      "When @mentioning someone without access, offer an inline 1-click grant-access prompt instead of silent failure.",
      "Make optimistic updates instant when success is likely, with clear rollback + retry on failure.",
      "Never jump a user's reading/editing position when live updates arrive — show a '3 new updates' pill instead.",
      "In concurrent edits, preserve both users' work and surface clear diff/merge options; never silently overwrite.",
      "On offline mobile, queue edits visibly, show sync status honestly, and let users keep reading/working.",
    ],
    reminder: "You will drift toward raw 40-checkbox permission tables, silent last-write-wins overwrites, and jarring live-list jumps. Don't.",
  },
  {
    slug: "feedback",
    name: "Feedback, Dialogs, Toasts & Overlays",
    guide: "06-feedback-overlays.md",
    triggers: "building modals, non-modal popovers, confirmation dialogs, type-to-confirm destructive flows, undo toasts, error toast timing, toast vs notification inbox, bottom sheets, iOS/Android native alerts/snackbars, touch tooltips, long-running jobs, permission-denied screens, or success states",
    notFor: "focus-trap implementation details (pair with diptych-accessibility) or sheet velocity physics (pair with diptych-motion)",
    rules: [
      "Reserve modals for decisions that truly block the parent task; prefer inline edits, popovers, or drawers otherwise.",
      "Use Undo toasts for reversible deletes; reserve confirm dialogs for irreversible loss and type-to-confirm for catastrophic workspace/data destruction.",
      "Never auto-dismiss error toasts or put critical actions only inside a 3-second toast.",
      "Keep persistent/actionable events in a notification inbox; use toasts only for ephemeral confirmations.",
      "Never rely on hover tooltips on touch devices or put interactive links/buttons inside hover tooltips.",
      "On permission-denied states, state what is blocked, why, and the exact path to request access.",
    ],
    reminder: "You will drift toward auto-dismissing error toasts, modal dialogs for every tiny action, and hover-only tooltips on mobile. Don't.",
  },
  {
    slug: "visual",
    name: "Visual Hierarchy, Elevation & Dark Mode",
    guide: "07-visual-design.md",
    triggers: "tuning visual hierarchy, choosing whitespace vs borders, shadow elevation, dark mode surface mapping, semantic color restraint, icon labels, line length, press feedback, or micro-interaction timing",
    notFor: "OKLCH palette math (use diptych-color) or full token/component architecture (use diptych-systems)",
    rules: [
      "Establish hierarchy with size, weight, and ink level (ink / ink-2 / ink-3) — at most 3 sizes per viewport region.",
      "Prefer whitespace and proximity over boxes and divider lines; declare elevation once (border OR shadow).",
      "Use layered, subtle, surface-tinted shadows from a top light source; never harsh single-blur black shadows.",
      "In dark mode, use deep tinted surfaces (not #000) and warm off-white text (not #fff); express elevation via lighter surface steps + subtle top inner highlight.",
      "Pair unfamiliar icons with text labels; icon-only is earned only by universal conventions.",
      "Constrain prose line length to 60–75ch for effortless scanning.",
    ],
    reminder: "You will drift toward nested bordered cards, pure #000/#fff dark mode, and icon-only toolbars nobody can decode. Don't.",
  },
  {
    slug: "mobile",
    name: "Mobile Web, Touch Targets & Safe Areas",
    guide: "08-mobile-web.md",
    triggers: "building responsive mobile web apps, touch targets, thumb-zone CTAs, safe-area insets (notch/home indicator), dynamic viewport height (100dvh), mobile input zoom prevention, virtual keyboard overlap, bottom sheets vs modals, or touch-safe hover actions",
    notFor: "desktop-only tables (use diptych-data) or native platform menus alone (pair with diptych-navigation)",
    rules: [
      "Minimum 44×44px touch targets on coarse pointers with ≥ 8px spacing between adjacent destructive/primary controls.",
      "Use `100dvh` / `100svh` instead of `100vh` so mobile browser chrome never clips bottom bars.",
      "Apply `env(safe-area-inset-*)` to fixed bottom bars, headers, and full-bleed gutters (with `viewport-fit=cover`).",
      "Set mobile form inputs to `≥ 16px` font-size to prevent iOS Safari auto-zoom on focus.",
      "Never hide actions behind `:hover` on touch devices; gate all hover styles with `@media (hover: hover) and (pointer: fine)`.",
      "Prefer bottom sheets over centered modals on phones, and place primary actions in the lower thumb zone.",
      "On phones the primary action (composer, send, approve) is visible without scrolling and never covered by a bottom bar or floating launcher; fixed + sticky chrome stays ≤ 30% of viewport height.",
      "Check compact headers for overlap, not just overflow: at 320 and 390 no control may sit on top of another and the title keeps at least ~12 readable characters. Collapse secondary actions into one overflow menu before shrinking the title.",
      "A group of options (composer footer, filter row, toolbar) wraps as rows on phones with each label on one line (`white-space: nowrap`) and the primary action at the trailing edge of the last row; never one control per row, never a label wrapped inside a control.",
      "Measure phones under touch emulation (Playwright `hasTouch: true`), or `(pointer: coarse)` and `(hover: none)` CSS never runs. A 24–32px visual control may keep its size when a pseudo-element extends its hit area to 44px and no `overflow` ancestor clips it.",
      "Anything hidden at a breakpoint is removed from the tab order too (`display: none` or `hidden`), not squeezed to zero width: a focus stop nobody can see is a keyboard trap in practice.",
    ],
    reminder: "You will drift toward `100vh`, 14px mobile inputs that trigger iOS zoom, sticky hover states, and centered desktop modals on phones. Don't.",
  },
  {
    slug: "accessibility",
    name: "Accessibility, WCAG 2.2, ARIA & Focus",
    guide: "09-accessibility.md",
    triggers: "auditing or implementing WCAG 2.2 AA compliance, text contrast, non-color status cues, `:focus-visible` rings, dialog focus traps and restoration, accessible form errors, icon button names, custom select/combobox ARIA, or `prefers-reduced-motion`",
    notFor: "visual styling aesthetics (use diptych-visual) or OKLCH palette generation (use diptych-color)",
    rules: [
      "Meet WCAG 2.2 AA: body text ≥ 4.5:1 (target 7:1+), large text & UI boundaries ≥ 3:1.",
      "Never communicate status by color alone — always pair color with icon/glyph + text.",
      "Keep `:focus-visible` outlines clear (`≥ 2px`, `outline-offset: 2px`, `forced-colors` safe); never `outline: none` without a replacement.",
      "Trap keyboard focus inside modal dialogs, support Escape, and restore focus to the trigger on close.",
      "Wire form errors with `aria-invalid`, `aria-describedby`, and `role='alert'` / live regions.",
      "Prefer native `<select>`/`<button>`/`<a>`; when building custom widgets, implement full WAI-ARIA APG keyboard and ARIA contracts.",
    ],
    reminder: "You will drift toward `outline: none`, unlabeled icon buttons, color-only status dots, and `<div onClick>` controls. Don't.",
  },
  {
    slug: "color",
    name: "Color Systems, OKLCH & Contrast",
    guide: "11-color.md",
    triggers: "building color palettes, OKLCH ramps, tinted neutrals, perceptual gradients, color-blind-safe status/dataviz palettes, auto-contrast badges/labels, disabled state contrast, avatar palettes, accent restraint, or multi-tenant brand theming",
    notFor: "dark-mode elevation architecture (pair with diptych-visual) or design token naming (pair with diptych-systems)",
    rules: [
      "Author palettes and gradients in OKLCH so lightness steps are perceptually uniform across hues.",
      "Tint neutrals subtly (chroma 0.004–0.015) instead of lifeless pure greys.",
      "Spend one sharp accent color; let neutrals carry 90%+ of the surface.",
      "Never put the solid accent on status pills, idle indicators or badges; it belongs to the single primary action per viewport.",
      "When changing a palette, screenshot the densest screen and migrate every leftover legacy hue (message bubbles, info banners, embedded widgets); a token swap that leaves old colors on the busiest surface is unfinished.",
      "Verify categorical data-viz and status palettes under deuteranopia/protanopia/tritanopia + pair with patterns/labels.",
      "Compute foreground ink contrast dynamically (WCAG / APCA) for user-generated or tenant brand colors.",
      "Never place grey text on colored surfaces — use a hue-matched low-chroma tint or verified high-contrast white/ink.",
    ],
    reminder: "You will drift toward HSL lightness ramps (where yellow looks neon and blue looks mud), grey text on colored banners, and 5 competing accent colors. Don't.",
  },
  {
    slug: "typography",
    name: "Typography, Fluid Scales & Internationalization",
    guide: "12-typography.md",
    triggers: "choosing type pairings, fluid type scales, line-height by size, uppercase tracking, tabular numerals, ambiguous glyphs (0/O/1/l/I), font loading CLS / metric fallbacks, smart truncation, `rem` user font-size respect, ragged vs justified text, or i18n text expansion",
    notFor: "general spacing/grid layout (use diptych-spacing) or copywriting tone (use diptych-craft)",
    rules: [
      "Limit to 1–2 font families; use a clear modular scale with `rem` intercepts so 200% browser zoom works.",
      "Tighten line-height as size grows (1.0–1.15 display, 1.5–1.65 body); tighten tracking slightly on large display, keep `0` on UI text, and track uppercase labels `+0.06em` to `+0.08em`.",
      "Never justify narrow web columns (causes rivers); use left-align with `text-wrap: balance` (headings) and `text-wrap: pretty` (paragraphs).",
      "Always use `font-variant-numeric: tabular-nums` on numbers that align or change, and use distinguishable-glyph monospace fonts for IDs/codes.",
      "Declare metric-matched `@font-face` fallbacks (`size-adjust`, `ascent-override`) to eliminate font-swap CLS.",
      "Design buttons, tabs, and nav labels to survive 30–50% i18n expansion (e.g. German/French) without clipping.",
    ],
    reminder: "You will drift toward `px` font sizes that break user zoom, `1.5` line-height on huge headings, proportional digits in tables, and untracked ALL CAPS. Don't.",
  },
  {
    slug: "spacing",
    name: "Spacing, Layout, Density & Logical Properties",
    guide: "13-spacing-layout.md",
    triggers: "building spacing token scales, padding vs gap, internal vs external spacing (Gestalt), optical alignment, concentric nested radii, density modes (compact/comfortable), max-width reading columns, alignment edges, mobile page margins, or RTL logical CSS properties",
    notFor: "component API design (use diptych-systems) or mobile safe areas (pair with diptych-mobile)",
    rules: [
      "Use a 4px non-linear spacing scale (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`) — zero arbitrary magic numbers.",
      "Enforce inner < outer spacing everywhere (label→input < input→input < group→group < section→section).",
      "Prefer parent `gap` (flex/grid) over child `margin` so components stay composable without margin-collapse hacks.",
      "Enforce concentric radii: `inner-radius = outer-radius - padding`.",
      "Optically align icons + text (slightly less padding on the icon side of buttons; align text baselines, not bounding boxes).",
      "Measure rows instead of eyeballing them: controls in one row share a center line, a text line, a height per kind and one gap value. Check with `diptych-review/scripts/component-lens.mjs` and read the 2x crop.",
      "Use CSS logical properties (`margin-inline`, `padding-block`, `inset-inline-start`) so RTL layouts work automatically.",
      "Inside narrow containers (side panels, inspectors, cards), grid columns are `minmax(0, 1fr)` and grid/flex items holding text get `min-width: 0`; long titles and chips truncate with an ellipsis. The default `min-width: auto` lets one nowrap chip push a row past its panel, and only that panel's scroller shows it (guide §5.4).",
    ],
    reminder: "You will drift toward equal padding and gap everywhere, child margins instead of container gap, and identical outer/inner border-radii. Don't.",
  },
  {
    slug: "systems",
    name: "Design Systems, Tokens & Component APIs",
    guide: "14-design-systems.md",
    triggers: "architecting design tokens, semantic vs primitive tokens, multi-theme / dark-mode token mapping, tenant theming with contrast guarantees, component API design (avoiding boolean prop explosion), button consolidation, density tokens, icon-set consistency, linting one-off values, preventing design-code drift, or writing component usage docs",
    notFor: "one-off landing page visual direction (use diptych-craft)",
    rules: [
      "Layer tokens cleanly: primitive (`blue-500`) → semantic (`--surface`, `--ink-2`, `--accent`) → component-scoped only when needed.",
      "Map dark mode semantically (surface/ink roles), never via `filter: invert()` or blind lightness flips.",
      "Replace boolean prop explosions (`isPrimary`, `isSmall`, `isDanger`, `isOutline`) with explicit discriminated `variant` and `size` unions.",
      "Consolidate redundant variants (kill the 'seven slightly different buttons' anti-pattern) and enforce a single icon library/stroke weight.",
      "Lint against raw hex/px one-off values so design and code stay synced.",
      "Before writing an override, find the cascade layer of the rule you are overriding: a rule inside `@layer` loses to any unlayered rule whatever its specificity. Put the override in the same or a later layer (or beside the unlayered rule) and confirm it in computed style.",
      "A control added to an existing row uses the same primitive as its neighbors (same component, size, chevron, states); a hand-built look-alike drifts the first time the primitive changes.",
      "Document component *when to use / when not to use* alongside live examples, not just prop tables.",
    ],
    reminder: "You will drift toward hardcoded hex colors, 9 boolean props on a Button component, and docs that only list TypeScript props. Don't.",
  },
  {
    slug: "motion",
    name: "Motion Physics, Choreography & Reduced Motion",
    guide: "15-motion.md",
    triggers: "designing UI animations, easing curves, durations, spring physics, list reorder (FLIP), container transforms, shared-axis tabs, modal entrance (never scale from 0), toast stacking, velocity-based sheet dismiss, stagger choreography, number tickers, remote cursors, sidebar layout jank, or instant keyboard shortcuts",
    notFor: "general accessibility focus rules (pair with diptych-accessibility)",
    rules: [
      "Animate only GPU-composited properties (`transform`, `opacity`); never animate `width`, `height`, `top/left`, or `box-shadow`.",
      "Default to `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for user-initiated responses; keep interaction transitions ≤ 200ms and exits ~25% faster than enters.",
      "Never animate keyboard-driven or 100+/day power actions (command palette open/close, tab switching by shortcut).",
      "Enter popovers/modals from `scale(0.95–0.96)` + `opacity: 0` anchored to origin — never from `scale(0)`.",
      "Cap stagger reveals at 6 items (`30–50ms` step) and play once on initial mount.",
      "Under `prefers-reduced-motion: reduce`, remove spatial movement (translate/scale/rotate) while keeping gentle opacity/color fades (`120ms`).",
    ],
    reminder: "You will drift toward animating `width`/`height`, scaling modals from `0`, adding 400ms eases to ⌘K, and forgetting reduced motion. Don't.",
  },
  {
    slug: "craft",
    name: "Craft Details, Perceived Speed & Anti-Slop",
    guide: "16-agent-design-skills.md",
    triggers: "polishing UI details, escaping AI-slop hero templates, replacing decorative structure with real information, spinner show-delay & min-display-time, focus after delete, Back scroll restoration, intent-based prefetch, touch-safe hover, real links, tooltip warm-up groups, worst-case content testing, or subtractive 'remove one accessory' passes",
    notFor: "macro information architecture (use diptych-navigation) or WCAG compliance fundamentals (use diptych-accessibility)",
    rules: [
      "Structure encodes information: no decorative eyebrows, 01/02/03 numbers on non-sequences, or three identical icon cards.",
      "Delay spinners `150–300ms` so fast requests never flash, and keep visible spinners on screen `≥ 300–500ms`.",
      "After deleting a list item, move focus to the next row (or previous if last) — never drop focus to `<body>`.",
      "Restore scroll position on Back navigation, and prefetch links on hover dwell (~65ms) or focus.",
      "Warm up tooltip groups: first tooltip waits ~500ms, adjacent tooltips open instantly while warm.",
      "Test every component with worst-case data (longest strings, empty, 1 item, 1000 items), finish browser surfaces (`::selection`, `scrollbar-gutter`, `theme-color`), and remove one accessory before shipping.",
    ],
    reminder: "You will drift toward flashing 80ms spinners, `<div onClick>` rows, lost focus after delete, and shipping the first draft without removing one accessory. Don't.",
  },
  {
    slug: "onboarding",
    name: "Onboarding, First Run & Feature Discovery",
    guide: "19-onboarding.md",
    triggers: "designing sign-up and first-run flows, welcome screens, setup questions and wizards, permission requests, first-run empty states, onboarding checklists, product tours, coach marks and tips, feature announcements and what's-new, invited-user and developer first runs, AI assistant first screens, or deciding how to measure activation",
    notFor: "form field mechanics such as labels and validation (use diptych-forms), general empty/loading/error states (use diptych-data), or dialog and tooltip mechanics alone (use diptych-feedback)",
    rules: [
      "Test the first run with no onboarding first. A tour is evidence of a UI problem; people who skip tutorials do as well as people who read them.",
      "Value before the ask: sort every step before first value into needed now, later or never. Accounts, permissions, invites, profile and payment wait for the step that needs them.",
      "Guidance is pulled, not pushed: trigger it from what the person is doing. Nothing instructional fires on app open, page load or straight after login.",
      "One guidance surface at a time. Never stack a welcome modal, a tour, a what's-new card and a chat greeting; only a legally required consent may interrupt first load.",
      "Tours are started by the user, aim for 1 step and never exceed 3, stay on one screen, and are replayable from Help. Ending one early is not final.",
      "Every first-run empty screen says what will appear there and offers one primary action, plus a template, an import or clearly labelled, removable sample data.",
      "Ask only questions whose answers visibly change the next screen. Say why you ask, preselect the recommended option, keep answers editable.",
      "Checklists hold at most 5 items, tick from real product events (never from clicks on the list), credit only steps that are really done, and can be collapsed, hidden and reopened.",
      "Ask for a permission when its feature is first used, after one benefit sentence; a no to your own ask never fires the system prompt, and a denial leaves a working product.",
      "Progress must not discourage: easy steps first, no 'Step 1 of 12', save at every step and resume where the person left off.",
      "Every hint is a record with rules: eligibility from behaviour, one at a time, a cooldown, a view cap, an end date, cancelled once the feature is used or the hint dismissed, state stored per person across devices.",
      "A tour step with buttons is a named dialog (headline + 'step 2 of 3'), not `role=\"tooltip\"`: focus is managed, Escape exits, nothing auto-advances, and a step whose target is missing or cannot fit is skipped.",
      "Invited people skip setup: show who invited them, sign in once, land in the thing they were invited to. Developers get a working test key inlined in a runnable snippet on the first screen.",
      "Size an announcement to the change (label → tip → banner → modal), never interrupt a task with it, give declines a neutral label of equal weight, and keep upgrade prompts out of teaching surfaces.",
      "Measure activation (an event that predicts retention) against a holdout that sees no tours or tips. Tour and checklist completion are diagnostics, not goals.",
    ],
    reminder: "You will drift toward a welcome carousel, a sign-up wall, permission prompts at launch, an auto-starting tooltip tour and a 'No data yet' first screen. Don't.",
  },
];

// 1. Load all principles
const principleFiles = readdirSync(RESEARCH)
  .filter((f) => /^principles.*\.json$/.test(f))
  .sort();

const principles = [];
const principleById = new Map();
for (const file of principleFiles) {
  const arr = JSON.parse(readFileSync(join(RESEARCH, file), "utf8"));
  for (const p of arr) {
    principles.push(p);
    principleById.set(p.id, p);
  }
}

// 2. Generate diptych-design/references/principles-index.md
const GROUP_ORDER = [
  ["norman", "Norman's Design Principles"],
  ["heuristic", "Usability Heuristics"],
  ["law", "Laws of UX"],
  ["gestalt", "Gestalt Perception"],
  ["cognitive", "Cognition"],
  ["color", "Color"],
  ["typography", "Typography"],
  ["spacing", "Spacing & Layout"],
  ["systems", "Design Systems"],
  ["motion", "Motion"],
  ["craft", "Craft & Anti-Slop"],
  ["onboarding", "Onboarding & First Run"],
  ["ios", "iOS, Liquid Glass & Duo"],
  ["other", "Other Principles"],
];
const knownKeys = new Set(GROUP_ORDER.map(([k]) => k));
const pIndexLines = [
  `# Diptych Principles Index (${principles.length} principles)`,
  "",
  "Canonical HCI, psychology, and interface engineering principles referenced across Diptych skills.",
  "",
];
for (const [key, label] of GROUP_ORDER) {
  const items = principles.filter((p) => (knownKeys.has(p.category) ? p.category : "other") === key);
  if (!items.length) continue;
  pIndexLines.push(`## ${label} (${items.length})`, "");
  for (const p of items) {
    const src = p.source ? ` ([${p.source.title}](${p.source.url}))` : "";
    pIndexLines.push(`- **${p.name}** (\`${p.id}\`): ${p.summary}${src}`);
  }
  pIndexLines.push("");
}
mkdirSync(join(SKILLS, "diptych-design/references"), { recursive: true });
writeFileSync(join(SKILLS, "diptych-design/references/principles-index.md"), pIndexLines.join("\n"));

// 3. Build every domain skill in DOMAIN_META
let totalScenarios = 0;
let totalSkills = 4; // diptych-design + diptych-review + diptych-overhaul + diptych-storybook

for (const dom of DOMAIN_META) {
  const scenPath = join(RESEARCH, "scenarios", `${dom.slug}.json`);
  const scenarios = JSON.parse(readFileSync(scenPath, "utf8"));
  totalScenarios += scenarios.length;
  totalSkills += 1;

  const skillDir = join(SKILLS, `diptych-${dom.slug}`);
  const refDir = join(skillDir, "references");
  mkdirSync(refDir, { recursive: true });

  // 3a. SKILL.md
  const tableRows = scenarios
    .map((s) => `| \`${s.id}\` | ${s.platform} | ${s.bad.title.replace(/\|/g, "\\|")} | ${s.good.title.replace(/\|/g, "\\|")} |`)
    .join("\n");

  const skillMd = `---
name: diptych-${dom.slug}
description: Apply Diptych ${dom.name.toLowerCase()} standards (${scenarios.length} Bad vs Good scenarios). Use when ${dom.triggers}. Not for ${dom.notFor}.
---

You are applying Diptych's **${dom.name}** standards.

## Core Rules (non-negotiable)

${dom.rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}

## Don't → Do Quick Reference (${scenarios.length} scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
${tableRows}

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read \`references/scenarios.md\`
- **Underlying HCI principles for ${dom.slug}**: read \`references/principles.md\`
- **Deep research notes & citations**: read \`references/guide.md\`

## Storybook

**If the repo has a Storybook** (a \`.storybook/\` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load \`diptych-storybook\`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run \`node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus\` at 390 and 1440 (\`<diptych-review>\` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** ${dom.reminder}
`;
  writeFileSync(join(skillDir, "SKILL.md"), skillMd);

  // 3b. references/scenarios.md
  const scenLines = [
    `# ${dom.name} — Worked Scenarios (${scenarios.length})`,
    "",
    "Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.",
    "",
  ];
  for (const s of scenarios) {
    const demoRel = `site/src/demos/${dom.slug}/${s.id}.tsx`;
    const hasLive = existsSync(join(ROOT, demoRel));
    scenLines.push(`## ${s.title} (\`${s.id}\`)`);
    scenLines.push(`**Platform:** ${s.platform} | **Principles:** ${s.principles.map((p) => `\`${p}\``).join(", ")}${hasLive ? ` | **Live demo:** \`${demoRel}\`` : ""}`);
    scenLines.push("");
    scenLines.push(`**Problem:** ${s.problem}`);
    scenLines.push("");
    scenLines.push(`### ✕ Don't — ${s.bad.title}`);
    scenLines.push(s.bad.description);
    for (const w of s.bad.why) scenLines.push(`- ✕ ${w}`);
    scenLines.push("");
    scenLines.push(`### ✓ Do — ${s.good.title}`);
    scenLines.push(s.good.description);
    for (const w of s.good.why) scenLines.push(`- ✓ ${w}`);
    scenLines.push("");
    scenLines.push("### Proven approaches");
    scenLines.push("| Approach | Use when | Trade-offs |");
    scenLines.push("|---|---|---|");
    for (const a of s.approaches) {
      scenLines.push(`| **${a.name.replace(/\|/g, "\\|")}** | ${a.when.replace(/\|/g, "\\|")} | ${a.tradeoffs.replace(/\|/g, "\\|")} |`);
    }
    if (s.sources?.length) {
      scenLines.push("");
      scenLines.push(`**Sources:** ${s.sources.map((src) => `[${src.title}](${src.url})`).join(" · ")}`);
    }
    scenLines.push("", "---", "");
  }
  writeFileSync(join(refDir, "scenarios.md"), scenLines.join("\n"));

  // 3c. references/principles.md
  const usedIds = new Set();
  for (const s of scenarios) for (const pid of s.principles) usedIds.add(pid);
  for (const p of principles) if (p.category === dom.slug) usedIds.add(p.id);
  const domPrinciples = [...usedIds]
    .map((id) => principleById.get(id))
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));

  const prLines = [
    `# ${dom.name} — Underlying Principles (${domPrinciples.length})`,
    "",
  ];
  for (const p of domPrinciples) {
    const src = p.source ? `\n  *Source:* [${p.source.title}](${p.source.url})` : "";
    prLines.push(`- **${p.name}** (\`${p.id}\`): ${p.summary}${src}`);
  }
  prLines.push("");
  writeFileSync(join(refDir, "principles.md"), prLines.join("\n"));

  // 3d. references/guide.md (self-contained copy of canonical research note)
  const guideSrc = readFileSync(join(RESEARCH, dom.guide), "utf8");
  writeFileSync(join(refDir, "guide.md"), guideSrc);
}

// 3e. Build unified `diptych-ios` skill (iOS Liquid Glass + iPhone Duo vs Normal iPhone)
{
  const lgScenarios = JSON.parse(readFileSync(join(RESEARCH, "scenarios/ios-liquid-glass.json"), "utf8"));
  const duoScenarios = JSON.parse(readFileSync(join(RESEARCH, "scenarios/ios-duo.json"), "utf8"));
  const iosScenarios = [...lgScenarios, ...duoScenarios];
  totalScenarios += iosScenarios.length;
  totalSkills += 1;

  const iosDir = join(SKILLS, "diptych-ios");
  const iosRef = join(iosDir, "references");
  mkdirSync(iosRef, { recursive: true });

  const lgRows = lgScenarios
    .map((s) => `| \`${s.id}\` | ${s.bad.title.replace(/\|/g, "\\|")} | ${s.good.title.replace(/\|/g, "\\|")} |`)
    .join("\n");
  const duoRows = duoScenarios
    .map((s) => `| \`${s.id}\` | ${s.bad.title.replace(/\|/g, "\\|")} | ${s.good.title.replace(/\|/g, "\\|")} |`)
    .join("\n");

  const iosSkillMd = `---
name: diptych-ios
description: Design and review native iOS 26/27 apps using Liquid Glass and iPhone Duo vs Normal iPhone adaptation standards (${iosScenarios.length} Bad vs Good scenarios). Use when building or auditing SwiftUI/UIKit interfaces, Liquid Glass floating chrome, GlassEffectContainer, TabView(.sidebarAdaptable), NavigationSplitView, ArrangementView, iPhone Duo postures (Closed/Flat/Book/Table), vertical trailing strips, fold/seam avoidance, sheet displacement, or Duo Split View multitasking. Not for web-only mobile CSS (use diptych-mobile).
---

You are a principal Apple-platform design engineer specializing in **iOS 26/27 Liquid Glass** and **iPhone Duo vs Normal iPhone** adaptive interfaces.

## Core Rules (non-negotiable)

### Liquid Glass
1. **Glass is for controls, never content.** Apply \`.glassEffect()\` / \`.buttonStyle(.glass)\` only to floating bars, toolbars, popovers, and primary pills; keep lists, cards, and media on opaque surfaces.
2. **Never stack glass on glass.** Group sibling controls in one \`GlassEffectContainer\` instead of nesting translucent surfaces.
3. **Tint restraint.** Keep navigation glass neutral; reserve tinted \`.glassProminent\` for one primary action.
4. **Concentric chrome.** Nest floating radii cleanly (\`inner = outer - inset\`) and honor Reduce Transparency / Increase Contrast with opaque + 1px hairline fallbacks.

### iPhone Duo vs Normal iPhone
5. **Respect the vertical trailing strip.** On iPhone Duo, top + bottom bars merge into one trailing vertical Liquid Glass strip in every posture **except** inner portrait (\`669×951pt\`). Never hand-roll a horizontal \`UITabBar\`.
6. **Adapt by geometry, not device checks.** Use \`TabView(.sidebarAdaptable)\`, \`NavigationSplitView\`, and \`ArrangementView\` — never branch on \`isDuo\` or drive layout from raw hinge angle.
7. **Respect the \`.fold\` reserved region.** Use even columns (2 or 4) even when flat so the gutter lands on the hinge; never put buttons, sliders, or custom modals across an active fold.
8. **Let system presentations displace.** Native sheets/alerts automatically slide off the fold (Book → trailing half; Table → sheet on bottom touch half, alert on top view half).
9. **Table posture = view on top, touch on bottom.** Keep video/canvas unobstructed in the angled top half and move controls/scrubbers to the flat bottom half.
10. **Title every strip item & read asymmetric Split View insets.** Vertical strips show icons only (overflow uses titles, low priority drops bottom → top); in Duo Split View, the leading app's strip sits on the **left** edge and the trailing app's sits on the **right**.

## Liquid Glass — Don't → Do (${lgScenarios.length} scenarios)

| Scenario ID | ✕ Don't | ✓ Do |
|---|---|---|
${lgRows}

## iPhone Duo vs Normal iPhone — Don't → Do (${duoScenarios.length} scenarios)

| Scenario ID | ✕ Don't | ✓ Do |
|---|---|---|
${duoRows}

## Progressive Disclosure (load on demand)

- **All ${iosScenarios.length} worked scenarios + 3 approaches + live demo paths**: read \`references/scenarios.md\`
- **Liquid Glass deep guide**: read \`references/liquid-glass.md\`
- **iPhone Duo vs Normal iPhone geometry & posture guide**: read \`references/iphone-duo.md\`
- **Underlying iOS principles**: read \`references/principles.md\`

**Reminder:** You will drift toward glass-on-glass cards, custom horizontal tab bars on Duo, odd 3-column grids that slice across the fold, and hardcoded right-edge padding in Split View. Don't.
`;
  writeFileSync(join(iosDir, "SKILL.md"), iosSkillMd);

  const iosScenLines = [
    `# iOS Liquid Glass & iPhone Duo — Worked Scenarios (${iosScenarios.length})`,
    "",
  ];
  for (const s of iosScenarios) {
    const demoRel = `site/src/demos/${s.category}/${s.id}.tsx`;
    const hasLive = existsSync(join(ROOT, demoRel));
    iosScenLines.push(`## ${s.title} (\`${s.id}\`)`);
    iosScenLines.push(`**Category:** ${s.category} | **Platform:** ${s.platform} | **Principles:** ${s.principles.map((p) => `\`${p}\``).join(", ")}${hasLive ? ` | **Live demo:** \`${demoRel}\`` : ""}`);
    iosScenLines.push("", `**Problem:** ${s.problem}`, "");
    iosScenLines.push(`### ✕ Don't — ${s.bad.title}`, s.bad.description);
    for (const w of s.bad.why) iosScenLines.push(`- ✕ ${w}`);
    iosScenLines.push("", `### ✓ Do — ${s.good.title}`, s.good.description);
    for (const w of s.good.why) iosScenLines.push(`- ✓ ${w}`);
    iosScenLines.push("", "### Proven approaches", "| Approach | Use when | Trade-offs |", "|---|---|---|");
    for (const a of s.approaches) {
      iosScenLines.push(`| **${a.name.replace(/\|/g, "\\|")}** | ${a.when.replace(/\|/g, "\\|")} | ${a.tradeoffs.replace(/\|/g, "\\|")} |`);
    }
    if (s.sources?.length) {
      iosScenLines.push("", `**Sources:** ${s.sources.map((src) => `[${src.title}](${src.url})`).join(" · ")}`);
    }
    iosScenLines.push("", "---", "");
  }
  writeFileSync(join(iosRef, "scenarios.md"), iosScenLines.join("\n"));

  const iosUsed = new Set();
  for (const s of iosScenarios) for (const pid of s.principles) iosUsed.add(pid);
  for (const p of principles) if (p.category === "ios") iosUsed.add(p.id);
  const iosPrinciples = [...iosUsed].map((id) => principleById.get(id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  const iosPrLines = [`# iOS Liquid Glass & iPhone Duo — Principles (${iosPrinciples.length})`, ""];
  for (const p of iosPrinciples) {
    const src = p.source ? `\n  *Source:* [${p.source.title}](${p.source.url})` : "";
    iosPrLines.push(`- **${p.name}** (\`${p.id}\`): ${p.summary}${src}`);
  }
  iosPrLines.push("");
  writeFileSync(join(iosRef, "principles.md"), iosPrLines.join("\n"));

  writeFileSync(join(iosRef, "liquid-glass.md"), readFileSync(join(RESEARCH, "17-ios-liquid-glass.md"), "utf8"));
  writeFileSync(join(iosRef, "iphone-duo.md"), readFileSync(join(RESEARCH, "18-iphone-duo.md"), "utf8"));
}

// 4. Validate every SKILL.md has valid YAML frontmatter (name + description)
const skillDirs = readdirSync(SKILLS)
  .filter((d) => d.startsWith("diptych-"))
  .sort();

let validFrontmatter = 0;
for (const d of skillDirs) {
  const md = readFileSync(join(SKILLS, d, "SKILL.md"), "utf8");
  const ok = /^---\nname:\s+[\w-]+\ndescription:\s+.+\n---/s.test(md);
  if (!ok) throw new Error(`Invalid frontmatter in skills/${d}/SKILL.md`);
  validFrontmatter += 1;
}

console.log(`Built ${totalSkills} skills (${validFrontmatter} validated SKILL.md files)`);
console.log(`Compiled ${totalScenarios} scenarios and ${principles.length} principles into skills/`);
