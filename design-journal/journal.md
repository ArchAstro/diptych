# Diptych site overhaul: journal

## G0 Listen (answered by the user, 2026-12-06 ~9:00 PM MST, as option picks; no free text given)
1. What bothers you most? → **"Look and hierarchy, Structure / IA"**
2. The site's job / what you come to do → **"Look something up, Learn / browse, Show it to others"**
3. Delete / never change → **"Nothing is sacred"**
4. Taste anchors / non-negotiables → **"No anchors; propose"**

## Phase 1: See
- Seeing gate: the site is static content (185 scenarios, 181 principles, 19 research files), so every route is always populated. No fixture layer needed.
- Live path: there is no backend. `npm run build` passes at base 4c3fdcd; "live" = production build + GitHub Pages deploy.
- Baseline: `design-journal/shots/00-baseline` (8 routes × 8 viewports × light/dark = 128 captures, probes + component crops) and `00-baseline-full` (full-page, 390 + 1440).

### Route inventory
| Route | Count | Job (verb) | Depth | Height @1440 / @390 | Overlap |
|---|---|---|---|---|---|
| `/` Home | 1 | pitch + browse topics + find any pattern | 0 | 21,600 px / 58,000 px | repeats the topic list and every pattern card |
| `/patterns/:topic` | 17 | browse one topic | 1 | 2,350 / 5,370 | same cards as Home's index |
| `/p/:id` pattern | 185 | compare Bad vs Good (densest surface) | 2 | 2,900 / 3,980 | — |
| `/principles` | 1 | learn why | 1 | 40,400 / 57,200 | principles also appear as chips on patterns |
| `/research`, `/research/:slug` | 1 + 18 | read deeply | 1–2 | 2,300; 13,600 / 20,000 | — |
| ⌘K palette | — | look something up | 0 | — | third index of the same patterns |
| (none) | 0 | **show it to others / use the skills** | — | — | the site never mentions the skill library or how to install it |

### Noun → Job map
| Today (noun) | Job it serves | Proposed home | Fate | New path |
|---|---|---|---|---|
| Home = hero + 17-topic list + all 185 cards | pitch, browse, look up, all at once | **Home** = pitch and three doors only | RETHINK | 0 clicks |
| "Patterns" nav item (is Home) + 17 topic pages + Home index | look something up, browse | **Library**: one index, topic and platform as filters in the URL | MERGE (17 pages → 1 view; old URLs keep working) | 1 click, visible |
| `/principles` (one 40,000 px page) | learn why | a lens inside Library ("by principle") and on each pattern | MERGE | 1 click, visible |
| `/research` | read deeply | **Guides**, linked from each topic | TUNE | 1 click, visible |
| — | show it to others, use it | **Skills**: what the library is, install, run a review | NEW | 1 click, visible |
Top level today: Patterns · Principles · Research (3). Proposed: Library · Guides · Skills (3). The count does not drop; the reduction is 17 topic pages and the Home index collapsing into one Library, and Home losing 185 cards.

### Seven lenses
| Lens | Status | Evidence | Structural fix |
|---|---|---|---|
| 5-second comprehension | WEAK | 1440: clear headline, but nothing says there is a skill library to install. 390: headline and paragraph fill the first screen; the live specimen is below the fold | Home says what it is, shows one live diptych above the fold on phones, and offers the three jobs |
| IA shape | BROKEN | Noun-organised; the same 185 patterns are indexed three times (Home, topic pages, ⌘K); "Patterns" in the nav is the Home page | One Library; Home stops being the index |
| Hierarchy & focal point | WEAK | Pattern page at 1440: the demo, which is the lesson, starts 450 px down under breadcrumb, eyebrow, 56 px title and a serif paragraph. Topic page: 14 identical cards at one volume | Pattern page leads with the diptych; lists get one scannable row style |
| Chrome-to-content | WEAK | 390 pattern page: the floating Don't/Do switch sits on top of the demo it controls | Switch docks to the pane header |
| Visual voice | WEAK | Serif-on-paper editorial look is pleasant but generic; every surface is the same rounded card | Decided at G3 |
| Cross-device posture | BROKEN | 320: "Research" link covers the Search button on every route (probe FAIL). Research doc overflows 28 px at 320. Home is 58,000 px on a phone | Phone shell with its own nav posture; no 185-card page |
| Adjacent-chrome collision | WEAK | Research doc: the "On this page" list overlaps body links at 768 and below (probe FAIL at 5 widths) | TOC becomes a disclosure below 1024 |

### Triage (user-time % is my estimate: confirm)
| Surface | Time % | Bucket | Protected behaviours |
|---|---|---|---|
| Pattern page `/p/:id` | 55 | RETHINK layout | live Bad/Good demos unchanged; Reset per pane; phone Don't/Do switch; `[` `]` previous/next; principle chips expand; sources; `/p/:id` URLs; `/capture/:id` |
| Home | 15 | RETHINK | hero specimen stays interactive |
| Topic pages | 10 | MERGE into Library | `/patterns/:topic` URLs resolve |
| ⌘K palette | 8 | PROTECT + TUNE | ⌘K and `/` open it, instant, keyboard-first |
| Research index + doc | 7 | TUNE | doc slugs, heading anchors, reading time |
| Principles | 5 | MERGE | every principle still reachable, with its "used in" links |
| Shell | — | RETHINK | theme toggle + persistence, skip link, Back restores scroll, focus moves to main on navigation |
PROTECT by time: 8%.

### Baseline probe results (66 of 128 captures fail)
- Real: header overlap at 320 (all 8 routes); research-doc overlap at 320–768 and overflow at 320; scenario-duo overflow at 320 and 1 px at 390.
- Mine to fix in the config: three wrong `primary` selectors (home-index, pattern page at desktop, research doc) and a density check with no baseline.
- Not a defect: the 28 px "submit" button is inside the deliberately bad demo.

## G2 Diagnose (answered by the user, 2026-12-06 ~9:15 PM MST)
1. Structure → **"Agree as proposed"**
2. Protect list → **"Protect list is right"**
3. Time split → **"About right"**

## Phase 2 concepts (self-reviewed, awaiting G3)
- Live mocks: `site/src/concepts/` at `#/concept/<a|b|c>/<scenario-id>` (dev only). Artboard: `design-journal/artboard.html` (needs dev server on 5288).
- A Workbench (rail + two-up bench + paired spine), B Plate (top bar, numbered plate, serif), C Flip (no header, bottom command bar, one stage flipped with X).
- Shots: `design-journal/shots/01-concepts/` (full page) and `01-concepts-fold/` (first screen), 390 + 1440, light + dark.
- Probe failures left: only inside the Don't demo itself (its small buttons are the point). Fixed before asking: B 28px overflow at 390, B problem text running into the next column, A cramped phone header, sub-44px pager targets.

## G3 Choose (answered by the user, 2026-12-06 8:47 PM MST)
**"A · Workbench"**
