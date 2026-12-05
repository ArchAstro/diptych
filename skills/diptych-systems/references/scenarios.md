# Design Systems, Tokens & Component APIs — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Rebrand: hard-coded hex vs semantic tokens (`sys-rebrand-hardcoded-vs-tokens`)
**Platform:** desktop | **Principles:** `token-layering`, `single-source-of-truth-tokens`, `semantic-token-naming`, `consistency-standards` | **Live demo:** `site/src/demos/systems/sys-rebrand-hardcoded-vs-tokens.tsx`

**Problem:** Marketing changes the brand color from blue to violet. How much of a 4-screen app (dashboard, settings, invoice list, modal) updates?

### ✕ Don't — Hex values pasted into every screen
Four mini-screens sit in a 2×2 grid with a 'Brand hue' slider above them. Dragging it recolors only the dashboard and half the settings page. The invoice list keeps #2563EB buttons, the modal keeps #2564EB links, and a counter reads '37 of 112 brand usages updated'. A 'grep #2563EB' panel lists near-duplicate hexes (#2563EB, #2564EB, #2463EA, rgb(37,99,235)).
- ✕ Each screen copied the value independently, so a rebrand is a search-and-replace across hundreds of files and near-miss hexes escape the search.
- ✕ The half-updated state ships, and users see two brands at once, which erodes trust.
- ✕ No one can answer 'where is brand color used?' without archaeology.

### ✓ Do — Screens consume semantic tokens
The same 2×2 grid and slider. Moving the slider changes one primitive ramp, every 'color.bg.accent.bold' and 'color.text.link' usage updates on all four screens at once, and the counter reads '112 of 112'. A side panel shows the alias chain: brand.violet.600 → color.bg.accent.bold → button.primary.bg.
- ✓ One decision lives in one place, so the rebrand is a one-line change.
- ✓ Components reference roles, not values, so every screen stays in sync.
- ✓ The alias chain doubles as documentation of where the brand appears.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Two-layer tokens (primitive + semantic)** | Most product apps with stable decisions | Simple and small, but component-level tweaks need new semantic tokens. |
| **Three-layer tokens (+ component tokens)** | Large systems, frequent per-component theming | Most flexible, but adds many more tokens and maintenance. |
| **Generated theme from few inputs (Linear: base, accent, contrast)** | Custom or user themes, many themes | Tiny surface and consistent, but needs a perceptual color engine and less hand control. |

