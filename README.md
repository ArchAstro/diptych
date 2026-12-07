# Diptych — a field guide to interface design

**Live site:** [archastro.github.io/diptych](https://archastro.github.io/diptych/) · [iOS Liquid Glass](https://archastro.github.io/diptych/#/patterns/ios-liquid-glass) · [iPhone Duo vs iPhone](https://archastro.github.io/diptych/#/patterns/ios-duo)

Research + an interactive site that shows **bad vs good** design for atomic scenarios
in complex, multi-user web apps on desktop, iOS (including Liquid Glass & iPhone Duo), Android and the mobile web.

```
research/                 ← all research, written down with sources
  01-foundations.md       Norman, heuristics, Laws of UX, Gestalt, cognition, Cooper, Tidwell, Raskin
  02-navigation.md        nav, menus, IA, palettes, URLs
  03-forms.md             labels, validation, keyboards, pickers
  04-data.md              tables, filters, search, empty/loading/error states, dashboards
  05-collaboration.md     permissions, sharing, presence, conflicts, notifications
  06-feedback-overlays.md dialogs, toasts, undo, tooltips, sheets
  07-visual-design.md     type, spacing, color, motion, elevation
  08-mobile-web.md        touch targets, viewport, safe areas, keyboards
  09-accessibility.md     WCAG 2.2, ARIA patterns, focus
  10-site-design-brief.md design system for the site itself
  11-color.md             OKLCH palettes, contrast (WCAG/APCA), CVD, dark, data-viz, tenant color
  12-typography.md        faces, scales, leading, tracking, numerals, loading/CLS, i18n, rem
  13-spacing-layout.md    scales, padding vs gap, density, grids, optical alignment, RTL
  14-design-systems.md    tokens, component APIs, docs, governance, 19 systems compared
  15-motion.md            easing, durations, springs, choreography + 13 techniques with code
  16-agent-design-skills.md  20 agent design skills mined: 67 techniques, conflicts, how to write one
  17-ios-liquid-glass.md     iOS 26/27 Liquid Glass: control vs content, concentric chrome, legibility
  18-iphone-duo.md           iPhone Duo vs normal iPhone: postures, folds, vertical strips, Split View
  19-onboarding.md           first run, sign-up, permissions, setup, checklists, tours, tips, announcements, activation
  principles*.json           199 principles across 9 files (ids unique, referenced by scenarios)
  scenarios/*.json           203 atomic scenarios: problem, bad, good, 3 proven approaches, principles, sources
  SCHEMA.md                  scenario schema

site/                     ← Vite + React + TS
  DEMOS.md                contract for building a live Bad/Good demo
  src/demos/<category>/<scenario-id>.tsx   one live demo per scenario (auto-discovered, incl. Duo frame)
  src/demos/kit/          shared fictional product "Relay" (data, icons, primitives, CSS)

skills/                   ← Modular Agent Skill library (21 skills, `npx skills` ready)
  README.md               skill index & `npx skills` install instructions
  diptych-design/         router + build workflow + craft floor + anti-slop + 199 principles
  diptych-review/         adversarial P0–P3 design review rubric + capture driver, usability probes, component lens
  diptych-overhaul/       full-site IA + visual overhaul harness (gates, fixtures, run state)
  diptych-storybook/      systematic Storybook: taxonomy, permutation matrix, isolation refactors
  diptych-ios/            iOS 26/27 Liquid Glass + iPhone Duo vs Normal iPhone (17 scenarios)
  diptych-<domain>/       16 self-contained web/cross-platform domain skills (186 scenarios + guides)
scripts/
  build-skills.mjs        regenerates domain skills & references from research/
  install-local.mjs       syncs skills/ into ~/.agents/skills + ~/.claude/skills (`--check` to see drift)
```

## Install Skills (`npx skills`)

```sh
# Full library (21 skills)
npx skills add archastro/diptych

# Core build + review + iOS/Duo skills
npx skills add archastro/diptych --skill diptych-design --skill diptych-review --skill diptych-ios

# List all available skills
npx skills add archastro/diptych --list
```

Working on the skills themselves? Installed copies do not follow this checkout. After editing, run `node scripts/install-local.mjs` (or `--check` to see what is stale), then restart the agent session.

## Running a Design Review

Once installed, invoke the review skill directly in your coding agent:

1. **Full adversarial UI / PR review** (P0–P3 findings, Before/After/Why table, Block/Approve verdict):
   ```text
   /diptych-review Review this page/PR for accessibility, 320px overflow, dark mode, motion, and craft defects.
   ```
2. **iOS Liquid Glass & iPhone Duo review**:
   ```text
   /diptych-ios Review this SwiftUI/UIKit view for Liquid Glass layering, vertical strip chrome, fold avoidance, and Duo postures.
   ```
3. **Targeted domain reviews** (load a focused checklist + Bad vs Good scenarios):
   - Accessibility & keyboard: `/diptych-accessibility`
   - Mobile web, touch targets & safe areas: `/diptych-mobile`
   - Anti-slop, spinner timing & polish details: `/diptych-craft`
   - Color, OKLCH & contrast: `/diptych-color`
   - Motion physics & reduced motion: `/diptych-motion`
   - Forms & validation: `/diptych-forms`
   - Onboarding, first run, tours & tips: `/diptych-onboarding`
   - Tables, filters & dashboards: `/diptych-data`
4. **Build or redesign with Diptych standards** (routes automatically to matching domain skills + craft floor):
   ```text
   /diptych-design Build <feature> following the craft floor and domain standards.
   ```

## Run

```sh
cd site
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in site/dist (hash routing — host anywhere)
```

## Add a scenario

1. Append to `research/scenarios/<category>.json` (see `research/SCHEMA.md`).
2. Add `site/src/demos/<category>/<id>.tsx` exporting `Bad`, `Good`, `meta` (see `site/DEMOS.md`).

## Screenshots (visual review)

With the dev server on :5288, `cd site && npm run shots` dumps hi-res PNGs of every plate
(desktop 1440@2x, mobile 390@3x) plus site pages to `site/screenshots/`, with `index.html`
and per-topic contact sheets in `sheets/`. Options: `--ids a,b`, `--category color`,
`--theme dark`, `--variants desktop`, `--pages-only`, `--no-sheets`, `--out dir`.
Any plate renders chrome-free at `#/capture/<id>?theme=light|dark` (`&motion=1` keeps animation running).

Motion review: `npm run shots -- --filmstrip <id> --act "<selector>" [--slowmo 4] [--reduced] [--hover]`
clicks/hovers inside both panes and writes a timed frame strip to `site/screenshots/filmstrips/<id>.png`.
