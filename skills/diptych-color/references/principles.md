# Color Systems, OKLCH & Contrast — Underlying Principles (26)

- **Accent scarcity** (`accent-scarcity`): The accent hue signals 'act here' only when it is rare: aim for about one solid accent element per region and neutral everything else. In dense product UI a realistic split is about 90% neutral, 8% accent, and 2% status, not the interior-design 60-30-10.
  *Source:* [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- **Aesthetic and minimalist design** (`minimalist-design`): Every extra unit of information competes with the relevant ones and diminishes their visibility; remove irrelevant or rarely needed content. Nielsen heuristic #8.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Aesthetic-usability effect** (`aesthetic-usability`): Users perceive attractive designs as more usable and tolerate minor issues more. Polish can also mask real usability problems in testing.
  *Source:* [Laws of UX – Aesthetic-Usability Effect](https://lawsofux.com/aesthetic-usability-effect/)
- **Cognitive load** (`cognitive-load`): Mental effort needed to use an interface: intrinsic (task), extraneous (presentation) and germane (learning). Eliminate extraneous load; sequence intrinsic load.
  *Source:* [NN/g – Minimize Cognitive Load to Maximize Usability](https://www.nngroup.com/articles/minimize-cognitive-load/)
- **Color is relative (simultaneous contrast)** (`color-is-relative`): The same color looks different depending on what surrounds it and how big it is (Albers, Interaction of Color, 1963). Test tokens in place: on tinted rows, in dark mode, and at their real size. Don't judge them as isolated swatches.
  *Source:* [Brown University – Albers color contrast](https://cs.brown.edu/courses/cs092/VA10/HTML/AlbersExplanation.html)
- **Consistency and standards** (`consistency-standards`): Users should not have to wonder whether different words, situations or actions mean the same thing; follow platform and industry conventions. Nielsen #4, Shneiderman #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Constrain user-supplied color** (`constrained-user-color`): Treat colors that users or tenants choose (labels, brands, presence) as a hue input, not a finished value. Keep the hue, set lightness and chroma per role, and validate contrast before saving. Raw brand colors appear only where contrast doesn't matter, such as a logo or a thin stripe.
  *Source:* [Lea Verou – Emulating contrast-color()](https://lea.verou.me/blog/2024/contrast-color/)
- **Contrast by step distance** (`contrast-by-step-distance`): Give every hue the same lightness curve so contrast becomes a rule about step distance rather than a per-pair check. Stripe: 5 or more levels apart is safe for small text and 4 for icons or large text. Material HCT: a tone gap of 40 guarantees at least 3:1 and a gap of 50 guarantees at least 4.5:1.
  *Source:* [Stripe – Designing accessible color systems](https://stripe.com/blog/accessible-color-systems)
- **Error prevention** (`error-prevention`): Better than good error messages is a design that prevents problems: constraints, good defaults, confirmation for irreversible acts. Nielsen #5, Shneiderman #5.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Gestalt: focal point** (`gestalt-focal-point`): Whatever stands out visually captures attention first. One focal point per view; competing focal points cancel each other.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Gestalt: similarity** (`gestalt-similarity`): Elements that look alike (color, shape, size) are perceived as related even when apart. Keep interactive and static styles distinct.
  *Source:* [Laws of UX – Law of Similarity](https://lawsofux.com/law-of-similarity/)
- **Help and documentation** (`help-documentation`): Best if no explanation is needed; otherwise help should be searchable, contextual and focused on concrete steps. Nielsen heuristic #10.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Interpolate in a perceptual space** (`perceptual-interpolation`): Mix colors and draw gradients in Oklab or OKLCH. Mixing in sRGB drops through a gray dead zone (blue to yellow at 50% is #7f7f7f), and Lab/LCH shifts blue toward purple.
  *Source:* [Björn Ottosson – Oklab](https://bottosson.github.io/posts/oklab/)
- **Never use color as the only cue** (`color-not-sole-cue`): Pair color-coded meaning with a secondary cue (icon, text, pattern) for color-blind users and low-contrast conditions. Tognazzini; WCAG 1.4.1.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **One meaning per hue** (`one-meaning-per-hue`): Each hue family carries one job: accent for action, red for danger, amber for warning, green for success. Decorative or categorical color comes from a separate meaningless palette, and brand red must not double as error red.
  *Source:* [Atlassian Design – Color](https://atlassian.design/foundations/color)
- **Palette matches data type** (`palette-matches-data-type`): Categorical data gets distinct hues at similar lightness, capped around 6–8. Ordered data gets lightness that changes in one direction. Data with a meaningful midpoint gets a diverging palette with a light neutral center. Rainbow or jet maps create false boundaries.
  *Source:* [ColorBrewer – Scheme types](https://colorbrewer2.org/learnmore/schemes_full.html)
- **Perceptual lightness (author in OKLCH)** (`perceptual-lightness`): Define colors in a perceptually uniform space (OKLCH/Oklab, HCT) so equal L looks equally light across hues. In HSL, 'l:50%' ranges from OKLCH L 0.44 (indigo) to 0.83 (yellow), and white-text contrast varies from 1.7 to 8.6:1. At OKLCH L 0.55 every hue lands between 4.6 and 5.3:1.
  *Source:* [Evil Martians – OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Seek universal usability** (`universal-usability`): Design for plasticity across novices and experts, ages, abilities, languages and devices. Shneiderman golden rule #2.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Separate status by lightness, not just hue** (`lightness-separates-status`): About 8% of men (5% deuteranomaly alone) lose the red–green axis but keep lightness. Space status colors apart in OKLCH L and give each its own icon shape, so they still differ in grayscale and under color-vision deficiency.
  *Source:* [Okabe & Ito – Color Universal Design](https://jfly.uni-koeln.de/color/)
- **Signifier** (`signifier`): Any perceivable cue (deliberate or incidental, including social cues) that tells people where and how to act. 'What people need, and what design must provide, are signifiers.'
  *Source:* [Norman – Signifiers, not affordances](https://jnd.org/signifiers-not-affordances/)
- **Smart defaults** (`smart-defaults`): Pre-fill the option most users want when a clear winner exists, and make it easy to change. Abused defaults become the 'preselection' dark pattern.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **States as lightness steps** (`states-as-lightness-steps`): Hover, pressed, and selected are lightness shifts on the same hue (Carbon: hover half a step, selected one step, active two steps). In dark mode the direction flips. Selection also needs a non-color cue, and focus uses its own dedicated token.
  *Source:* [IBM Carbon – Color](https://carbondesignsystem.com/elements/color/overview/)
- **Tinted neutrals** (`tinted-neutrals`): Neutrals cover most of the pixels in an app. Pull them slightly toward the accent hue (OKLCH chroma 0.005–0.015) so they read as one family and don't look dead next to saturated color. Match the gray family to the accent, for example slate with blue and sand with amber.
  *Source:* [Radix Colors – Composing a palette](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette)
- **Visibility of system status** (`visibility-of-system-status`): Keep users informed about what is going on through appropriate feedback within a reasonable time. Nielsen heuristic #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Von Restorff (isolation) effect** (`von-restorff`): When several similar objects are present, the one that differs is most likely noticed and remembered. Make the primary action distinct, and use emphasis sparingly.
  *Source:* [Laws of UX – Von Restorff Effect](https://lawsofux.com/von-restorff-effect/)
