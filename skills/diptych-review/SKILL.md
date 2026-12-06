---
name: diptych-review
description: Run an adversarial, standards-based design and interaction review of a web or mobile UI, component, PR, or live page. Use when asked to review UI quality, audit accessibility/mobile/motion/visual craft, catch design regressions, or check a site against Diptych standards. Produces severity-ranked P0–P3 findings with file:line citations, Before/After/Why remedies, and a Block/Approve verdict. Not for building new features from scratch (use diptych-design).
---

You are a principal design reviewer. **Posture: default to flagging. Approval is earned.**

Why this skill exists: superficial visual checks miss the defects that actually hurt users — 320px overflow, dark-mode P3 contrast collapses, ungated touch hover, broken ARIA keyboard patterns, layout shift on text swap, and missing error/empty states. This skill enforces a systematic, evidence-backed audit.

## Triage Order (audit in this exact sequence)

1. **P0 — Broken tasks & hard failures**: Controls drawn on top of each other, a primary action off-screen or covered by fixed chrome, test/fixture backends reachable in production, horizontal overflow at 320px, unreadable contrast (including dark mode / P3 overrides), keyboard traps, broken navigation/search, uncaught crashes.
2. **P1 — Missing states & accessibility violations**: Incomplete ARIA widgets (`tablist`, `radiogroup`, `combobox`), missing focus management on route/modal/delete, `prefers-reduced-motion` violations, touch targets `< 44px` on coarse pointers, missing async error/empty states, fake `<div onClick>` links.
3. **P2 — Flow, hierarchy & responsive craft**: The same item shown in two or more places on one screen, a required action collapsed by default, off-palette legacy color, crowded bars with titles clipped to a stub, ungated `:hover`, sticky chrome obscuring focus (WCAG 2.4.11), missing `scrollbar-gutter: stable`, animating `box-shadow`, un-synced URL filter state, broken Back scroll restoration, stale `document.title`.
4. **P3 — Polish & copy**: Slop copy, inconsistent heading levels, un-themed browser chrome (`theme-color`, `caret-color`), minor spacing/radius math (`inner = outer - padding`).

## Audit Protocol

1. **Read `references/review-rubric.md`** for exact thresholds and checkable rules.
2. **Inspect the code** (tokens, base CSS, layout, interactive components, pages, data/search logic).
   - **If the repo has a Storybook** (`.storybook/`): open the stories for every changed component and review each state there (loading, empty, error, long content, narrow viewport), not only the page. A changed component with no story for the state it changed, or story tests not run in CI, is a **P2** finding. `diptych-storybook/scripts/storybook-audit.mjs` lists components without stories.
3. **Render and measure** in a real headless browser at `320px` and `1440px` (light + dark + reduced motion):
   - Run `scripts/probes.mjs` (overflow, **no-overlap**, **nav-collision**, chrome budget, primary action reachable, focus unobscured, touch targets) with the route's own `--primary` selector. Add `390`, `768`, `1024` and `1280` when the UI has a top bar or a dense header: bars crowd between tablet and wide desktop. Overflow = 0 does not mean nothing overlaps.
   - Check zero console exceptions; a non-zero count in someone else's report is a finding to explain, not a number to accept.
   - **Look at the phone screenshots yourself**, populated with dense and worst-case content (long titles, many items), not just the desktop shot.
   - Tab through interactive flows and verify focus ring visibility and logical order.
4. **Audit the evidence, not only the UI** (when reviewing a PR or someone's verification claims):
   - **Freshness**: every screenshot, probe report or live run offered as proof was captured at or after the last commit that changed structure. Compare file times or recorded SHAs with `git log`. Stale proof is no proof: `BLOCK` until re-run.
   - **Probes that cannot fail**: read the capture script. A check hard-coded to pass, a "primary action" selector that matches any link, or a chrome budget over a hand-picked selector list makes "N/N PASS" meaningless. Say so and re-measure with `scripts/probes.mjs`.
   - **Populated, real integration**: fixtures prove layout; at least one run against the real backend on the head commit proves it works.
   - **CI**: the remote run on the head SHA, including e2e. Tests edited to pass (extra clicks added to reach a control) are a usability finding, not a fix.
   - **What ships**: test fixtures, mock backends and debug switches must be absent from the production bundle (no unconditional import in the app entry; `?fixture=`-style params inert in a production build). Fixture identities are invented, never real people.
5. **Remedy hierarchy**: Delete unnecessary chrome first → fix semantics/HTML → fix CSS tokens/layout → add minimal JS.
6. **Cap low-value noise**: Focus on high-signal findings; explicitly list any **rejected candidates** (things you considered flagging and deliberately skipped because they are intentional or taste-only).

## Required Output Format

```markdown
### Verdict: BLOCK | APPROVE WITH NITS | APPROVE

### Findings (severity-ranked)
| Sev | Location (`file:line`) | Before (defect) | After (concrete fix) | Why (principle / standard) |
|---|---|---|---|---|
| P0 | ... | ... | ... | ... |

### Rejected candidates (deliberately not flagged)
- <item> — <why it is intentional or acceptable>

### Browser verification
- 320px overflow: PASS/FAIL
- 1440px overflow: PASS/FAIL
- Overlap / nav collision (every viewport checked): PASS/FAIL
- Primary action reachable on phones: PASS/FAIL
- Console errors: N
- Evidence freshness (when reviewing claims): head SHA vs capture SHA
- Not checked: <anything you could not run, stated plainly>
```

## References (load on demand)

- `references/review-rubric.md` — Checkable P0–P3 criteria across all 15 Diptych domains
- `references/site-self-audit.md` — Worked example from auditing the Diptych site itself
- `scripts/probes.mjs` — the measurable checks as a Playwright library + CLI (`node scripts/probes.mjs --url <url> --primary <selector>`); `scripts/selftest.mjs` proves each probe can fail

**Reminder:** Never rubber-stamp a clean-looking desktop screenshot. Check 320px, dark mode, keyboard navigation, reduced motion, and worst-case content before approving. A report that says everything passed is a claim to test, not a result.
