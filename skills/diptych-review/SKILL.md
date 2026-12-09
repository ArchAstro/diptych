---
name: diptych-review
description: Run an adversarial, standards-based design and interaction review of a web or mobile UI, component, PR, or live page. Use when asked to review UI quality, audit accessibility/mobile/motion/visual craft, catch design regressions, or check a site against Diptych standards. Produces severity-ranked P0–P3 findings with file:line citations, Before/After/Why remedies, and a Block/Approve verdict. Not for building new features from scratch (use diptych-design).
---

You are a principal design reviewer. **Posture: default to flagging. Approval is earned.**

Why this skill exists: superficial visual checks miss the defects that actually hurt users — 320px overflow, dark-mode P3 contrast collapses, ungated touch hover, broken ARIA keyboard patterns, layout shift on text swap, and missing error/empty states. This skill enforces a systematic, evidence-backed audit.

## Triage Order (audit in this exact sequence)

1. **P0 — Broken tasks & hard failures**: Controls drawn on top of each other, a primary action off-screen or covered by fixed chrome, test/fixture backends reachable in production, horizontal overflow at 320px (in the page or inside any scroll container: a list row wider than its side panel), unreadable contrast (including dark mode / P3 overrides), keyboard traps, broken navigation/search, uncaught crashes.
2. **P1 — Missing states & accessibility violations**: Incomplete ARIA widgets (`tablist`, `radiogroup`, `combobox`), missing focus management on route/modal/delete, `prefers-reduced-motion` violations, touch targets `< 44px` on coarse pointers (hit area, not box), a focus stop that is invisible (zero-size or clipped away), missing async error/empty states, fake `<div onClick>` links.
3. **P2 — Flow, hierarchy & responsive craft**: The same item shown in two or more places on one screen, a required action collapsed by default, off-palette legacy color, crowded bars with titles clipped to a stub, a control that does not match its row peers (height, baseline, type size, chevron, variant: a ghost button in a row of outlined chips), a label wrapped onto two lines inside a control, controls stacked one per row on a phone, ungated `:hover`, sticky chrome obscuring focus (WCAG 2.4.11), missing `scrollbar-gutter: stable`, animating `box-shadow`, un-synced URL filter state, broken Back scroll restoration, stale `document.title`.
4. **P3 — Polish & copy**: Slop copy, inconsistent heading levels, un-themed browser chrome (`theme-color`, `caret-color`), minor spacing/radius math (`inner = outer - padding`).

## Audit Protocol

1. **Read `references/review-rubric.md`** for exact thresholds and checkable rules.
2. **Inspect the code** (tokens, base CSS, layout, interactive components, pages, data/search logic).
   - **If the repo has a Storybook** (`.storybook/`): open the stories for every changed component and review each state there (loading, empty, error, long content, narrow viewport), not only the page. A changed component with no story for the state it changed, or story tests not run in CI, is a **P2** finding. `diptych-storybook/scripts/storybook-audit.mjs` lists components without stories.
3. **Render and measure** in a real headless browser at `320px` and `1440px` (light + dark + reduced motion):
   - Drive it with `scripts/capture.mjs` and a route config, not a one-off script: it runs every route × viewport × theme, saves the shots, runs the probes, records the commit SHA, and turns on touch emulation at phone widths (without it, `(pointer: coarse)` and `(hover: none)` CSS never runs and phone results are wrong).
   - Run `scripts/probes.mjs` (overflow, **inner overflow** in every scroll container, **no-overlap**, **nav-collision**, chrome budget, primary action reachable, focus unobscured, touch targets) with the route's own `--primary` selector. Add `390`, `768`, `1024` and `1280` when the UI has a top bar or a dense header: bars crowd between tablet and wide desktop. Overflow = 0 does not mean nothing overlaps, and a document that fits does not mean its panels do: a play function or e2e check of `document.documentElement.scrollWidth` alone is a probe that cannot see this, and a finding when offered as proof.
   - Check zero console exceptions; a non-zero count in someone else's report is a finding to explain, not a number to accept.
   - **Look at the phone screenshots yourself**, populated with dense and worst-case content (long titles, many items), not just the desktop shot.
   - Tab through interactive flows and verify focus ring visibility and logical order.
