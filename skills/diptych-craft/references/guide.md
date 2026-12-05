# 16 — Agent design skills: what the best AI design rulesets teach, and how they are written

Scope: design skills, rulesets and prompt blocks written **for AI agents**, plus the human craft guides they draw on. Two goals: (a) mine the concrete techniques they teach, each with a worked BEFORE → AFTER, and (b) learn how the best ones are *written* so we can write our own.

Companion files: [principles-craft.json](./principles-craft.json) (new principles) · [scenarios/craft.json](./scenarios/craft.json) (12 live-mock scenarios). Related: [07-visual-design.md](./07-visual-design.md), [10-site-design-brief.md](./10-site-design-brief.md), [12-typography.md](./12-typography.md), [14-design-systems.md](./14-design-systems.md). Motion-only topics are left to `scenarios/motion.json`. Elevation (§3.5) is already a live scenario as `visual-shadow-elevation`, so craft does not duplicate it.

Citation keys `[S#]` and `[L#]` resolve in §9 Sources. Quotes are ≤15 words; everything else is paraphrase.

---

## 0. TL;DR (the 12 moves that recur across nearly every source)

1. **Name the defaults you are escaping.** Models converge on the statistical middle (Inter, purple gradient, three equal cards). Every strong skill lists those defaults by name [S1][S2][S3][S9][S13][L1].
2. **Ground in the subject.** Product, audience and the page's one job come first. Visual choices come from the subject's own materials and vernacular [S1][L2].
3. **Plan tokens before code.** Write 4–6 named colors, type roles, a layout concept and one signature element. Review that plan for genericness, then build [S1][S14][L2].
4. **Spend boldness once.** Put one memorable element on the page and keep the rest disciplined [S1][S9][L1].
5. **Structure must carry information.** Eyebrows, 01/02/03 numbers, dividers and cards appear only when they encode something real [S1][S9][S13][S14].
6. **Scale ambition by mode.** Marketing (Persuade) surfaces get commitment. Tools (Operate) get precision, density and familiar patterns [S9][S13].
7. **Ship every state.** Hover, focus, active, disabled, loading, empty, error, success, long and missing content [S5][S9][L1].
8. **Finish the browser surfaces.** Selection color, scrollbars, focus rings, tabular numerals, curly quotes, `…` [S5][S7][S9].
9. **Keyboard and touch are first-class.** Use real links, `:focus-visible`, hover gated by `(hover: hover)`, hit areas of at least 24px (44px on touch) [S5][S7][S8].
10. **Perceived speed is a design material.** Use optimistic updates, delayed spinners with a minimum display time, prefetch and scroll restoration [S5][S7].
11. **Critique subtractively and by looking.** Render screenshots at real sizes, then remove one accessory [S1][S9][S14][L1].
12. **Turn corrections into rules.** Each "no, not like that" becomes a dated DESIGN.md rule with a *Why* [S8 learn-taste][S15].

```
                 ┌──────────── HOW STRONG DESIGN SKILLS STEER AN AGENT ────────────┐
 brief ─▶ ground subject ─▶ pick MODE ─▶ token plan ─▶ genericness review ─▶ build
                                                                               │
          learn-taste ◀── user corrections ◀── critique (render, P0–P3) ◀── craft floor
          (DESIGN.md)                           remove 1 accessory          (mechanical)
                 └────────────────────────────────────────────────────────────────┘
```

---

## 1. Source-by-source table