**Sources:** [Fowler – Design token-based UI architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html) · [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Atlassian – Design tokens](https://atlassian.design/foundations/tokens/design-tokens)

---

## Dark mode: inverting colors vs token-mapped theme (`sys-dark-mode-invert-vs-mapped`)
**Platform:** all | **Principles:** `token-layering`, `semantic-token-naming`, `color-not-sole-cue`, `consistency-standards` | **Live demo:** `site/src/demos/systems/sys-dark-mode-invert-vs-mapped.tsx`

**Problem:** Users want dark mode for a project dashboard with avatars, charts, a brand logo and status pills. How is the dark theme produced?

### ✕ Don't — CSS filter: invert(1) hue-rotate(180deg)
A light/dark toggle applies an invert filter to the whole dashboard. Avatars and photos turn into negatives. The red 'Overdue' pill becomes teal and the green 'Done' pill pinkish. Drop shadows render as glowing white halos, and the brand logo flips to the wrong color.
- ✕ Inversion doesn't understand meaning: status colors change hue and stop meaning danger or success.
- ✕ Images and brand assets are corrupted, and shadows meant to imply elevation now glow.
- ✕ Pure-black backgrounds with pure-white text cause halation and eye strain.

### ✓ Do — Semantic tokens remapped per mode
The toggle switches a [data-theme] attribute. Each semantic token (bg.surface, bg.raised, text.default, status.danger.bg) has a dark value chosen by hand. Raised surfaces get slightly lighter rather than shadowed, status pills keep their hue with adjusted lightness, and photos are untouched. A tiny token inspector shows 'bg.raised: gray-0 → gray-850'.
- ✓ Meaning is preserved: danger stays red and success stays green in both modes.
- ✓ Elevation is expressed by surface lightness, which works on dark backgrounds.
- ✓ The same mechanism extends to high-contrast and density modes.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Hand-mapped dark values per semantic token** | Most apps, two modes | Best quality, but every new token needs two values. |
| **Platform semantic colors (Apple dynamic colors, prefers-color-scheme)** | Native-feeling apps, OS-following | Free adaptation including Increase Contrast, but limited brand control. |
| **Algorithmic generation in LCH/OKLCH** | Many themes or user-chosen themes | Scales to N themes, but needs tuning for edge hues (yellow). |

**Sources:** [IBM Carbon – Themes](https://carbondesignsystem.com/elements/themes/overview/) · [Apple HIG – Color](https://developer.apple.com/design/human-interface-guidelines/color) · [Material Web – Theming](https://github.com/material-components/material-web/blob/main/docs/theming/README.md)

---

## Seven slightly different buttons vs one Button with variants (`sys-seven-buttons`)
**Platform:** desktop | **Principles:** `consistency-standards`, `accessible-by-default`, `jakobs-law`, `enforce-with-tooling` | **Live demo:** `site/src/demos/systems/sys-seven-buttons.tsx`

**Problem:** Five teams built screens independently. What does the primary button look like across the product?

### ✕ Don't — A button per team
A 'specimen' strip shows seven primary buttons pulled from different screens: heights 32/34/36/38/40, radii 4/6/8/999, two blues, one with an uppercase label, one with a drop shadow, focus rings missing on three. An 'Inspect' toggle overlays the measurements in red.
- ✕ Users perceive inconsistency as low quality and must re-learn what is clickable on each screen.
- ✕ Each copy has its own bugs: three lack focus rings and one is a div without keyboard support.
- ✕ Fixing an accessibility issue means seven fixes in seven codebases.

### ✓ Do — One Button, documented variants
The strip collapses into one Button component shown as a variants × sizes matrix (solid, outline, ghost × sm, md, lg, plus danger tone). All instances on the sample screens share height tokens and the same focus ring. A coverage badge reads '7/7 instances from @ds/button'.
- ✓ Consistent signifiers make actions recognizable everywhere.
- ✓ Accessibility and fixes ship once and propagate to every product.
- ✓ The variant matrix makes the allowed design space explicit.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Shared styled Button package** | Multiple teams, one brand | Consistent and fast, but teams wait on the DS team for new variants. |
| **Headless primitive + local styling (React Aria/Radix)** | Teams need distinct looks but shared behavior | Accessible behavior shared, but visuals can still drift. |
| **Copy-in component (shadcn)** | Small team owning the code | Full control, but no upstream fixes, so copies can diverge again. |

**Sources:** [NN/g – Design Systems 101](https://www.nngroup.com/articles/design-systems-101/) · [Brad Frost – Atomic Design ch. 2](https://atomicdesign.bradfrost.com/chapter-2/) · [Productboard – Measuring DS adoption](https://productboard.com/blog/how-we-measure-adoption-of-a-design-system-at-productboard)

---

## Boolean-prop explosion vs variants and composition (`sys-boolean-prop-explosion`)
**Platform:** desktop | **Principles:** `impossible-states-unrepresentable`, `composition-over-configuration`, `error-prevention`, `constraints` | **Live demo:** `site/src/demos/systems/sys-boolean-prop-explosion.tsx`

**Problem:** A Button must support emphasis levels, danger, sizes, icons and loading. How is its API shaped?

### ✕ Don't — Fourteen boolean toggles
A props panel lists 14 checkboxes (primary, secondary, danger, ghost, outline, small, large, iconLeft, iconRight, iconOnly, loading, disabled, fullWidth, rounded) next to a live preview. Checking primary+ghost+outline+small+large renders a broken button with a dashed red border and a warning: '16,384 combinations, 15,900 invalid'. iconOnly with a label shows overlapping text.
- ✕ Each boolean doubles the state space, so most combinations are contradictory or untested.
- ✕ Precedence is hidden (does danger beat primary?), so consumers guess.
- ✕ Docs can't show the matrix and designers can't mirror it in Figma.

### ✓ Do — Orthogonal enums + slots
The panel shows three segmented controls (variant: solid/outline/ghost, tone: neutral/accent/danger, size: sm/md/lg), a 'loading' switch, and an icon slot picker. Every combination renders correctly, and a counter reads '27 combinations, 27 valid'. Choosing icon-only reveals a required 'aria-label' field that blocks rendering until filled.
- ✓ Mutually exclusive choices are one enum, so contradictions are impossible.
- ✓ Separate concerns (emphasis vs meaning vs size) compose freely.
- ✓ Types enforce accessibility requirements such as labels for icon-only buttons.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Enum variants (variant/tone/size)** | Leaf components with a fixed visual range | Small, predictable API, but new looks need a new enum value. |
| **Compound components / slots** | Containers with flexible content (Card, Dialog, Tabs) | Highly flexible, but more verbose and needs good docs. |
| **Polymorphic asChild/as** | Same look on different elements (Link styled as Button) | Reuses styling, but the consumer owns semantics and a11y of the swapped element. |

**Sources:** [MUI – API design approach](https://mui.com/guides/api/) · [Radix – Composition](https://www.radix-ui.com/primitives/docs/guides/composition) · [Why I separated variant from intent](https://dev.to/ku5ic/why-i-separated-variant-from-intent-in-my-component-api-56k0)

---

## One-off spacing and colors vs tokens, with a lint overlay (`sys-one-off-values-lint`)
**Platform:** desktop | **Principles:** `enforce-with-tooling`, `single-source-of-truth-tokens`, `gestalt-similarity`, `consistency-standards` | **Live demo:** `site/src/demos/systems/sys-one-off-values-lint.tsx`

**Problem:** A settings page was hand-tuned by several engineers. How many values are off-system, and how would you know?

### ✕ Don't — Magic numbers everywhere
A settings page looks almost right. A 'Lint overlay' toggle outlines every off-system value in red with labels: 'padding: 13px', 'gap: 7px', '#6B7280 vs token #6B7281', 'font-size: 15.5px'. A counter reads '41 off-system values'. Rows misalign by 1–3px and grays differ slightly.
- ✕ Near-miss values create visible jitter that users read as sloppiness.
- ✕ No single change can fix spacing or color globally.
- ✕ Without tooling, nobody notices until a redesign.

### ✓ Do — Tokens enforced by lint
The same page, with the overlay showing green ticks and 'space.inset.md', 'space.stack.sm', 'color.text.muted' labels. The counter reads '0 off-system values'. An editor strip shows a stylelint error blocking 'padding: 13px' with the suggestion 'use var(--space-inset-md)'.
- ✓ A constrained scale produces rhythm and alignment automatically.
- ✓ Lint makes the right thing the easy thing at authoring time.
- ✓ The one-off count becomes a trackable adoption metric.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Stylelint / ESLint token rules (Primer, Atlassian)** | Any codebase with CSS or CSS-in-JS | Strong guardrail, but needs escape-hatch comments for legitimate exceptions. |
| **Utility classes bound to tokens (Tailwind theme)** | Teams using utility CSS | Off-scale values are awkward to write, but arbitrary values like [13px] still leak. |
| **Typed token() function** | TypeScript CSS-in-JS | Autocomplete and compile-time checks, but runtime or Babel setup is required. |

**Sources:** [Primer stylelint-config](https://github.com/primer/stylelint-config) · [Atlassian – Use tokens in code](https://atlassian.design/foundations/tokens/use-tokens-in-code)

---

## Multi-tenant brand theming: unbounded vs constrained tokens (`sys-tenant-theming-contrast`)
**Platform:** desktop | **Principles:** `contrast-by-construction`, `token-layering`, `error-prevention`, `smart-defaults` | **Live demo:** `site/src/demos/systems/sys-tenant-theming-contrast.tsx`

**Problem:** Each customer organization can brand the app. One picks bright yellow. What happens to buttons, links and the nav?

### ✕ Don't — Tenant sets raw colors
A tenant settings panel has free color pickers for 'primary', 'primary text' and 'nav background'. Picking #FACC15 yellow with white text renders a primary button at 1.5:1 contrast and links unreadable on white. A contrast meter beside each element shows a red 'Fails AA'.
- ✕ Tenants aren't designers, so free-form colors routinely break WCAG contrast.
- ✕ Every tenant becomes a different, untested theme.
- ✕ Accessibility failures become the vendor's liability.

### ✓ Do — One brand input, derived safe tokens
The panel has a single 'Brand color' picker. The system generates a perceptual ramp and automatically picks on-color text (dark text on yellow) and a darker step for links on white. Contrast meters stay green ('4.8:1 AA'), and a note explains 'Adjusted link to step 700 for legibility'.
- ✓ Contrast is guaranteed by construction rather than reviewed after the fact.
- ✓ Tenants get recognizable branding without breaking the product.
- ✓ There is one theme pipeline to test instead of N bespoke themes.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Single seed → generated scale (Material dynamic color, Linear)** | Many tenants, low design involvement | Always legible, but brand purists may see adjusted hues. |
| **Curated brand presets** | Few tenants, premium feel | Fully reviewed, but limited choice. |
| **Constrained override slots (logo, accent only)** | Enterprise white-label | Predictable, but less brand expression. |

**Sources:** [Stripe – Designing accessible color systems](https://stripe.com/blog/accessible-color-systems) · [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Salesforce – SLDS global styling hooks](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-design-tokens)

---

## Mixed icon sets vs one icon system (`sys-icon-set-consistency`)
**Platform:** all | **Principles:** `consistency-standards`, `recognition-over-recall`, `gestalt-similarity`, `signifier` | **Live demo:** `site/src/demos/systems/sys-icon-set-consistency.tsx`

**Problem:** A toolbar and sidebar need about 12 icons (edit, delete, share, settings, search, filter, etc.). Where do they come from?

### ✕ Don't — Three icon families mixed
The toolbar mixes Material filled icons, thin Feather outlines and FontAwesome solids at 14, 16, 18 and 20px. 'Delete' appears as a trash can in one place and an X in another. Strokes vary from 1px to 3px, and baselines don't line up with labels.
- ✕ Visual noise from mixed weights and grids makes the UI feel assembled, not designed.
- ✕ Inconsistent metaphors (X vs trash) make the same action look different, and X also means 'close'.
- ✕ Icon-only buttons often lack labels.

### ✓ Do — One family, one grid, one metaphor registry
All icons come from one family on a 24px grid with a 1.5px stroke, sized by token (16/20/24) and colored with currentColor. Hovering an icon shows its registry name ('trash = delete, never X'). Icon-only buttons show their aria-label in a tooltip.
- ✓ Uniform weight and grid produce calm, coherent toolbars.
- ✓ One metaphor per concept supports recognition over recall.
- ✓ Sizing and color by token keeps icons in sync with type and themes.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Adopt one open-source family (Lucide, Phosphor, Material Symbols)** | Most teams | Fast and complete, but less brand distinctiveness. |
| **Custom icon set on a documented grid** | Brand-led products (Primer Octicons, Carbon) | Distinctive, but costly to design and extend. |
| **Variable icon font with axes (weight, fill, optical size)** | Need for weight/fill states | Flexible, but font loading and a11y need care. |

**Sources:** [GitLab Pajamas – Iconography](https://design.gitlab.com/) · [IBM Carbon – Design system](https://carbondesignsystem.com/elements/themes/overview/)

---

## Component docs: props table only vs usage guidance (`sys-docs-usage-guidance`)
**Platform:** desktop | **Principles:** `help-documentation`, `recognition-over-recall`, `snowflake-triage`, `knowledge-in-the-world` | **Live demo:** `site/src/demos/systems/sys-docs-usage-guidance.tsx`

**Problem:** A designer needs to choose between Button, Link and a ghost Button for 'View invoice'. What does the docs page offer?

### ✕ Don't — Props table dump
The docs page mock shows only the component name, an import line and a 20-row props table (variant: string, size: string, ...), with no rendered example, no guidance on when to use it, and no status. A search for 'link vs button' returns nothing.
- ✕ Docs describe the API but not the decision, so teams misuse components.
- ✕ Without examples, people copy from random product screens, which spreads mistakes.
- ✕ No status badge means deprecated components keep getting adopted.

### ✓ Do — Usage-first docs page
The docs page mock opens with a live example and code tab, then 'When to use / When not to use' (with a link: 'For navigation, use Link'). Do/Don't image pairs follow with one-line reasons, then an anatomy diagram numbered to slot names, a variants × states matrix, content rules ('Verb first, sentence case, ≤ 3 words'), an accessibility keyboard map, the props table, and a 'Stable' status badge.
- ✓ Guidance answers the actual question (which component, when).
- ✓ Do/Don't pairs teach by contrast, which is faster than prose.
- ✓ Content and a11y sections prevent the most common misuse.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Docs site from live components (Storybook + MDX)** | Any code-first system | Never drifts from code, but authoring guidance takes discipline. |
| **Dedicated docs platform (zeroheight, Supernova)** | Design-led orgs with Figma + code | Combines design and code, but embeds can drift. |
| **Docs in the IDE (JSDoc, typed props, lint messages)** | Developer adoption | Help is right at the point of use, but there's no room for visual do/don't. |

**Sources:** [GOV.UK Design System – Contribution criteria](https://design-system.service.gov.uk/community/contribution-criteria/) · [NN/g – Design Systems 101](https://www.nngroup.com/articles/design-systems-101/) · [GitLab Pajamas](https://design.gitlab.com/)

---

## Density: per-page hacks vs an app-wide density mode (`sys-density-token`)
**Platform:** desktop | **Principles:** `flexibility-efficiency`, `user-in-control`, `token-layering`, `consistency-standards` | **Live demo:** `site/src/demos/systems/sys-density-token.tsx`

**Problem:** Power users want to see more rows in data-heavy views. How do you offer compact density?

### ✕ Don't — Compact CSS on one page
The Resources table page has been hand-compressed with 4px paddings and 12px text, while the neighboring Details page remains comfortable. Moving between them jumps row heights from 32 to 48px. The compressed page also shrinks the alert banner and date picker to hard-to-hit 20px targets.
- ✕ Inconsistent density between pages breaks spatial memory and feels buggy.
- ✕ Blanket shrinking hurts readability and target size for informational and input-heavy parts.
- ✕ Each page re-implements its own compact variant.

### ✓ Do — Density mode as a token set
A 'Comfortable / Compact' switch in the user menu flips a density token set app-wide. Table row height animates from 44 to 32px, and control heights and paddings shrink across all pages. Alerts, help panels and the date picker keep comfortable sizing. The setting persists per user.
- ✓ One user preference applies everywhere, which is predictable.
- ✓ Tokens scale spacing consistently, so layouts keep their rhythm.
- ✓ Exempting reading and input-heavy components preserves usability.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Global density mode (Cloudscape comfortable/compact)** | Data-heavy enterprise apps | Consistent, but every component must support both modes. |
| **Per-component density prop (table contentDensity)** | Only tables need it | Cheap, but you can end up with mixed densities on one page. |
| **Three-step density (Atlassian cozy/comfortable/compact; Primer condensed/normal/spacious)** | Diverse user base and devices | Fine control, but triples QA. |

**Sources:** [Cloudscape – Content density](https://cloudscape.design/foundation/visual-foundation/content-density/) · [Atlassian – Design tokens (themes)](https://atlassian.design/foundations/tokens/design-tokens) · [Primer – Token names](https://primer.style/product/primitives/token-names)

---

## Design–code drift vs parity, shown as an overlay diff (`sys-design-code-drift`)
**Platform:** desktop | **Principles:** `design-code-parity`, `single-source-of-truth-tokens`, `enforce-with-tooling`, `consistency-standards` | **Live demo:** `site/src/demos/systems/sys-design-code-drift.tsx`

**Problem:** The Figma spec for a 'Create project' dialog was approved. What actually shipped?

### ✕ Don't — Spec and code evolved separately
A slider wipes between the Figma spec and the shipped dialog, and a 'Difference' blend highlights mismatches in magenta. Padding is 24 vs 20, the title is 18/600 vs 20/700, the primary button is on the left instead of the right, the radius is 12 vs 8, and the helper text is a different gray. A diff list counts '9 discrepancies'.
- ✕ Designers stop trusting the shipped product, and engineers stop trusting specs.
- ✕ Each discrepancy is small, but together they make the product feel off.
- ✕ Without parity, reviews become pixel-nitpicking instead of UX discussion.

### ✓ Do — Shared tokens and mirrored component APIs
The same wipe shows near-identical layers, with the difference blend almost black. Side labels show the Figma property 'Size=md, Variant=solid' next to the code '<Button size="md" variant="solid">', and both read 'space.inset.lg' from the same token file. The diff list reads '0 discrepancies, last visual test passed'.
- ✓ One token source and identical names mean the spec is the implementation.
- ✓ Visual regression catches accidental drift before release.
- ✓ Handoff becomes naming components, not redlining pixels.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Tokens in Git synced to Figma variables (Tokens Studio)** | Design + code teams sharing decisions | Single source, but needs sync discipline and tooling. |
| **Visual regression tests per story (Chromatic)** | Code-side guard | Catches unintended change, but baselines need reviewing. |
| **Code-first design (design in browser, Figma Code Connect)** | Engineering-heavy teams | Code is truth, but less freedom for designers to explore. |

**Sources:** [Figma – Guide to variables](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma) · [Chromatic docs](https://www.chromatic.com/docs/) · [Fowler – Design token-based UI architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html)

---
