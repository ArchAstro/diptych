# Anti-Slop & Pre-Ship Checklist (19 points)

Tick every box before declaring a UI task done.

## Visual Direction
1. [ ] No purple/indigo→violet gradient, gradient text, orbs, bokeh, or glassmorphism unless the brief asks.
2. [ ] Fonts chosen for this subject with a stated reason (not Inter/Roboto/Arial/Space Grotesk by reflex); max 2 families.
3. [ ] One accent color; neutrals carry 90%+ of the surface.
4. [ ] No three identical icon + heading + text cards, no nested cards, no hero-metric template.
5. [ ] No decorative eyebrow over every section, no `01/02/03` unless sequence matters, no middle-dot metadata, no arrows on every link.
6. [ ] No side-stripe callouts (`border-left: 4px solid`), hard offset shadows, or zero-offset colored glows.
7. [ ] Not everything centered; shared left content edge.
8. [ ] Real imagery or real product UI — no grey placeholder boxes, emoji icons, or sketchy SVG doodles.
9. [ ] One signature element, everything else quiet, and **one accessory removed** in the final pass.

## Copy
10. [ ] Zero slop lexicon: *elevate, seamless, unlock, empower, streamline, robust, next-generation*.
11. [ ] No "Not X. Y." reveals, no "No X, no Y, no Z" lists, no em-dash stacks.
12. [ ] Brand test and competitor swap test pass; no invented stats, logos, or testimonials.
13. [ ] Buttons name the concrete action, and the same verb carries into the confirmation toast ("Publish invoice" → "Invoice published").

## Craft Floor
14. [ ] Every state shipped: default, hover, focus, active, disabled, loading, empty, error, success, worst-case content.
15. [ ] `:focus-visible` everywhere, real `<a>` for navigation, hit areas `≥ 24px` (`≥ 44px` on touch).
16. [ ] Hover gated by `(hover: hover) and (pointer: fine)`, `touch-action: manipulation`, `≥ 16px` mobile inputs.
17. [ ] `text-wrap: balance` headings, `tabular-nums`, `…`, curly quotes, non-breaking spaces before units.
18. [ ] `::selection`, `caret-color`, `accent-color`, `scrollbar-gutter: stable`, `color-scheme`, and `theme-color` configured.
19. [ ] Rendered and verified at `320px`, laptop, and wide widths, in light + dark mode, at 200% zoom, and under `prefers-reduced-motion: reduce`.
