# Diptych Design Skill Library

A modular, progressive-disclosure skill library distilled from **19 research guides**, **199 HCI/design principles**, and **203 interactive Bad vs Good scenarios** covering complex, multi-user web apps and native iOS 26/27 Liquid Glass + iPhone Duo experiences.

Built using the skill-authoring standards in `research/16-agent-design-skills.md`: trigger-rich routing descriptions, non-negotiable mechanical floors separated from taste, concrete Don't → Do pairs, exact mechanical numbers, and on-demand reference files.

---

## Architecture

```text
skills/
├── diptych-design/          # Router + core UI build workflow (start here)
│   ├── SKILL.md
│   └── references/
│       ├── craft-floor.md           # Non-negotiable mechanics (load before ANY edit)
│       ├── anti-slop-checklist.md   # 19-point pre-ship audit
│       └── principles-index.md      # All 169 principles grouped by topic
├── diptych-review/          # Adversarial UI/PR audit (P0–P3 + Block/Approve)
│   ├── SKILL.md
│   ├── references/
│   │   ├── review-rubric.md
│   │   └── site-self-audit.md
│   └── scripts/
│       ├── capture.mjs          # routes × viewports × themes: shots, probes, SHA, --baseline, --lens
│       ├── probes.mjs           # overlap, nav collision, chrome budget, reachability, touch hit areas, focus
│       ├── component-lens.mjs   # per-component 2x crops + peer alignment/consistency measurements
│       └── selftest.mjs         # mutation check for every probe and lens finding
├── diptych-overhaul/        # Full-site IA, usability & visual overhaul harness + journal
│   ├── SKILL.md
│   └── references/
│       ├── ia-and-usability-audit.md
│       ├── fixture-backend.md
│       ├── triage-and-parity.md
│       ├── anti-reskin-gate.md
│       ├── design-harness.md
│       ├── artboard-and-journal.md
│       └── award-craft-bar.md
├── diptych-storybook/       # Systematic Storybook: taxonomy, permutation matrix, isolation refactors
│   ├── SKILL.md
│   ├── references/
│   │   ├── component-taxonomy.md
│   │   ├── permutation-matrix.md
│   │   ├── refactoring-for-stories.md
│   │   └── storybook-setup.md
│   └── scripts/storybook-audit.mjs
└── diptych-<domain>/        # 16 self-contained domain skills (186 scenarios total)
    ├── SKILL.md                     # Triggers, rules, Don't → Do quick table
    └── references/
        ├── scenarios.md             # Full Don't/Do + 3 proven approaches + sources
        ├── principles.md            # Underlying HCI principles for this domain
        └── guide.md                 # Full research note with citations
```

## Skill Index (21 skills)

| Skill | Scope | Scenarios | Use when |
|---|---|---:|---|
| `diptych-design` | Router & build workflow | — | Building or redesigning any UI surface; routes to domain skills |
| `diptych-review` | Adversarial audit | — | Reviewing a UI, PR, screenshot, or prototype for defects |
| `diptych-overhaul` | Full-site IA & overhaul harness | — | Rethinking an entire product: hard user gates that cannot be pre-filled, fixture backend + usability probes, jobs-to-be-done IA, structurally distinct concepts, parity ledger, anti-reskin gate (scripted), design harness with independent verification, resumable run state with cleanup, visual journal |
| `diptych-storybook` | Systematic Storybook & state coverage | — | Setting up or extending Storybook for an app: component taxonomy, permutation matrix per type, refactoring seams so components render in isolation, stories as interaction/a11y/layout tests, resumable coverage ledger |
| `diptych-ios` | iOS Liquid Glass & iPhone Duo | 17 | Liquid Glass chrome, triple-deep TabSection nav, Duo vs normal iPhone postures, folds, vertical strips, Split View |
| `diptych-foundations` | Interaction psychology | 8 | Affordances, feedback, Hick's/Fitts's/Gestalt laws, undo vs confirm |
| `diptych-navigation` | Navigation & IA | 14 | Sidebars, tabs, menus, breadcrumbs, command palettes, deep links |
| `diptych-forms` | Forms & inputs | 14 | Labels, validation timing, errors, pickers, uploads, unsaved changes |
| `diptych-data` | Data & dashboards | 14 | Tables, filters, search, empty/loading/error states, pagination, KPIs |
| `diptych-collaboration` | Multi-user & permissions | 14 | Sharing, roles, presence, conflicts, optimistic sync, notifications |
| `diptych-feedback` | Feedback & overlays | 12 | Modals, toasts, bottom sheets, destructive confirmations, long jobs |
| `diptych-visual` | Visual hierarchy & dark | 10 | Hierarchy levers, spacing vs borders, shadows, dark mode, line length |
| `diptych-mobile` | Mobile web & touch | 10 | Tap targets, safe areas, `100dvh`, input zoom, virtual keyboards |
| `diptych-accessibility` | WCAG 2.2 & ARIA | 8 | Contrast, focus-visible, dialog focus, custom selects, reduced motion |
| `diptych-color` | Color & OKLCH | 10 | OKLCH scales, tinted neutrals, CVD, auto-contrast, tenant theming |
| `diptych-typography` | Typography & i18n | 10 | Type scales, leading, tracking, tabular numerals, font CLS, `rem` |
| `diptych-spacing` | Spacing & layout | 10 | Spacing tokens, margin vs gap, density, concentric radii, RTL |
| `diptych-systems` | Design systems | 10 | Tokens, component APIs, icon consistency, dark mapping, docs |
| `diptych-motion` | Motion & choreography | 12 | Easing, durations, springs, FLIP, velocity dismiss, instant shortcuts |
| `diptych-craft` | Craft & anti-slop | 12 | Hero composition, spinner delay, focus after delete, tooltip warm-up |
| `diptych-onboarding` | Onboarding & first run | 18 | Sign-up timing, permissions, setup questions, first-run empty states, checklists, tours, tips, announcements, invited and developer first runs |

## Install

Install the full library with [`npx skills`](https://skills.sh):

```sh
npx skills add archastro/diptych
```

Install specific skills only:

```sh
npx skills add archastro/diptych --skill diptych-design --skill diptych-review --skill diptych-ios
```

List all available skills in this repository:

```sh
npx skills add archastro/diptych --list
```

## Developing the skills locally

Installed copies (`~/.agents/skills`, `~/.claude/skills`) do not follow a checkout of this repo. After editing a skill:

```sh
node scripts/build-skills.mjs            # regenerate the domain skills
node scripts/install-local.mjs           # sync into the local agent directories (--check lists drift)
# from a project where `playwright` resolves:
node <repo>/skills/diptych-review/scripts/selftest.mjs
```

## Regenerate from canonical research

When `research/scenarios/*.json`, `research/principles*.json`, or `research/*.md` change, rebuild all generated references and domain skills:

```sh
node scripts/build-skills.mjs
```
