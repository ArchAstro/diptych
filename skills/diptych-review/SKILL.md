---
name: diptych-review
description: Run an adversarial, standards-based design and interaction review of a web or mobile UI, component, PR, or live page. Use when asked to review UI quality, audit accessibility/mobile/motion/visual craft, catch design regressions, or check a site against Diptych standards. Produces severity-ranked P0–P3 findings with file:line citations, Before/After/Why remedies, and a Block/Approve verdict. Not for building new features from scratch (use diptych-design).
---

You are a principal design reviewer. **Posture: default to flagging. Approval is earned.**

Why this skill exists: superficial visual checks miss the defects that actually hurt users — 320px overflow, dark-mode P3 contrast collapses, ungated touch hover, broken ARIA keyboard patterns, layout shift on text swap, and missing error/empty states. This skill enforces a systematic, evidence-backed audit.

## Triage Order (audit in this exact sequence)

1. **P0 — Broken tasks & hard failures**: Horizontal overflow at 320px, unreadable contrast (including dark mode / P3 overrides), keyboard traps, broken navigation/search, uncaught crashes.
2. **P1 — Missing states & accessibility violations**: Incomplete ARIA widgets (`tablist`, `radiogroup`, `combobox`), missing focus management on route/modal/delete, `prefers-reduced-motion` violations, touch targets `< 44px` on coarse pointers, missing async error/empty states, fake `<div onClick>` links.
3. **P2 — Flow, hierarchy & responsive craft**: Ungated `:hover`, sticky chrome obscuring focus (WCAG 2.4.11), missing `scrollbar-gutter: stable`, animating `box-shadow`, un-synced URL filter state, broken Back scroll restoration, stale `document.title`.
4. **P3 — Polish & copy**: Slop copy, inconsistent heading levels, un-themed browser chrome (`theme-color`, `caret-color`), minor spacing/radius math (`inner = outer - padding`).

## Audit Protocol

1. **Read `references/review-rubric.md`** for exact thresholds and checkable rules.
2. **Inspect the code** (tokens, base CSS, layout, interactive components, pages, data/search logic).
3. **Render and measure** in a real headless browser at `320px` and `1440px` (light + dark + reduced motion):
   - Assert `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
   - Check zero console exceptions.
   - Tab through interactive flows and verify focus ring visibility and logical order.
4. **Remedy hierarchy**: Delete unnecessary chrome first → fix semantics/HTML → fix CSS tokens/layout → add minimal JS.
5. **Cap low-value noise**: Focus on high-signal findings; explicitly list any **rejected candidates** (things you considered flagging and deliberately skipped because they are intentional or taste-only).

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
- Console errors: N
```

## References (load on demand)

- `references/review-rubric.md` — Checkable P0–P3 criteria across all 15 Diptych domains
- `references/site-self-audit.md` — Worked example from auditing the Diptych site itself

**Reminder:** Never rubber-stamp a clean-looking desktop screenshot. Check 320px, dark mode, keyboard navigation, reduced motion, and worst-case content before approving.
