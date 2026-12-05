# Worked Example: Auditing Diptych with Its Own Standards

Real defects caught when running `diptych-review` against the Diptych teaching site itself (and fixed):

| Sev | Location | Defect (Before) | Fix (After) | Standard |
|---|---|---|---|---|
| **P0** | `tokens.css` | `@media (color-gamut: p3)` light boost overwrote OS dark-mode `--accent`/`--bad` on P3 screens | Scoped P3 boosts by `(prefers-color-scheme: light/dark)` and `[data-theme]` | Color contrast & dark mode |
| **P0** | `ScenarioCard.css` | `minmax(300px, 1fr)` overflowed 320px viewport (`280px` inner width) | `minmax(min(300px, 100%), 1fr)` | Zero horizontal scroll at 320px |
| **P0** | `Layout.css`, `ResearchPage.css` | Header/footer flex rows and `.rdoc__grid article` caused `328px` / `741px` width at `320px` | Added `min-width: 0`, `flex-wrap: wrap`, tightened `≤430px` header padding | Zero horizontal scroll at 320px |
| **P1** | `HeroSpecimen.tsx/css` | Stacked button labels used `opacity: 0` without `visibility: hidden`/`aria-hidden` (SR read all 3 labels); saved green `#1f9d61` was `3.47:1` | Added `visibility: hidden` + `aria-hidden`, dedicated `role="status"`, darkened saved green to `#157347` (`5.6:1`) | Accessible names & WCAG AA 4.5:1 |
| **P1** | `CommandPalette.tsx` | Results were `<li onClick>` (no ⌘-click), missing `aria-live` count, empty state inside `role="listbox"` | Converted items to real `<Link>`, added `role="status"` count, moved empty state outside listbox | Real links & APG combobox |
| **P1** | `Diptych.tsx`, `Home.tsx` | `tablist` and `radiogroup` lacked roving `tabIndex` and arrow-key navigation | Implemented full WAI-ARIA roving `tabIndex` + arrow keys + `✕`/`✓` glyphs | APG widget patterns & no color-only |
| **P1** | `search.ts` | Exact-match score `100 - idx * 0.5` went `≤ 0` past char 200, silently dropping matches in 75/168 scenarios | Clamped positional penalty with `Math.max(10, 100 - idx * 0.5)` | Search reliability |
| **P1** | `PrinciplesPage.tsx` | 72 topic principles (`color`, `motion`, `craft`, etc.) fell into "Other"; `:target` never matched under `HashRouter` | Added all 6 topic groups; highlighted active `location.hash` via React state | IA & HashRouter deep links |
| **P1** | `App.tsx`, `ResearchPage.tsx` | No focus management on route change; Back lost scroll; TOC links 404'd on ⌘-click; async load error hung forever | Added `RouteEffects` (focus + `POP` scroll restore), `#/research/<slug>#<id>` links, error state with Retry | Focus management & resilient states |
| **P2** | `base.css`, `tokens.css` | Missing `scrollbar-gutter: stable`, `scroll-padding-bottom`, `caret-color`, `accent-color`; `--line-strong` `< 3:1` | Set all browser surface tokens and raised `--line-strong` to `≥ 3:1` | Craft floor & WCAG 2.4.11 |
