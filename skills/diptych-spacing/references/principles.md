# Spacing, Layout, Density & Logical Properties — Underlying Principles (23)

- **Aesthetic-usability effect** (`aesthetic-usability`): Users perceive attractive designs as more usable and tolerate minor issues more. Polish can also mask real usability problems in testing.
  *Source:* [Laws of UX – Aesthetic-Usability Effect](https://lawsofux.com/aesthetic-usability-effect/)
- **Chunking** (`chunking`): Breaking information into small meaningful groups makes it easier to scan, understand and remember (e.g. grouped card numbers, sectioned forms).
  *Source:* [Laws of UX – Chunking](https://lawsofux.com/chunking/)
- **Cognitive load** (`cognitive-load`): Mental effort needed to use an interface: intrinsic (task), extraneous (presentation) and germane (learning). Eliminate extraneous load; sequence intrinsic load.
  *Source:* [NN/g – Minimize Cognitive Load to Maximize Usability](https://www.nngroup.com/articles/minimize-cognitive-load/)
- **Concentric nested radius** (`concentric-radius`): A rounded element nested inside a rounded container needs inner radius = outer radius − gap (padding + border), clamped at 0. Equal radii make the band between them swell at the corners.
  *Source:* [Cloud Four – The math behind nesting rounded corners](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/)
- **Consistency and standards** (`consistency-standards`): Users should not have to wonder whether different words, situations or actions mean the same thing; follow platform and industry conventions. Nielsen #4, Shneiderman #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Constrained, non-linear spacing scale** (`constrained-spacing-scale`): Pick spacing only from a predefined scale (4px base: 2, 4, 8, 12, 16, 24, 32, 48, 64, 96) whose adjacent steps differ by about 25% or more. Fewer decisions, consistent rhythm, and no 13px/15px one-offs.
  *Source:* [IBM Carbon – Spacing](https://carbondesignsystem.com/elements/spacing/overview/)
- **Density as a user-selectable mode** (`density-as-mode`): UI density is value delivered per unit of space and time. Expose 2–3 density modes (compact/default/comfortable) that change padding and row height only, never font size or minimum hit area, and persist them per user.
  *Source:* [Matt Ström – UI Density](https://matthewstrom.com/writing/ui-density/)
- **Few, shared alignment lines** (`shared-alignment-lines`): Every region should have as few vertical and horizontal edges as possible (one content start, one control column, a shared header line across panes). Ragged edges read as sloppy even when nobody can name why.
  *Source:* [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- **Fitts's law** (`fitts-law`): Time to acquire a target grows with distance and shrinks with size (MT = a + b·log2(D/W + 1)). Make frequent targets big and close; keep destructive ones away from frequent ones.
  *Source:* [Laws of UX – Fitts's Law](https://lawsofux.com/fittss-law/)
- **Flexibility and efficiency of use** (`flexibility-efficiency`): Accelerators hidden from novices (shortcuts, bulk actions, saved views) speed up experts so the design serves both. Nielsen heuristic #7.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Flow-relative (logical) spacing** (`flow-relative-spacing`): Express spacing and position as inline/block start/end (margin-inline-start, padding-block, inset-inline-end) rather than left/right/top/bottom so layouts mirror correctly in RTL and other writing modes for free.
  *Source:* [CSS-Tricks – CSS Logical Properties and Values](https://css-tricks.com/css-logical-properties-and-values/)
- **Gestalt: common region** (`gestalt-common-region`): Elements inside a shared, clearly defined boundary are perceived as a group; this overrides proximity. Cards and panels define relationships.
  *Source:* [Laws of UX – Law of Common Region](https://lawsofux.com/law-of-common-region/)
- **Gestalt: continuity** (`gestalt-continuity`): The eye follows lines, curves and alignments, perceiving aligned elements as a continuous sequence. Strong alignment guides scanning.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Gestalt: Prägnanz (simplicity)** (`gestalt-pragnanz`): Ambiguous or complex images are perceived in their simplest form because it requires the least cognitive effort. Prefer simple, recognizable shapes and icons.
  *Source:* [Laws of UX – Law of Prägnanz](https://lawsofux.com/law-of-pr%C3%A4gnanz/)
- **Gestalt: proximity** (`gestalt-proximity`): Objects near each other are perceived as a group. Spacing is a statement about relationship: labels must sit closer to their field than to neighbors.
  *Source:* [Laws of UX – Law of Proximity](https://lawsofux.com/law-of-proximity/)
- **Gestalt: symmetry and order** (`gestalt-symmetry`): Symmetrical elements are perceived as a coherent, stable unit. Balanced layouts feel orderly and easier to parse.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Internal ≤ external spacing** (`internal-lte-external`): Space inside a group must be smaller than the space around it, by at least 1.5× and ideally 2×. Label to input 8px vs field to field 24px, heading space above 2–3× the space below. When the ratio inverts or equalizes, groups become ambiguous.
  *Source:* [NN/g – Proximity principle in visual design](https://www.nngroup.com/articles/gestalt-proximity/)
- **Layout owns the space between** (`layout-owns-spacing`): A component owns its padding. The parent layout owns the gap between children. Reusable components never set outside margins, because margin breaks encapsulation, collapses unpredictably, and doubles in flex/grid. Use gap or Stack instead.
  *Source:* [Every Layout – The Stack](https://every-layout.dev/layouts/stack/)
- **Optical over geometric alignment** (`optical-alignment`): Align things so they look aligned, not so the bounding boxes match: trim text to cap height and baseline, use less padding on a button's icon side, center a play triangle on its centroid, and let round shapes overshoot edges.
  *Source:* [Chrome for Developers – CSS text-box-trim](https://developer.chrome.com/blog/css-text-box-trim)
- **Perpetual intermediates** (`perpetual-intermediates`): Most users quickly stop being beginners but rarely become experts; optimize for intermediates, with onramps for novices and accelerators for experts.
  *Source:* [Cooper et al. – About Face, 4th ed.](https://www.wiley.com/en-us/About+Face%3A+The+Essentials+of+Interaction+Design%2C+4th+Edition-p-9781118766576)
- **Readable measure (don't fill the screen)** (`readable-measure`): Cap running text at about 60–75 characters (60ch Every Layout axiom) and center it with gutters. Width is not something to fill. Exception: data grids and canvases, whose value is the width itself.
  *Source:* [Every Layout – Axioms](https://every-layout.dev/rudiments/axioms/)
- **Safe areas are not margins** (`safe-area-plus-margin`): On notched or rounded mobile screens, edge padding is max(page margin, safe-area inset). A plain env() inset is 0 in portrait and leaves text touching the edge, and a plain margin lets the notch or home indicator cover content.
  *Source:* [WebKit – Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
- **Seek universal usability** (`universal-usability`): Design for plasticity across novices and experts, ages, abilities, languages and devices. Shneiderman golden rule #2.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