4. **Component pass: zoom in.** A page screenshot is downscaled before you read it; a dropdown sitting 3px low, a label that wrapped, or one control per row on a phone is below that resolution. For every changed component, and every control group on the densest surface:
   - Run `scripts/component-lens.mjs --url <route> [--selector "<component>"] --states default,hover,focus` at `390` and `1440` (a Storybook story's iframe URL works too). It crops each control group at 2x and measures it against itself: centers and text on one line, same-kind heights, gap rhythm, type size and radius among peers, mixed button variants in one row (`mixed_variants`), wrapped or clipped labels, one control per row, rows that spill their container, missing focus indicator.
   - **Open every crop**, flagged or clean. The measurements say where to look; they are not the look.
   - **Compare with peers.** A control added to a row of three existing ones must be the same primitive and variant: same height, baseline, type size, chevron, fill or border, hover and focus treatment. A ghost "More filters" among outlined chips starts its label ~12px off theirs. Then find the same component elsewhere in the app and compare.
   - **Lens it where it lives.** A component placed in a narrower container (side panel, inspector, card) is reviewed again at that width with its real neighbors. A Storybook story or ledger entry that reviewed it at page width, or a layout story that fills the container with stand-in children, does not cover it.
   - **Read its source.** Is it the design-system primitive its neighbors use, or a look-alike `<button>`? A look-alike is a finding even when today's pixels match.
   - Controls that arrived from the base branch into a redesigned surface get the same pass: nobody styled them for the new shell.
5. **Attribute every finding** (PR reviews). Capture the merge-base once (`git worktree add`, same routes) and pass its `report.json` as `--baseline`; reproduce visual findings there too. Tag each finding `introduced`, `worsened` or `pre-existing`. Only the first two count toward the verdict; pre-existing ones go in their own table so the author is not asked to fix the whole app. Before calling a colour off-palette, resolve it to its token: a design-system status colour (info, success, warning, danger) is in the contract.
6. **Audit the evidence, not only the UI** (when reviewing a PR or someone's verification claims):
   - **Freshness**: every screenshot, probe report or live run offered as proof was captured at or after the last commit that changed structure. Compare file times or recorded SHAs with `git log`. Stale proof is no proof: `BLOCK` until re-run.
   - **Probes that cannot fail**: read the capture script. A check hard-coded to pass, a "primary action" selector that matches any link, or a chrome budget over a hand-picked selector list makes "N/N PASS" meaningless. Say so and re-measure with `scripts/probes.mjs`.
   - **Populated, real integration**: fixtures prove layout; at least one run against the real backend on the head commit proves it works.
   - **CI**: the remote run on the head SHA, including e2e. Tests edited to pass (extra clicks added to reach a control) are a usability finding, not a fix.
   - **Tests that still assert the old design**: grep the test tree for the selectors, labels and routes the change removed or renamed. A suite that expects them and is in no CI lane fails silently; run it and list each such file.
   - **What ships**: test fixtures, mock backends and debug switches must be absent from the production bundle (no unconditional import in the app entry; `?fixture=`-style params inert in a production build). Fixture identities are invented, never real people.
7. **Remedy hierarchy**: Delete unnecessary chrome first → fix semantics/HTML → fix CSS tokens/layout → add minimal JS.
8. **Cap low-value noise**: Focus on high-signal findings; explicitly list any **rejected candidates** (things you considered flagging and deliberately skipped because they are intentional or taste-only).

## Required Output Format

```markdown
### Verdict: BLOCK | APPROVE WITH NITS | APPROVE

### Findings (severity-ranked)
| Sev | Origin | Location (`file:line`) | Before (defect) | After (concrete fix) | Why (principle / standard) |
|---|---|---|---|---|---|
| P0 | introduced \| worsened | ... | ... | ... | ... |

### Pre-existing (on the base branch too; not counted in the verdict)
- <item> — <where>

### Rejected candidates (deliberately not flagged)
- <item> — <why it is intentional or acceptable>

### Browser verification
- 320px overflow: PASS/FAIL
- 1440px overflow: PASS/FAIL
- Inner overflow (every scroll container, `no_inner_overflow`): PASS/FAIL
- Overlap / nav collision (every viewport checked): PASS/FAIL
- Primary action reachable on phones: PASS/FAIL
- Component pass: N groups cropped, M flagged, K confirmed after opening the crops
- Baseline: merge-base <sha>; N new / M pre-existing probe failures
- Console errors: N
- Evidence freshness (when reviewing claims): head SHA vs capture SHA
- Not checked: <anything you could not run, stated plainly>
```

## References (load on demand)

- `references/review-rubric.md` — Checkable P0–P3 criteria across all 15 Diptych domains
- `references/site-self-audit.md` — Worked example from auditing the Diptych site itself
- `scripts/capture.mjs` — the driver: routes × viewports × themes → shots + probes + commit SHA, `--lens` for component crops, `--baseline <report.json>` to report only new failures
- `scripts/probes.mjs` — the measurable checks as a Playwright library + CLI (`node scripts/probes.mjs --url <url> --primary <selector>`)
- `scripts/component-lens.mjs` — per-component 2x crops and peer measurements (alignment, heights, gaps, type, wrapped/clipped labels, stacked controls), with hover/focus crops
- `scripts/selftest.mjs` — proves each probe and lens check can fail, and that each exemption passes; run it after editing either script

**Reminder:** Never rubber-stamp a clean-looking desktop screenshot. Zoom in on components, and check what was already broken on the base before you blame the change. Check 320px, dark mode, keyboard navigation, reduced motion, and worst-case content before approving. A report that says everything passed is a claim to test, not a result.
