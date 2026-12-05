# Diptych — a field guide to interface design

Research + an interactive site that shows **bad vs good** design for atomic scenarios
in complex, multi-user web apps on desktop, iOS, Android and the mobile web.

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
  principles*.json        169 principles across 7 files (ids unique, referenced by scenarios)
  scenarios/*.json        168 atomic scenarios: problem, bad, good, 3 proven approaches, principles, sources
  SCHEMA.md               scenario schema

site/                     ← Vite + React + TS
  DEMOS.md                contract for building a live Bad/Good demo
  src/demos/<category>/<scenario-id>.tsx   one live demo per scenario (auto-discovered)
  src/demos/kit/          shared fictional product "Relay" (data, icons, primitives, CSS)

skills/                   ← Modular Agent Skill library (17 skills, `npx skills` ready)
  README.md               skill index & `npx skills` install instructions
  diptych-design/         router + build workflow + craft floor + anti-slop + 169 principles
  diptych-review/         adversarial P0–P3 design review rubric + worked self-audit
  diptych-<domain>/       15 self-contained domain skills (168 scenarios + guides)
scripts/
  build-skills.mjs        regenerates domain skills & references from research/
```

## Install Skills (`npx skills`)

```sh
# Full library (17 skills)
npx skills add archastro/designer

# Core build + review skills only
npx skills add archastro/designer --skill diptych-design --skill diptych-review

# List all available skills
npx skills add archastro/designer --list
```

## Running a Design Review

Once installed, invoke the review skill directly in your coding agent:

1. **Full adversarial UI / PR review** (P0–P3 findings, Before/After/Why table, Block/Approve verdict):
   ```text
   /diptych-review Review this page/PR for accessibility, 320px overflow, dark mode, motion, and craft defects.
   ```
2. **Targeted domain reviews** (load a focused checklist + Bad vs Good scenarios):
   - Accessibility & keyboard: `/diptych-accessibility`
   - Mobile web, touch targets & safe areas: `/diptych-mobile`
   - Anti-slop, spinner timing & polish details: `/diptych-craft`
   - Color, OKLCH & contrast: `/diptych-color`
   - Motion physics & reduced motion: `/diptych-motion`
   - Forms & validation: `/diptych-forms`
   - Tables, filters & dashboards: `/diptych-data`
3. **Build or redesign with Diptych standards** (routes automatically to matching domain skills + craft floor):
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