| # | Source | Owner / author | Form | How it is organized | Best concrete rules (paraphrased) |
|---|---|---|---|---|---|
| S1 | **frontend-design** skill | Anthropic (`anthropics/skills`) | SKILL.md | Role framing (design lead with a demanding client) → ground in subject → principles (hero, type, measure, typographic tells, structure, motion, copy) → process (calibration list, two-pass plan) → restraint and self-critique → writing | Lists 5 named AI clusters to avoid (cream+serif+terracotta; near-black+one accent; broadsheet hairlines; SaaS card kit; template chrome such as eyebrows, middle dots and arrow links). The brief overrides the list. Lines under 80 characters. Number only true sequences. Remove one element before finishing. "Spend your boldness in one place." |
| S2 | **Prompting for frontend aesthetics** cookbook | Anthropic (Prithvi Rajasekaran, Oct 2025) | ~400-token prompt blocks | Diagnosis ("on distribution" convergence) → 3 strategies (guide dimensions, name inspirations, call out defaults) → 4 dimensions (type, color, motion, backgrounds) → isolated typography block → theme-lock block | Dominant colors with sharp accents beat timid, even palettes. Use one orchestrated page load with staggered delays. Weight extremes 100/200 vs 800/900. Size jumps of 3× or more. Says to "State your choice before coding." |
| S3 | **Improving frontend design through Skills** (blog) | Anthropic | Essay | Problem (distributional convergence) → why skills (load on demand) → before/after → how to write skills | Pitch guidance at the "right altitude": no hardcoded hex values, but nothing so vague it assumes shared context. Keep it compact. End with a reminder to resist the common choices. Bundle scripts for boilerplate. |
| S4 | **canvas-design / theme-factory / web-artifacts-builder** | Anthropic | SKILL.md ×3 | canvas: philosophy .md → expression → refinement pass. theme-factory: showcase → user picks → apply. artifacts-builder: workflow + short anti-slop note | The refinement pass polishes what exists and adds nothing new. Text is minimal and integrated. The artifacts skill bans excessive centering, purple gradients, uniform rounded corners and Inter. Theme = palette + font pair, confirmed by the user before it is applied. |
| S5 | **Web Interface Guidelines** (+ `command.md`, `web-design-guidelines` agent skill) | Vercel (from Rauno's list) | Checklist with 8 sections; the agent skill fetches rules live and reports `file:line` | Interactions · Animations · Layout · Content · Forms · Performance · Design · Vercel copy | Hit area of at least 24px (44px mobile). Spinner show-delay 150–300ms and minimum visible time 300–500ms. URL holds the state. Optimistic updates with rollback. Restore scroll on Back. Use real `<a>`. Tooltip groups: first delayed, rest instant. Two or more shadow layers plus a semi-transparent border. Concentric radii. Tabular numerals. `text-wrap: balance`. `color-scheme` and `theme-color`. Never `transition: all`. |
| S6 | **vercel.com/design.md** | Vercel | DESIGN.md agent skill | Purpose → priority order → canvases (doc, marketing, deck, graphic) → 4 passes → tokens/CSS API → Do/Don't | Design in monochrome; color only for meaning, paired with a non-color cue. Geist weights 400/450/500/600. Tracking from −0.06em (40–96px) to −0.02em (small). Radius 6 (controls) and 8 (surfaces). No shadow tokens: no "fake depth". No eyebrows, em dashes, gradients, glass or nested cards. Never invent metrics. |
| S7 | **interfaces.rauno.me** | Rauno Freiberg | Living checklist + footnotes | Interactivity · Typography · Motion · Touch · Optimizations · Accessibility · Design | No dead gaps in lists (pad items instead). Decorative glows get `pointer-events: none`. No weight change on hover. Weights ≥400. Interaction motion ≤200ms. Menus open on `mousedown`. ↑/↓ to move through lists and ⌘⌫ to delete. Disabled buttons get no tooltips. Empty states prompt creation, optionally with templates. Prediction cone in nested menus. |
| S8 | **emilkowalski/skills** (emil-design-eng, learn-taste, break-ui, mobile-native, remove-animations…) | Emil Kowalski | ~20 single-verb skills + router (`ask-emil`) | Philosophy → decision frameworks → values tables → required Before/After/Why review table | Never animate keyboard or 100+/day actions. Hover gated by `(hover:hover) and (pointer:fine)`. **break-ui**: a dev-only toggle between Demo, Worst case, Empty, One and Huge; break reports are rated Broken/Ugly/Fragile. **learn-taste**: corrections become DESIGN.md rules with a *Why* and a dated quote. **mobile-native**: tap highlight, `touch-action: manipulation`, 16px inputs, `dvh`/`svh`. |
| S9 | **Impeccable** (skill + 62-rule detector) | Paul Bakaus (forked from S1, Apache-2.0) | 1 skill, 24 commands, ~50 reference files, CLI, Chrome extension | Modes (Persuade / Operate / Read / Experience) → command table → `craft-floor.md` (Verify / Refuse) loaded before *any* UI edit → critique rubric (Nielsen 0–4, cognitive load, P0–P3) → polish triage order | "The brief wins." Refinement keeps the existing look; a redesign replaces it. Banned: identical icon+heading card grids, the hero-metric template, eyebrows ("no brief earns it back"), gradient text, side-stripe borders, glyph or emoji icons, mono as a "technical" costume. Theme the selection, caret, scrollbars and focus. Body measure 65–75ch. More space above a heading than below. |
| S10 | **taste-skill** (`design-taste-frontend`) | Leonxlnx (community) | Skill + Node scripts (`deal.mjs`, `gate.mjs`, `shoot.mjs`) | Reads the brief, deals palette and fonts by script, then runs a finish gate (max 3 rounds) that renders at several widths | Equal left and right content edges. Real photos and product UI, never empty visuals. Shaders only on tech or gaming pages. The gate fails placeholder text, invented addresses and contrast drops. |
| S11 | **ui-skills / baseline-ui** | ibelick (Julien Thibeault) | Constraint skill: apply going forward, or `/baseline-ui <file>` → violation / reason / fix | Stack · components · interaction · animation · typography · layout · performance | One accent per view. No glow or gradients when neutral styling works. `will-change` only while animating. `h-dvh` rather than `h-screen`. No arbitrary z-index. *(Only partially retrieved, see §8.)* |
| S12 | **shadcn/ui skill** | shadcn | Project-aware skill (`shadcn info --json`, docs/search) | Read config → find component → enforce composition | `FieldGroup` for forms, `ToggleGroup` for option sets, semantic colors, base-library-correct APIs. Compose existing parts rather than hand-rolling. |
| S13 | **Frontend prompt instructions** | OpenAI | Copy-paste system prompt | "Build with empathy" (context, audience, workflows) → "Design instructions" | Map controls to jobs: swatches for color, segmented controls for modes, steppers for numbers. Card radius ≤8px. No in-app instructional text. No nested cards; sections are full-width bands. No gradient orbs or bokeh. Letter spacing 0. Don't scale type with viewport. Stable dimensions so hover doesn't shift layout. |
| S14 | **Designing delightful frontends with GPT-5.4** | OpenAI | Blog + prompt | Hard rules → anti-generic rules → references → constraints → content → verification | The first viewport reads "as one composition, not a dashboard." The brand test: hide the nav and ask if the hero could be anyone's. No cards by default and never in the hero. Upfront limits: one H1, ≤6 sections, 2 typefaces, 1 accent, 1 primary CTA. Verify with Playwright at several viewports. |
| S15 | **DESIGN.md spec** (Stitch) | Google Labs (Apache-2.0, Apr 2026) | YAML tokens + 8 ordered markdown sections; CLI linter | Overview · Colors · Typography · Layout · Elevation · Shapes · Components · Do's and Don'ts | A persistent design context for any agent. Token references use `{path}` syntax. The linter warns on missing sections, rejects duplicates and checks WCAG contrast. |
| S16 | **v0 system prompt** (unofficial mirrors) | Vercel (leaked or reconstructed, not official) | System prompt | Color, typography and layout limits | 3–5 colors (1 brand, 2–3 neutrals, 1–2 accents). Max 2 font families. No purple or violet and no gradients unless asked. `text-balance`/`text-pretty`. *Treat as weak evidence.* |
| S17 | **Details that make interfaces feel better** (+ `/make-interfaces-feel-better` skill) | Jakub Krehel | Essay → agent skill | 11 techniques with values | `text-wrap: balance` on titles, `pretty` on body. Outer radius = inner radius + padding. 3-layer shadow ring `0 0 0 1px rgb(0 0 0/.06)` instead of a border. Image outline `1px rgb(0 0 0/.1)` with offset −1px. Less padding on the icon side of a button. |
| S18 | **Why your AI keeps building the same purple gradient website** | prg.sh | Essay | Cause → fixes | Traces the default to Tailwind UI's `bg-indigo-500` demos copied across the web. Fix: constraints, named inspirations, banned defaults, several directions. |
| S19 | **Refactoring UI** (human source behind many rules) | Adam Wathan & Steve Schoger | Book of tactics | Hierarchy · layout · type · color · depth · images · finishing touches | Emphasize by de-emphasizing. Labels are a last resort. Start with too much white space. Avoid grey text on colored backgrounds. Shadows can use two layers. Empty states deserve design. |
| S20 | **awesome-claude-skills** | ComposioHQ (list) | Index | Category list | Design entries are mostly the Anthropic set plus swiftui-design-skill, anydesign (image/URL → design.md), theme and brand packs. Good discovery, little technique. |
| L1 | **local skill interaction-design** | user | SKILL + refs | Operating order (foundations → interaction model → motion → self-critique) → parts A–E → Before/After/Why review table | Anti-slop hard-rule table. Banned copy: "Elevate your workflow", seamless, empower… Buttons answer: what happens, why click, can I trust it. Same verb through the flow ("Publish" → "Published"). |
| L2 | **local skill beautify-page** | user | SKILL + aesthetics prompt | Modes (Build / Polish / Meta-prompt / Motion) → ground → token sheet + uniqueness check → foundations → motion budget → "not-generic second pass" | Second pass: name 3 generic elements and replace each with something only this brand could own. Report shape: Plan / What changed / Still generic? / Verify. |
| L3 | **local skill review-interactions** | user | Review skill | 10 standards → escalation triggers → remedy hierarchy (delete first) → table + verdict tiers → Block/Approve | "Default to flagging. Approval is earned." |
| L4 | **local skill find-interaction-opportunities** | user | Read-only audit | Gate (frequency, purpose, speed, function) → hunt list → opportunities table + **rejected candidates** + verdict | Cap of 5–7 suggestions. Listing what was rejected is required. "Restraint is the product." |
| L5–L9 | **local skills sharpen, stop-slop, copywriting, copy-editing, design-options** | user (stop-slop by Hardik Pandya) | Process skills | sharpen: 7-element spec. stop-slop: rules + 5-dimension score (revise below 35/50). copywriting: diagnose A/B/C + 3-question gate. copy-editing: Seven Sweeps. design-options: bounded numbered memo | Copy swap test: could a competitor write this exact sentence? Bans "Not X. Y." reveals and "No X, no Y, no Z" lists. The exemplar is the highest-value element of a brief. Present 3 numbered options plus a recommendation. |

---

## 2. Why agents need these skills (the mechanism)

1. **Distributional convergence.** Without a steer, a model samples the most common choice, so its "taste" is the average of the web [S3]. Safe defaults dominate the training data.
2. **The purple has a traceable cause.** It comes from Tailwind UI's indigo-500 demo buttons, copied everywhere [S18].
3. **Banning one default creates the next one.** Even with the cookbook prompt, outputs drifted to Space Grotesk [S2][S3]. So skills (a) ban categories, not single fonts, and (b) end with a "resist the common choice" reminder [S3]. Impeccable goes further: a deterministic `overused-font` detector rule [S9].
4. **Mode matters.** The same anti-slop rules wreck a dense admin tool if applied blindly. OpenAI: operational tools should be "quiet and dense" [S13]. Impeccable: on Operate and Read surfaces, ambition shows as precision and restraint [S9].

---

## 3. Technique catalogue (deduplicated), each with BEFORE → AFTER

Format: **Technique** — what to do (sources). Then `BEFORE → AFTER` as concrete CSS or spec.

### 3.1 Aesthetic direction and anti-slop

1. **Name the convergent defaults and refuse them unless the brief asks** [S1][S2][S9][L1][L2].
   - BEFORE: `font-family: Inter; background: linear-gradient(135deg,#667eea,#764ba2);` with H1 "Elevate your workflow" and three icon cards.
   - AFTER: the plan names its escape. *"Subject: freight-claims software. World: carbon-copy shipping forms. Type: IBM Plex Sans Condensed + Plex Mono for waybill numbers. Paper `#F2EFE6`, ink `#1B1B1B`, stamp red `#C8321E` (one accent)."*
2. **Ground in the subject before choosing a look** [S1][L2]. State the product in one concrete sentence, a specific persona, the page's one verb and what the visitor must believe after 10 seconds.
   - BEFORE: "Modern SaaS landing page for our AI tool."
   - AFTER: "Ledgerline reconciles Stripe payouts to QuickBooks for 5–50 person agencies. Job: start trial. After 10s they believe: month-end close goes from 2 days to 20 minutes."
3. **Token plan, then a genericness review, then code** [S1][S14][L2].
   - BEFORE: colors invented inline as the build proceeds (`#6366f1`, `#8b5cf6`, `#a78bfa`…).
   - AFTER: `--paper #F2EFE6 · --ink #1B1B1B · --muted #6B675E · --rule #D9D4C7 · --stamp #C8321E`. Display: Plex Condensed 600. Body: Plex Sans 400. Layout: a left-aligned 7/5 split. Signature: a live "claim form" that fills itself in. Then check: "would I ship this plan for any SaaS?" If yes, revise the free axes.
4. **Spend boldness once** [S1][S9][L1].
   - BEFORE: gradient H1, glowing CTA, animated blob background, tilted 3D cards, and a marquee of logos.
   - AFTER: a single signature (an oversized condensed headline set across the fold), with everything else quiet: flat paper background, one red button, no other effects.
5. **The brand test and the swap test** [S14][L7]. Hide the nav. Could this hero belong to another company? Could a competitor say this exact sentence?
   - BEFORE: "The all-in-one platform to streamline your operations."
   - AFTER: "Close the books on payout day. Ledgerline matches every Stripe payout to its QuickBooks deposit."
6. **Atmosphere from the subject's world, not generic decoration** [S2][S9][S13][S6].
   - BEFORE: `radial-gradient` purple orbs plus `backdrop-filter: blur(40px)` glass cards.
   - AFTER: a faint ruled-ledger texture (because the product is about ledgers), or pure flat paper. Stripes and grids only when a real map, blueprint or ledger sits under them [S9].
7. **Scale ambition to mode** [S9][S13]. Persuade: commit. Operate: use dense familiar patterns, letter spacing 0, ≤8px card radius, no hero type in panels [S13].
   - BEFORE: dashboard panel titles at 40px with display tracking.
   - AFTER: panel titles at 14/20 weight 600. Hero-scale type only on true heroes.

### 3.2 Typography moves

8. **One or two families, chosen for this subject, with a clear scale** [S1][S2][S6].
   - BEFORE: Inter 400/500 at 14/15/16/17/18/20.
   - AFTER: display + body pair; steps ≥1.25×; a display weight with real contrast (Anthropic suggests extremes such as 200 vs 800 on marketing; for tools, keep 400/600).
9. **No weight change on hover or selection** [S7]. It causes reflow and jitter.
   - BEFORE: `.tab:hover{font-weight:600}`
   - AFTER: `.tab:hover{color:var(--ink)}` with a fixed weight. Selected state uses color and an indicator.
10. **Weights ≥400 for UI text; medium headings 500–600** [S7]. BEFORE: body `font-weight:300` grey on white. AFTER: 400 at ≥4.5:1.
11. **Balanced headings, pretty paragraphs** [S5][S16][S17].
    - BEFORE: an H1 that breaks as "Close the books on payout / day."
    - AFTER: `h1,h2,h3{text-wrap:balance} p{text-wrap:pretty}` gives two even lines and no orphan.
12. **Tabular numerals wherever numbers change or compare** [S5][S7][S17]. BEFORE: a timer `1:11` → `1:08` that jiggles. AFTER: `font-variant-numeric: tabular-nums`. Some faces change glyph style with it, so check.
13. **Tracking by size** [S6][S9][S13]. BEFORE: `letter-spacing:-0.05em` on 14px UI. AFTER: −0.02 to −0.04em only at display sizes (Vercel −0.06em at 40–96px). Floor −0.04em [S9]. 0 on UI text [S13].
14. **Measure 65–75ch, under 80 characters** [S1][S9]. BEFORE: a 1100px paragraph. AFTER: `max-width: 68ch`.
15. **Typographic hygiene** [S5][S6]. BEFORE: `"Loading..."`, `'quotes'`, `10 MB` breaking across lines. AFTER: `Loading…` (single glyph), curly quotes, `10&nbsp;MB`, `⌘&nbsp;K`.
16. **Kill typographic tells** [S1][S9][S6]: an eyebrow over every section, single-word gradient accents in headlines, middle-dot metadata, arrows on every link, mono used as a "technical" costume.
    - BEFORE: `FEATURES` (11px, tracked caps, accent) above "Everything you need to *ship faster*" with a gradient on one word.
    - AFTER: a heading that states the claim, "Matches 2,400 payouts in the time it takes to open QuickBooks," in plain ink.

### 3.3 Color moves

17. **Dominant + one sharp accent beats an even palette** [S2][S11][S14]. BEFORE: 5 equally saturated feature colors. AFTER: neutrals carry 90%+; one accent marks the primary action and the current state.
18. **Monochrome-first for product surfaces** [S6]. Color only carries meaning, always with a second cue. BEFORE: status shown only as a green or red dot. AFTER: dot + label ("Failed"), with red reserved for failure.
19. **Never grey text on colored surfaces** [S9][S19]. BEFORE: `#9CA3AF` caption on a blue banner. AFTER: the caption takes the banner hue at lower chroma (`oklch(0.85 0.05 250)`) or white at 80% opacity, and is checked ≥4.5:1.
20. **Interactive states have more contrast than rest** [S5]. BEFORE: hover lightens the button. AFTER: hover and active move further from the background. Focus is the strongest.
21. **Set the browser chrome color** [S5][S8]. AFTER: `html{color-scheme:dark}` plus `<meta name="theme-color" content="#0B0B0C" media="(prefers-color-scheme: dark)">`, so native scrollbars and form controls match the theme. On Windows dark mode, `<select>` needs an explicit background and color.

### 3.4 Layout and composition moves

22. **Structure encodes information** [S1][S9][S13][S14]. Cards only for repeated items, modals and framed tools. Never nest cards. Sections are full-width bands with constrained inner content.
    - BEFORE: page sections as floating rounded cards, each with an inner card.
    - AFTER: `section{padding-block:96px} .inner{max-width:1120px;margin-inline:auto}` with no surface. A card appears only around each repeated invoice row.
23. **Break the three identical feature cards** [S1][S9][L1]. BEFORE: 3× (icon tile, H3, two lines) at equal width. AFTER: content-shaped: one large demo (8 cols) beside two short proofs (4 cols), or a ranked list when the content is a sequence.
24. **Hero budget: one composition** [S14][S13]. Brand, one headline, one sentence, one CTA group, one dominant image. No badges or stickers on hero media. Leave a hint of the next section visible.
25. **Don't center everything** [L1][S4]. BEFORE: every block centered. AFTER: centered only where the hero is a single narrative column. Feature content is left-aligned on a shared edge, with equal left and right content edges [S10].
26. **More space above a heading than below** [S9][S19]. BEFORE: `h2{margin:24px 0}`. AFTER: `h2{margin:48px 0 12px}`, so the heading binds to its content.
27. **Concentric radii** [S5][S17]. BEFORE: outer 12px, padding 8px, inner 12px (the corners bulge). AFTER: inner = outer − padding = 4px.
28. **Optical alignment** [S5][S17]. BEFORE: an icon+label button with `padding:0 16px` that looks heavier on the icon side. AFTER: `padding:0 16px 0 12px`, or fix the SVG's internal whitespace.
29. **Stable dimensions** [S13][S5]. BEFORE: a hover badge that widens a toolbar button and shifts its neighbors. AFTER: fixed `min-width` and reserved space. Skeletons match the final layout exactly. Images carry `width`/`height`.
30. **Stable scrollbar gutter** [S5]. BEFORE: the page jumps 15px horizontally when a modal locks scroll or content grows past the viewport. AFTER: `html{scrollbar-gutter:stable}`. Test with macOS "always show scrollbars."

### 3.5 Depth, borders and surfaces

31. **Declare elevation once** [S9]. Use a border *or* a shadow; a ring shadow counts as a border. Raised surfaces use layered, semi-transparent shadows [S5][S17][S8 learn-taste].
    - BEFORE: `border:1px solid #E5E7EB; box-shadow:0 20px 25px -5px rgba(0,0,0,.1)` (a grey border under a big soft blur), or `box-shadow:0 4px 12px rgba(0,0,0,.5)` (harsh).
    - AFTER: `box-shadow: 0 0 0 1px rgb(0 0 0/.06), 0 1px 2px -1px rgb(0 0 0/.06), 0 2px 4px rgb(0 0 0/.04);` On hover the ring goes to .08. In dark mode the ring is `rgb(255 255 255/.08)`.
32. **Tint shadows and borders on colored backgrounds** [S5]. BEFORE: a neutral black shadow on a warm `#F2EFE6` surface. AFTER: the shadow color is derived from the surface hue (`rgb(60 45 20/.12)`).
33. **Image outlines** [S17]. AFTER: `img{outline:1px solid rgb(0 0 0/.1);outline-offset:-1px}`. A white screenshot then holds its edge on a white page.
34. **No side-stripe callouts, gradient text, glows or hard offset shadows by reflex** [S9][S6]. BEFORE: `border-left:4px solid var(--accent)` on a rounded card. AFTER: a full 1px border with a tint, or a leading icon and label.

### 3.6 Interaction details

35. **Real links for navigation** [S5]. BEFORE: `<div onClick={()=>router.push('/inv/42')}>` (no ⌘-click, middle-click, or "copy link"). AFTER: `<a href="/inv/42">` wrapping the row's primary cell.
36. **Hit area ≥ visual area** [S5][S7]. BEFORE: a 16px icon button with a 16px hit area. AFTER: `.icon-btn{position:relative} .icon-btn::after{content:"";position:absolute;inset:-6px}` gives ≥28px. On touch, ≥44px. No dead gaps between list items: pad the items, don't put gaps between them [S7].
37. **Keyboard-first lists and menus** [S7][S5]. ↑/↓ move the selection, Enter opens, ⌘⌫ deletes. Menus open on `mousedown`. Shortcut hints sit inside menu items and tooltips (`Archive  E`). Shortcut glyphs are platform-specific and work on non-QWERTY layouts.
38. **Focus after the action** [S5]. After a delete, focus moves to the next row (or the previous one if the last was deleted). After a failed submit, focus goes to the first error. Closing an overlay returns focus to its trigger.
39. **Tooltip warm-up** [S5][S8]. The first tooltip in a group waits about 500ms. Once one is open, neighbors open instantly. No tooltips on disabled buttons [S7], and nothing interactive inside hover tooltips.
40. **Touch-safe hover** [S7][S8]. `@media (hover:hover) and (pointer:fine){.row:hover{…}}`. Add `touch-action: manipulation` on controls and a deliberate `-webkit-tap-highlight-color` with an `:active` style instead.
41. **Gesture alternatives and drag hygiene** [S5]. Every swipe or drag has a click or keyboard path. During a drag, disable selection and set `inert` on the rest of the page.
42. **Decorative layers don't eat clicks** [S7]. `.glow{pointer-events:none}`.
43. **Don't block paste; don't disable zoom** [S5]. Flag `onPaste={e=>e.preventDefault()}` and `maximum-scale=1`.

### 3.7 States: empty, loading, error, success

44. **Every state designed** [S5][S9][L1]. The list: default, hover, focus, active, disabled, loading, empty, sparse, dense, error, success, permission-limited, long and missing content.
45. **Empty states invite the next action** [S7][S1]. BEFORE: "No data". AFTER: "No invoices yet. Import from Stripe or start from a template", with an `Import from Stripe` button and 3 template chips.
46. **Delayed spinner with a minimum display time** [S5]. BEFORE: a spinner appears on every 80ms fetch and flashes. AFTER: show the spinner only if work exceeds 200ms, then keep it at least 400ms. Buttons keep their label while loading: `Saving…` replaces the icon, the button width stays fixed.
47. **Optimistic when success is likely** [S5][S7]. BEFORE: a toggle shows a spinner for 600ms. AFTER: the toggle flips instantly. On failure it flips back with an inline "Couldn't save. Retry".
48. **Errors name the problem and the fix, without apology** [S1][S5][S9]. BEFORE: "Oops! Something went wrong 😢". AFTER: "Couldn't connect to QuickBooks: token expired. Reconnect QuickBooks".
49. **Break it with worst-case data** [S8 break-ui]. Add a dev toggle for Demo / Worst / Empty / One / Huge. Test at 320px, at the widest layout, and at 200% zoom.

### 3.8 Performance-feel

50. **URL as state, scroll restored on Back** [S5]. Restore list position and the open panel on Back. BEFORE: Back lands at the top of a 200-item feed. AFTER: same scroll offset, with the last-opened row highlighted for 1s.
51. **Prefetch on intent** [S5 (preconnect/preload)]. Start the fetch on `pointerenter` (about 65ms hover dwell) or `focus` of a link, and on touch at `pointerdown`. A click then renders from cache.
52. **Mutations under 500ms; uncontrolled inputs; virtualize long lists** [S5]. `content-visibility:auto` on long sections.
53. **No theme-switch transitions** [S7]. Disable transitions for one frame while toggling the theme, so every hover transition doesn't fire.

### 3.9 Accessibility details (beyond baseline)

54. `:focus-visible` rings, never `outline:none` without a replacement. Sticky headers must not cover the focused element: use `scroll-margin-top` [S5].
55. Icon-only buttons get accessible names. Decorative icons get `aria-hidden`. Async updates announce through a polite live region [S5].
56. `prefers-reduced-motion` means gentler motion, not zero: keep opacity and color, drop movement [S8][L1].

### 3.10 Copy as design material

57. **Name the action, keep the verb through the flow** [S1][L1]. BEFORE: button "Submit", toast "Success!". AFTER: button "Publish invoice", toast "Invoice published".
58. **Concrete over slogan; ban the slop lexicon** [L1][L6][L7][S6]. Banned: empower, seamless, unlock, elevate, streamline, robust, next-generation. Also banned: "Not X. Y." reveals and "No X, no Y, no Z" lists [L7].
59. **No in-app instructional prose** [S13]. Labels and affordances teach. Help text stays inline and short. Tooltips are a last resort [S5].
60. **Never invent metrics, logos or testimonials** [S6][S10][L7]. Use `[NEED: real stat]` placeholders.

### 3.11 Polish checklists (browser surfaces)

61. **Theme the browser defaults** [S9][S7][S5]:
```css
::selection{background:color-mix(in oklch,var(--accent) 25%,transparent)}
:root{caret-color:var(--accent);accent-color:var(--accent);scrollbar-gutter:stable;
      -webkit-font-smoothing:antialiased;text-size-adjust:100%}
a{text-underline-offset:.18em;text-decoration-thickness:1px}
h1,h2,h3{text-wrap:balance} p{text-wrap:pretty}
.num{font-variant-numeric:tabular-nums}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
```

### 3.12 Review and self-critique loops

62. **Render and look at real sizes, batched** [S9][S14][S10]. Screenshot desktop and mobile, fix everything one look shows, then look again (max 3 rounds [S10]).
63. **Remove one accessory** [S1][L1][L2]. Before shipping, delete the least load-bearing decorative element (a badge, a glow, a second CTA, an eyebrow).
64. **Not-generic second pass** [L2]. Name 3 elements that pattern-match a template and replace each with something only this product could own.
65. **Severity-ranked findings** [S9][L3]. P0 blocks a task, P3 is polish. Fix in triage order: broken task → missing states → flow and hierarchy → visual → code cleanup [S9 polish].
66. **Before / After / Why table, default to flagging** [S8][L3]. Include rejected candidates [L4]. Cap at 5–7 suggestions [L4].
67. **Corrections become rules** [S8 learn-taste]. Each rule gets a *Why* and a dated quote, goes in the narrowest class that prevents a recurrence, and becomes a lint rule when machine-checkable.

---

## 4. Conflicts between sources (and which evidence wins)

| # | Topic | Position A | Position B | Resolution |
|---|---|---|---|---|
| 1 | **Default fonts** | Never Inter/Roboto/system; pick distinctive faces [S2][L1] | Geist only, monochrome, house system [S6]; letter spacing 0 in tools [S13] | **Mode + brief.** Distinctive type is for Persuade surfaces with no brand system. An existing design system always wins ("the brief wins" [S9]; follow existing conventions [S13]). |
| 2 | **Backgrounds** | Build atmosphere with gradients and patterns, not solid color [S2] | No gradients, glows, blobs or textures [S6]; no orbs or bokeh [S13]; stripes and grids only with a subject [S9] | **Atmosphere only from the subject's world.** Generic gradient atmosphere is itself a slop tell now; S2 predates the backlash, and S9 and S13 are newer and more specific. |
| 3 | **Page-load motion** | One orchestrated staggered reveal [S2]; 2–3 intentional motions [S14] | No identical section fades [S9]; remove-animations deletes staggered fade-ins [S8] | **One authored moment on rare surfaces.** Never per-section scroll fades. Never on Operate surfaces. Frequency rule from [S8][L1]. |
| 4 | **Font recommendation lists** | Cookbook lists "good" fonts (Space Grotesk, Clash Display…) [S2] | The same team warns those picks become the new default [S3]; impeccable detects overused fonts [S9] | **Ban categories, not names; require stated reasoning.** A recommended list becomes the next convergence point. |
| 5 | **Focus ring technique** | `box-shadow` rings because outline ignored radius [S7] | `:focus-visible` outline [S5][L1] | **Outline + offset now.** Safari 16.4+ follows radius (as Rauno's own footnote notes), and outlines survive forced-colors mode where box-shadow disappears. |
| 6 | **Elevation** | ≥2 shadow layers + semi-transparent border [S5] | No shadow tokens, no fake depth [S6]; border *or* shadow, never a 1px border under a soft blur [S9] | **One elevation signal.** A 1px ring shadow plus a small layered shadow counts as one signal. Brand docs (S6) may opt out of shadows entirely. |
| 7 | **Case** | Title Case for buttons and headings (Vercel copy section) [S5] | Sentence case [S1][S6][L1] | **Sentence case.** Vercel's own newer design.md uses it, and it scans better. The WIG marks its copy section as Vercel-specific. |
| 8 | **Contrast metric** | Prefer APCA [S5] | WCAG 4.5:1 checks [S9][S15] | **WCAG 2 for compliance, APCA as a design-time sanity check** (APCA is not a legal standard). |
| 9 | **Card radius** | ≤8px [S13]; 6/8px [S6] | 12–16px cards, pills for small controls [S9 codex] | **Taste and mode.** Dense tools 6–8px, consumer/marketing 12–16px. Always concentric. |
| 10 | **Hero form** | Full-bleed real image behind text, no split layouts [S13][S14] | Open with the subject's most characteristic element, possibly a live demo [S1] | **Characteristic element first.** For a product, a live demo beats a stock-like photo. For places and brands, use the full-bleed image. |
| 11 | **Tooltips** | Use tooltips for unfamiliar icons [S13] | Tooltips are a last resort; prefer inline help [S5] | **Both.** Icon *names* in tooltips are fine (add a shortcut hint). Explanations that matter go inline. |
| 12 | **Disable submit** | Disable after submission [S7] | Don't pre-disable; disable only once submission starts and add an idempotency key [S5] | Compatible. **Enabled until the click, then disabled + `Saving…`.** |
| 13 | **Hard-coded values in skills** | Give exact values (curves, ms, px) [S8][L1] | Avoid hardcoded hex; pitch at the "right altitude" [S3] | **Exact values for mechanics** (durations, hit areas, radii math). **Principles for identity** (palette, font choice). |

---

## 5. How the best design skills are written (for writing our own)

### 5.1 Anatomy (observed in S1, S6, S8, S9, L1–L4)

```
SKILL.md
├─ frontmatter: name + description = TRIGGERS (verbs, surfaces, user phrases) + what it is NOT for
├─ role + posture        "design director", "default to flagging"
├─ operating / priority order (numbered, non-negotiable)
├─ modes (Persuade / Operate / Read / Experience | Build / Polish / Meta-prompt)
├─ calibration list: named convergent defaults to refuse (+ "the brief wins")
├─ hard floor (mechanical, checkable)  vs  direction (taste, judgment)
├─ process: plan → review plan → build → render → critique → remove one
├─ required OUTPUT FORMAT (tables, severity, verdict, rejected list)
└─ references/  loaded on demand (craft-floor.md before ANY edit; rubric for critique)
   scripts/     deterministic checks (detector, screenshot, gate)
```

### 5.2 Rules for writing them

1. **The description is a router.** List trigger phrases and surfaces, and say what the skill is not for. Tessl docked taste-skill for jargon ("anti-slop") with no explicit triggers [S10].
2. **Diagnose the failure mechanism in one paragraph.** "You tend to converge toward generic outputs" [S2] gives the model a reason, and reasons generalize better than lists.
3. **Priority order beats a flat list.** Examples: foundations → interaction → motion → critique [L1]; facts → host stack → audience → brand → composition [S6]; broken task → states → flow → visual → cleanup [S9].
4. **Split the hard floor from taste.** The floor holds mechanics, which are checkable and never negotiable: contrast, focus, states, overflow [S9 craft-floor]. Direction stays open, and "when torn between refined and committed, commit" [S9].
5. **A "the brief wins" override.** Every refusal list needs an escape hatch, or the skill fights the user [S1][S9].
6. **Name anti-patterns concretely, with the replacement.** Impeccable pairs each ban with its fix: side stripe → full border, tint or icon; gradient text → weight or size [S9].
7. **Bans vs caps.** Some patterns are tells even once (ban); others are fine once but tells when stacked (cap) [L7 ai-tells].
8. **Numbers for mechanics.** 24/44px hit areas, 150–300ms spinner delay, 65–75ch measure, ≤8px radius in tools, concentric radius math [S5][S9][S13].
9. **Required output shapes.** Before/After/Why tables [S8][L1][L3]; `file:line - issue` [S5]; P0–P3 plus Block/Approve [S9][L3]; a "rejected candidates" section [L4]; a hard cap on suggestions [L4][L9].
10. **Verbs, not monoliths.** Split build / review / hunt / remove / break / learn into separate skills (Emil has ~20; local has 3). Each has one job and a router skill points between them [S8][L1].
11. **Progressive disclosure.** A short SKILL.md plus reference files loaded at the moment of need, e.g. "read craft-floor.md immediately before any UI edit" [S9]. Load on demand so unrelated tasks stay lean [S3].
12. **Make the agent look.** Screenshots at shipping sizes, Playwright flows and a bounded number of fix rounds [S9][S10][S14].
13. **Deterministic backstops.** Lint and detector rules for what regexes can catch (`transition: all`, `outline-none`, `onPaste` preventDefault, overused fonts). Keep prose for judgment [S5][S9].
14. **A persistent context file.** PRODUCT.md and DESIGN.md (tokens + ordered sections + Do's and Don'ts) give the next agent the same taste [S9][S15][S6].
15. **A learning loop.** Corrections become rules with *Why* and a dated quote, placed at the narrowest class level. Anything machine-checkable becomes lint [S8 learn-taste].
16. **Compact plus a final reminder.** About 400 tokens for an injectable block, ending with "you still converge on X; don't" [S2][S3].
17. **Stable rule IDs.** Impeccable tags rules with `<!-- rule:skill-ban-gradient-text -->` so detector findings, docs and critiques can point to the same rule [S9].

### 5.3 Template (distilled)

```md
---
name: <verb>-<surface>
description: Use when <user phrases>, <surfaces>. Not for <X> (use <other-skill>).
---
You are <role>. Posture: <default stance>.
Why this exists: <failure mechanism in 2 sentences>.
## Order (non-negotiable)  1… 2… 3…
## Modes  | intent | mode | ambition |
## Refuse unless the brief asks  (named defaults → replacement)
## Floor (checkable)  - contrast ≥4.5:1 … - every state … - hit ≥24/44px …
## Process  plan tokens → review for genericness → build → render 2 sizes → fix batch → remove one
## Output  | Before | After | Why |  + P0–P3 + verdict + rejected
## References  craft-floor.md (load before edits) · rubric.md (critique only)
Reminder: you will drift to <current default>. Don't.
```

---

## 6. Anti-slop checklist (merged; tick before shipping)

**Visual**
1. [ ] No purple/indigo→violet gradient, no gradient text, no orbs, bokeh or glass by default [S1][S9][S13][S16][S18].
2. [ ] Fonts chosen for this subject and stated with a reason. Not Inter/Roboto/Arial/Space Grotesk by reflex [S2][L1]. Not more than 2 families [S14][S16].
3. [ ] One accent. Neutrals carry the page [S2][S11][S14].
4. [ ] No three identical icon+heading+text cards. No nested cards. No hero-metric template [S9][S13].
5. [ ] No eyebrow over every section, no 01/02/03 unless sequence matters, no middle-dot metadata, no arrows on every link [S1][S9].
6. [ ] No side-stripe callouts, hard offset shadows, or zero-offset colored glows [S9].
7. [ ] Not everything centered. A shared left edge [L1][S10].
8. [ ] Real imagery or real product UI. No grey boxes, emoji icons or sketchy SVG doodles [S9][S10][S13].
9. [ ] One signature element. Everything else quiet. One accessory removed [S1][L1].

**Copy**
10. [ ] No "Elevate / seamless / unlock / empower / streamline / robust / next-generation" [L1][S6].
11. [ ] No "Not X. Y." reveal, no "No X, no Y, no Z" list, no em-dash stacks [L6][L7][S6].
12. [ ] Brand test and swap test pass [S14][L7]. No invented stats or logos [S6].
13. [ ] Buttons say the action; the verb carries into the toast [S1][L1].

**Craft floor**
14. [ ] Every state is present: hover, focus, active, disabled, loading, empty, error, success [S9].
15. [ ] `:focus-visible` everywhere. Real `<a>` for navigation. Hit areas ≥24/44px [S5].
16. [ ] Hover gated to fine pointers. `touch-action: manipulation`. 16px inputs on mobile [S7][S8].
17. [ ] `text-wrap: balance` headings, tabular numerals, `…`, curly quotes, nbsp units [S5].
18. [ ] Selection, caret, scrollbar gutter and theme-color are themed [S9][S5].
19. [ ] Rendered and checked at 320px, a laptop width and ultra-wide, plus 200% zoom and reduced motion [S5][S8][S9].

---

## 7. Mapping to our scenarios

| Scenario id | Technique (§3) | Key sources |
|---|---|---|
| craft-ai-slop-hero | 1–6, 16, 24 | S1 S2 S9 S14 L1 |
| craft-structure-not-decoration | 16, 22, 23 | S1 S9 S13 |
| craft-spinner-delay | 46 | S5 |
| craft-focus-after-delete | 38 | S5 S7 |
| craft-scroll-restoration | 50 | S5 |
| craft-prefetch-intent | 51 | S5 |
| craft-touch-sticky-hover | 40, 36 | S7 S8 |
| craft-details-pass | 11, 12, 15, 30, 33, 36, 61 | S5 S7 S9 S17 |
| craft-real-links | 35 | S5 S9 |
| craft-tooltip-warmup | 39 | S5 S7 S8 |
| craft-worst-case-content | 49 | S8 |
| craft-remove-one-accessory | 4, 63 | S1 L1 L2 |

---

## 8. Sourcing gaps and caveats

1. **ui-skills / baseline-ui (S11)**: the raw SKILL.md path returned 404. Rules come from registry excerpts (Tessl, skills.sh), so they are partial.
2. **Impeccable public docs** don't list the slop rules. The rules here come from the repo's `skill/reference/craft-floor.md`, `polish.md` and `critique-rubric.md`, read via the GitHub API (current `main`).
3. **v0 system prompt (S16)** comes from unofficial mirrors and varies by snapshot. Weak evidence; nothing here rests on it alone.
4. **cursor.directory** rate-limited (HTTP 429), so its rules were not reviewed. Lovable and Bolt have no official public design prompt; leaked prompts were not used.
5. **Google Stitch prompting guidance** beyond the DESIGN.md spec was not reviewed.
6. **Refactoring UI (S19)** is cited from the book's well-known tactics, not re-fetched this session.
7. **Before/after evidence** in S2/S3/S14 is qualitative (screenshots), not measured. No source offers controlled studies of skill efficacy.

---

## 9. Sources

- [S1] Anthropic, frontend-design skill: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- [S2] Anthropic Cookbook, Prompting for frontend aesthetics (P. Rajasekaran, 2025-10-21): https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics
- [S3] Anthropic, Improving frontend design through Skills: https://claude.com/blog/improving-frontend-design-through-skills
- [S4] Anthropic skills, canvas-design / theme-factory / web-artifacts-builder: https://github.com/anthropics/skills/tree/main/skills
- [S5] Vercel, Web Interface Guidelines: https://github.com/vercel-labs/web-interface-guidelines (and `command.md`); agent skill: https://skills.sh/vercel-labs/agent-skills/web-design-guidelines
- [S6] Vercel, design.md: https://vercel.com/design.md
- [S7] Rauno Freiberg, Web Interface Guidelines: https://interfaces.rauno.me/ (repo: https://github.com/raunofreiberg/interfaces)
- [S8] Emil Kowalski, skills: https://github.com/emilkowalski/skills (emil-design-eng, learn-taste, break-ui, mobile-native, remove-animations)
- [S9] Paul Bakaus, Impeccable: https://github.com/pbakaus/impeccable (skill/SKILL.src.md, skill/reference/craft-floor.md, polish.md, critique-rubric.md) · https://impeccable.style/docs
- [S10] Leonxlnx, taste-skill: https://github.com/Leonxlnx/taste-skill · Tessl review: https://tessl.io/registry/skills/github/Leonxlnx/taste-skill
- [S11] ibelick, ui-skills baseline-ui: https://www.ui-skills.com/skills/baseline-ui · https://tessl.io/registry/skills/github/ibelick/ui-skills/baseline-ui
- [S12] shadcn/ui, Skills: https://ui.shadcn.com/docs/skills
- [S13] OpenAI, Frontend prompt instructions: https://developers.openai.com/api/docs/guides/frontend-prompt
- [S14] OpenAI, Designing delightful frontends with GPT-5.4: https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4
- [S15] Google Labs, DESIGN.md spec: https://github.com/google-labs-code/design.md · https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/
- [S16] v0 system prompt (unofficial mirror): https://www.mintlify.com/x1xhlol/system-prompts-and-models-of-ai-tools/commercial/v0
- [S17] Jakub Krehel, Details that make interfaces feel better: https://jakub.kr/writing/details-that-make-interfaces-feel-better
- [S18] prg.sh, Why your AI keeps building the same purple gradient website: https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website
- [S19] Wathan & Schoger, Refactoring UI: https://www.refactoringui.com/
- [S20] ComposioHQ, awesome-claude-skills: https://github.com/ComposioHQ/awesome-claude-skills
- [L1–L9] Local skills (read from `~/.claude/skills/`): interaction-design (+ references/anti-slop.md, sources.md), beautify-page (+ references/aesthetics-prompt.md), review-interactions, find-interaction-opportunities, sharpen, stop-slop (Hardik Pandya), copywriting (+ references/ai-tells.md), copy-editing, design-options.
