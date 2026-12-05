# Color Systems, OKLCH & Contrast — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Building a multi-hue button palette: HSL vs OKLCH (`color-hsl-vs-oklch-scale`)
**Platform:** all | **Principles:** `perceptual-lightness`, `contrast-by-step-distance`, `consistency-standards`, `aesthetic-usability` | **Live demo:** `site/src/demos/color/color-hsl-vs-oklch-scale.tsx`

**Problem:** A project tool needs nine colored 'project color' buttons with white labels (red, orange, yellow, green, teal, blue, indigo, purple, pink). How do you generate the fills so every label is readable?

### ✕ Don't — Same HSL lightness for every hue
Nine solid buttons labelled 'Open project' in white 14px/500 text. Fills are hsl(H 70% 50%): #d92626, #d98026, #d9ca26, #26d944, #26d9ca, #2662d9, #3526d9, #9d26d9, #d92680. Each button shows a contrast chip: 4.93, 2.97, 1.69, 1.89, 1.77, 5.48, 8.64, 5.66, 4.63. A toggle 'Show in grayscale' reveals wildly different gray values, so yellow, green, and teal look nearly white.
- ✕ HSL lightness ignores how bright each hue looks. At 'l:50%' OKLCH L ranges from 0.44 to 0.83.
- ✕ White-text contrast spans 1.69–8.64:1, so four of the nine buttons fail WCAG AA.
- ✕ Visual weight is uneven: indigo looks heavy and yellow looks washed out, even though they're meant to be peers.

### ✓ Do — Fixed OKLCH L, hue-specific chroma
The same nine buttons with fills oklch(0.55 C H), with chroma clamped into the sRGB gamut: #b94642, #ac5701, #867003, #278733, #058379, #2971c6, #5a66c7, #8656b7, #af467e. Contrast chips read 4.57–5.25 and all pass. The grayscale toggle shows nine nearly identical grays. A slider moves the shared L from 0.45 to 0.75 and every chip updates together, flipping to black text above about L 0.68.
- ✓ Equal OKLCH L gives about equal perceived lightness and contrast across hues.
- ✓ Contrast becomes a single knob (L) rather than nine hand-tuned exceptions.
- ✓ Chroma clamping keeps colors inside the sRGB gamut without shifting hue.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixed-L OKLCH scale generator** | Custom design systems that need many matched hues | Predictable contrast. Yellows go olive at mid L and need hand-tuning or dark text. |
| **Contrast-targeted generation (Adobe Leonardo)** | You must guarantee specific ratios against several backgrounds or modes | Hits exact ratios. Less direct control over the look of each swatch. |
| **Off-the-shelf tuned scales (Radix, Tailwind v4 OKLCH)** | Teams without a color specialist | Proven and fast. Sky, mint, lime, yellow, and amber need dark text, and brand fit is limited. |

**Sources:** [Evil Martians – OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) · [Stripe – Designing accessible color systems](https://stripe.com/blog/accessible-color-systems) · [Björn Ottosson – Oklab](https://bottosson.github.io/posts/oklab/) · [Radix – Composing a palette](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette)

---

## Neutrals for an app shell: pure gray vs tinted (`color-tinted-neutrals`)
**Platform:** desktop | **Principles:** `tinted-neutrals`, `color-is-relative`, `aesthetic-usability`, `gestalt-similarity` | **Live demo:** `site/src/demos/color/color-tinted-neutrals.tsx`

**Problem:** An issue-tracker shell has a sidebar, toolbar, table, borders, and muted text around a blue accent (oklch(0.56 0.17 255) #1a73d5). Which grays do you use?

### ✕ Don't — Pure #808080-family grays
Page #fafafa, sidebar #f2f2f2, borders #e4e4e4, muted text #717171, and primary text #181818, all with chroma 0. The blue 'New issue' button and blue selected row sit on these dead grays. A side-by-side toggle compares the warm and cool variants.
- ✕ Next to a saturated accent, zero-chroma grays look dirty or slightly complementary (simultaneous contrast).
- ✕ The shell and the accent feel like two unrelated systems.
- ✕ Nothing is technically wrong, but the result reads as 'unstyled default'.

### ✓ Do — Neutrals tinted toward the accent hue
The same layout using cool neutrals at OKLCH H 255 and C about 0.012: page #f7fafe, sidebar #edf2fa, borders #dfe5ed, muted text #6d7279, and text #15191e. A 'Tint' segmented control switches among None, Cool (H 255), and Warm (H 70: #fff9f3, #f6f1eb, #e9e4de, #75716b, #1b1813) so you can compare. Contrast values are unchanged between versions.
- ✓ The neutrals share the accent's hue family, so the UI reads as one palette.
- ✓ The chroma is small enough that grays still read as neutral, so status colors keep their meaning.
- ✓ Lightness is identical, so accessibility doesn't change, only the feel.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Accent-matched gray family (Radix slate/sage/mauve/sand/olive)** | Single-brand apps with a clear accent hue | Cohesive. Saturated grays can clash with colorful badges, especially in dark mode. |
| **Pure neutral (Radix gray, Tailwind neutral/zinc)** | Multi-tenant or highly colorful content such as charts and labels | Never clashes. Can feel sterile. |
| **Parametric tint (neutral H = brand H, C 0.005–0.015)** | Themeable products | Follows any brand automatically. Needs a C ceiling so it doesn't turn into a color. |

**Sources:** [Radix – Composing a palette](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette) · [Refactoring UI – Building your color palette](https://www.refactoringui.com/previews/building-your-color-palette) · [Tailwind CSS – Colors](https://tailwindcss.com/docs/colors)

---

## Accent restraint on a busy project dashboard (`color-accent-restraint`)
**Platform:** desktop | **Principles:** `accent-scarcity`, `von-restorff`, `gestalt-focal-point`, `one-meaning-per-hue`, `minimalist-design` | **Live demo:** `site/src/demos/color/color-accent-restraint.tsx`

**Problem:** A project dashboard has a 'New task' primary action, filters, nav icons, links, tags, and a chart. How much of the brand violet (oklch(0.52 0.18 295)) should appear?

### ✕ Don't — Brand violet everywhere
Violet appears on the 'New task' solid button, plus solid violet 'Export', 'Filter', and 'Share' buttons, violet nav icons, violet H2 headings, violet tag pills, violet links, and a violet chart line. A counter in the corner reads 'Accent pixels: 31%'.
- ✕ Isolation is lost: nothing stands out when everything is accented (von Restorff).
- ✕ Headings and links share a color, so users can't tell which text is clickable.
- ✕ Users can't find the main action at a glance, and the brand feels loud rather than confident.

### ✓ Do — One accent, neutral rest
Only 'New task' is a solid violet button. Export, Filter, and Share are neutral ghost buttons (gray-11 text, gray-7 border). Nav icons are gray-11, and the active nav item uses a violet-3 background, violet-12 text, and a 2px violet-9 left bar. Headings are gray-12, links are violet-11 underlined on hover, tags are neutral gray pills, and the chart uses the categorical palette. The counter reads 'Accent pixels: 6%'. A toggle switches between the two versions.
- ✓ A single isolated accent creates a focal point for the primary action.
- ✓ Accent text is reserved for interactive elements, so color itself signals 'clickable'.
- ✓ Neutral tags and charts stop competing with the action layer.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **One solid accent per region plus ghost secondary buttons** | Most product screens | Clear hierarchy. Secondary actions are less discoverable. |
| **Accent only for selection and links; primary uses neutral-12 solid** | Monochrome or tool-like UIs (Linear, Vercel) | Very calm. The brand has a weaker presence. |
| **Meaningless decorative palette (Atlassian accent.*) at subtle emphasis** | Tags, categories, or user content that needs variety | Gives variety without diluting the accent. Needs a clear rule that it never means status. |

**Sources:** [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Atlassian Design – Color](https://atlassian.design/foundations/color) · [60-30-10 rule critique](https://bootcamp.uxdesign.cc/problems-with-the-60-30-10-rule-25206d02bbfd)

---

## User-picked label colors with readable text (`color-label-auto-contrast`)
**Platform:** all | **Principles:** `constrained-user-color`, `perceptual-lightness`, `smart-defaults`, `error-prevention` | **Live demo:** `site/src/demos/color/color-label-auto-contrast.tsx`

**Problem:** Users create issue labels and pick any color with a hex picker. How do you render the label text so it's always readable, in light and dark mode?

### ✕ Don't — Fixed white text on any user color
Eight labels with white 12px/500 text on user hexes: 'bug' #d73a4a (4.57), 'good first issue' #7057ff (4.67), 'help wanted' #0e8a16 (4.50), 'docs' #fbca04 (1.55), 'question' #d876e3 (2.76), 'triage' #a2eeef (1.31), 'wontfix' #e4e669 (1.33), and 'infra' #2b8786 (4.27). The light labels are unreadable. A variant shows the naive 'lightness switch' producing gray text #929292 on #2b8786.
- ✕ Four of the eight labels fail badly. Yellow and cyan with white text are illegible.
- ✕ A crude RGB-sum threshold produces gray text near midtones, which fails both ways.
- ✕ Light labels such as #a2eeef also vanish against a white page because they have no border.

### ✓ Do — Keep the user's hue, normalize lightness and chroma
Each label stores the hue only. It renders with background oklch(0.92 0.05 H) and text oklch(0.42 0.12 H), for example bug bg #fedbd7 with text #822b2a (7.0:1), docs bg #f4e3bf with text #624800 (6.8:1), and infra bg #c0f0e9 with text #005a52 (6.5:1). In dark mode the bg is the hue at alpha 0.18 and the text is oklch(0.82 0.10 H). A mode toggle switches to 'Solid fill' with auto text via OKLCH L threshold 0.623, and #2b8786 is then flagged with a warning to adjust. The picker shows a live preview chip at real size with a pass/fail badge.
- ✓ Every label lands at about 6.5–7:1 regardless of the color picked, so contrast is constant by construction.
- ✓ Users still recognize 'their' color because hue is what people remember.
- ✓ Dark mode works without per-label tuning, and midtone failures can't occur.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Normalized tint (hue in, fixed L/C out)** | Labels, tags, and categories where the exact hex doesn't matter | Always accessible. The exact brand hex isn't honored. |
| **Solid user fill + auto black/white text (OKLCH L threshold, contrast-color())** | Users expect the exact hex (GitHub style) | Faithful to the picked color. Midtones (#0e8a16, #2b8786) sit near 4.5:1 with either text color. |
| **Curated swatch set (12–16 pre-validated pairs) + optional custom** | Most SaaS apps | Simple and consistent. Custom colors still need one of the two approaches above. |

**Sources:** [Firsching – Why some GitHub labels are illegible](https://firsching.ch/github_labels) · [Lea Verou – Emulating contrast-color()](https://lea.verou.me/blog/2024/contrast-color/) · [Evil Martians – OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) · [GitHub community – colorblind modes don't adjust label colors](https://github.com/orgs/community/discussions/65557)

---

## Applying a customer's brand color in a white-label app (`color-tenant-brand-theming`)
**Platform:** all | **Principles:** `constrained-user-color`, `one-meaning-per-hue`, `error-prevention`, `consistency-standards` | **Live demo:** `site/src/demos/color/color-tenant-brand-theming.tsx`

**Problem:** Each tenant uploads a brand color that themes their workspace. Tenant Sunbeam picks #ffd400 (yellow). How do you apply it without breaking buttons, links, and focus?

### ✕ Don't — Brand hex piped straight into --accent
The 'Create invoice' button is #ffd400 with white text (1.43:1). Links are #ffd400 on white (unreadable). The focus ring is #ffd400 (invisible), the selected row is a yellow tint indistinguishable from the warning banner, and the dark-mode accent is unchanged. A dropdown switches tenants: neon green #00e676 (1.67), orange #ff6f00 (2.79), sky #00b2ff (2.38), and red #ff0000, which collides with the 'Delete' danger button.
- ✕ Most bright brand colors fail white-text contrast badly (1.4–2.8:1).
- ✕ Tenant color leaks into focus and selection, so keyboard users lose their place.
- ✕ A brand red or yellow collides with the danger and warning semantics.

### ✓ Do — Keep the brand hue, derive role lightness, validate at save
The raw #ffd400 appears only as a 4px top bar and the logo tile. The button uses the derived accent oklch(0.52 0.107 94) #7d6700 with white text (5.51:1). Links use accent-11 and the selected row uses accent-3 plus a left bar. Focus stays the system blue two-tone ring. The theme settings page shows the input swatch, the derived light and dark swatches, and pass/fail chips for button, link, focus, and badge. Picking #ff0000 shows a note: 'Close to our error color, so we'll use it for headers and charts only.' The tenant dropdown cycles all brands, and every one passes.
- ✓ Hue carries brand recognition, and fixed L per role guarantees contrast.
- ✓ Focus, status, and neutral tokens are not tenant-controllable, so meaning and accessibility hold.
- ✓ Validation and preview at save time prevent broken themes from ever shipping.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Hue-preserving role derivation (fixed L per role, clamped C)** | White-label SaaS where tenants give one color | Robust. Brand teams may say the button 'isn't our yellow'. |
| **Seed-based scheme (Material HCT SchemeFidelity / SchemeContent)** | Teams on Material, or wanting full tonal palettes from one seed | Complete role set with accessible on-colors. Ties you to the MCU library. |
| **Tenant picks from curated themes + raw brand in logo zone only** | Enterprise with strict accessibility, few tenants care | Zero risk. Low brand expression. |

**Sources:** [Material Color Utilities – schemes](https://www.github.com/material-foundation/material-color-utilities/blob/main/make_schemes.md) · [Adobe Leonardo](https://leonardocolor.io/) · [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Brad Frost – The many faces of themeable design systems](https://bradfrost.com/blog/post/the-many-faces-of-themeable-design-systems/)

---

## Deployment status that works for color-blind users (`color-status-colorblind`)
**Platform:** all | **Principles:** `color-not-sole-cue`, `lightness-separates-status`, `universal-usability`, `recognition-over-recall` | **Live demo:** `site/src/demos/color/color-status-colorblind.tsx`

**Problem:** A deployments table shows status per row: Failed, Building, Queued, Ready, Canceled. How do you encode status so the roughly 8% of men with red-green CVD can read it?

### ✕ Don't — Hue-only dots
Each row starts with an 8px dot: red #ef4444 (Failed), amber #f59e0b (Building), gray #9ca3af (Queued), green #22c55e (Ready), and a lighter red #f87171 (Canceled), with no text. A 'Simulate' segmented control (Normal, Deuteranopia, Protanopia, Grayscale) shows Failed and Ready becoming near-identical olive dots.
- ✕ Red and green differ mainly in hue at similar lightness, and deutan/protan users lose that axis.
- ✕ The dots are below 3:1 against white (green #22c55e is 2.28:1), so they are hard to see for everyone.
- ✕ There is no text or shape, so screen readers and grayscale prints get nothing.

### ✓ Do — Hue + lightness + icon shape + word
Each row has a pill with an icon and a word: ✕ in a circle with 'Failed' (red-11 text on red-3, about L 0.50), a spinning ◐ with 'Building' (amber-11 on amber-3, about L 0.48), ◷ with 'Queued' (gray-11 on gray-3), ✓ in a circle with 'Ready' (green-11 on green-3, about L 0.45), and ⊘ with 'Canceled' (gray). The simulate control shows every pill still distinguishable by shape and text. An option swaps Ready and Failed to blue and orange.
- ✓ Shape and text carry the meaning, so color only reinforces it (WCAG 1.4.1).
- ✓ Status hues are also separated in lightness, so they stay distinct in grayscale.
- ✓ Text pills meet 4.5:1, and the icons meet the 3:1 non-text minimum.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Icon + word pill (tinted bg)** | Tables and lists with room for a word | Most robust. Takes width on mobile. |
| **Distinct icon shapes only + accessible name / tooltip** | Dense grids and narrow columns | Compact. Relies on users learning the shapes, and tooltips don't work on touch. |
| **CVD theme (blue/orange swap) as user setting** | Diffs, up/down metrics, finance | Helps red-green CVD users. GitHub users reported new collisions, so it doesn't replace shape and text. |

**Sources:** [Wikipedia – Color blindness (epidemiology)](https://en.wikipedia.org/wiki/Color_blindness) · [Okabe & Ito – Color Universal Design](https://jfly.uni-koeln.de/color/) · [GitHub changelog – Protanopia & deuteranopia themes](https://github.blog/changelog/2022-04-19-protanopia-deuteranopia-colorblind-themes-beta/) · [IBM Carbon – Data viz alert palette](https://carbondesignsystem.com/data-visualization/color-palettes/)

---

## Disabled buttons that are visible but clearly inactive (`color-disabled-state`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `states-as-lightness-steps`, `help-documentation`, `signifier` | **Live demo:** `site/src/demos/color/color-disabled-state.tsx`

**Problem:** On a team settings page, 'Invite member' is unavailable to non-admins. How should the disabled button look next to an enabled 'Save' button?

### ✕ Don't — Too faint, or too similar
Variant A (too faint): the label is #d1d5db on white (1.47:1) with a #f3f4f6 fill (1.10:1 against the page), so it is nearly invisible. Variant B (too similar): the button keeps the accent fill #1a73d5 at 85% opacity with white text, so it looks enabled, and clicking does nothing. A toggle flips between A and B, and neither explains why it's disabled.
- ✕ At 1.5:1 users don't see the action exists, and they assume the feature is missing.
- ✕ Keeping the accent hue makes 'disabled' indistinguishable from 'enabled', so users click and get no feedback.
- ✕ A native disabled button can't take focus, so keyboard and screen-reader users never learn the reason.

### ✓ Do — Gray, flat, readable, explained
The disabled 'Invite member' has text #8b8f96 on fill #eceef1 (2.79:1, about APCA Lc 30+), with no accent hue, no shadow, and a not-allowed cursor. It uses aria-disabled='true' so it stays focusable, and focus or hover shows a tooltip: 'Only admins can invite. Ask Dana (Owner).' Next to it, 'Save' uses the accent #1a73d5 at 4.71:1. A slider compares disabled text contrast from 1.2 to 4.8:1 with a 'sweet spot' band around 2.5–3:1.
- ✓ Readable but clearly subdued: users see the action and know it's unavailable.
- ✓ Dropping the hue and elevation distinguishes it from enabled by more than lightness.
- ✓ An explanation turns a dead end into a next step.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Solid gray disabled tokens (Carbon/Primer)** | Default for buttons and inputs | Predictable across backgrounds. One more token set to maintain. |
| **Opacity-based disabled (Material 38% content / 12% container)** | Simple systems on plain surfaces | Easy. Turns muddy on colored or image backgrounds. |
| **Keep enabled, validate on click with an inline reason** | Permission or precondition gating | Most discoverable. Users may try something they can't do. |

**Sources:** [IBM Carbon – Color (disabled, interaction states)](https://carbondesignsystem.com/elements/color/overview/) · [APCA – Why APCA (Lc 30 for disabled)](https://git.apcacontrast.com/documentation/WhyAPCA) · [W3C – Understanding 1.4.3 Contrast (incidental/inactive exemption)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

---

## Coloring a multi-series chart (`color-dataviz-categorical`)
**Platform:** desktop | **Principles:** `palette-matches-data-type`, `color-not-sole-cue`, `lightness-separates-status`, `cognitive-load` | **Live demo:** `site/src/demos/color/color-dataviz-categorical.tsx`

**Problem:** A usage chart shows requests per team for 6 teams, plus a latency heatmap by hour. Which palettes?

### ✕ Don't — Rainbow for everything
The 6 lines use HSL rainbow hues (#ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff) with a separate legend box. Yellow and cyan lines are about 1.1–1.3:1 against white. The heatmap uses a jet colormap (blue→cyan→green→yellow→red) with bright yellow bands in the middle. A CVD simulator toggle shows the red and green lines merging.
- ✕ Lightness isn't monotonic, so jet creates false boundaries where the data has none (Borland & Taylor).
- ✕ Light rainbow hues fail 3:1 against the background, and red and green merge for CVD users.
- ✕ A separate legend forces back-and-forth lookups.

### ✓ Do — Categorical in fixed order, sequential by lightness
The lines use Okabe-Ito colors in order (#0072B2, #E69F00, #009E73, #CC79A7, #D55E00, #56B4E9), each 2px with a distinct marker (●▲■◆▼✚) and a direct label at the line end. Hovering a team dims the others to 20%. The heatmap uses a single-hue sequential blue (#edf5ff → #001141) with a legend bar, reversed in dark mode so lightest means highest. The CVD toggle shows lines still separable by marker and label.
- ✓ Okabe-Ito stays distinguishable under the common forms of CVD, and markers add redundancy.
- ✓ Monotonic lightness makes 'more' read as 'darker' without consulting the legend.
- ✓ Direct labels remove legend lookups.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixed-order categorical palette (Carbon 14 / Okabe-Ito 8)** | Up to about 6–8 nominal series | Consistent and CVD-aware. Past 8 series, group into 'Other' or use small multiples. |
| **Highlight one + gray the rest** | One series matters (e.g., 'your team') | Strongest focus. Loses comparison among the others. |
| **Perceptual sequential/diverging (viridis, cividis, Carbon purple↔teal)** | Heatmaps, magnitudes, deltas around zero | Accurate reading. Diverging needs a meaningful midpoint. |

**Sources:** [IBM Carbon – Data visualization color palettes](https://carbondesignsystem.com/data-visualization/color-palettes/) · [ColorBrewer – Scheme types](https://colorbrewer2.org/learnmore/schemes_full.html) · [Borland & Taylor – Rainbow color map (still) considered harmful](https://sci.utah.edu/~kpotter/Library/Papers/borland:2007:RCCH/index.html) · [Kenneth Moreland – Color advice](https://www.kennethmoreland.com/color-advice/)

---

## A hero/onboarding gradient that isn't muddy (`color-perceptual-gradient`)
**Platform:** all | **Principles:** `perceptual-interpolation`, `aesthetic-usability`, `color-is-relative`, `minimalist-design` | **Live demo:** `site/src/demos/color/color-perceptual-gradient.tsx`

**Problem:** The workspace welcome banner uses a brand gradient behind a heading and a 'Get started' button. How do you build it?

### ✕ Don't — sRGB complementary gradient with banding
A full-width banner from #0000ff to #ffff00 in default sRGB interpolation passes through flat gray #7f7f7f at the middle. White heading text sits over the yellow end (about 1.1:1), and a large dark navy-to-black radial gradient shows visible 8-bit banding steps. A 'Color space' toggle switches among srgb, oklab, and oklch.
- ✕ sRGB mixing of complements drops into a gray dead zone and looks muddy.
- ✕ Text contrast varies across the gradient and fails at the light end.
- ✕ Long, low-contrast dark gradients band visibly on 8-bit displays.

### ✓ Do — Analogous stops, Oklab interpolation, text on a stable zone
The banner uses linear-gradient(in oklab 135deg, oklch(0.55 0.2 290), oklch(0.62 0.19 340)), from violet to magenta with a lightness change of only 0.07. The white heading sits on the left two-thirds: the left stop #7552db gives 5.27:1, while the right stop #cc4da9 gives only 4.04:1, so text stays off the right third. A 3% noise texture overlay removes banding, and the 'Get started' button is a solid white fill with dark text. The toggle shows that the oklab version keeps color through the midpoint.
- ✓ Perceptual interpolation avoids the gray dead zone and keeps the hue path even.
- ✓ A small lightness range keeps text contrast stable across the whole surface.
- ✓ Grain or dithering hides banding, and the gradient stays decorative rather than meaningful.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Analogous 2-stop Oklab gradient** | Brand surfaces, hero areas, empty states | Rich and safe. Less dramatic than complementary pairs. |
| **OKLCH hue-path gradient (in oklch shorter/longer hue)** | Deliberately vivid, multi-hue brand moments | Vibrant. Easy to tip into rainbow kitsch, and it can leave the sRGB gamut. |
| **Flat color + subtle mesh/noise** | Product UI chrome, dense apps | Calmest and cheapest. Less 'wow'. |

**Sources:** [MDN – color-interpolation-method](https://developer.mozilla.org/en-US/docs/Web/CSS/color-interpolation-method) · [Evil Martians – OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) · [Björn Ottosson – Oklab](https://bottosson.github.io/posts/oklab/) · [IBM Carbon – gradients guidance](https://carbondesignsystem.com/data-visualization/color-palettes/)

---

## Default avatar colors for hundreds of users (`color-avatar-palette`)
**Platform:** all | **Principles:** `constrained-user-color`, `one-meaning-per-hue`, `recognition-over-recall`, `color-not-sole-cue` | **Live demo:** `site/src/demos/color/color-avatar-palette.tsx`

**Problem:** Users without photos get initials avatars in comments, assignee pickers, and live-presence stacks. How do you color them?

### ✕ Don't — Random hue per page load
Each avatar gets hsl(random 80% 60%) with white initials. Some are yellow-green (white initials at about 1.6:1), some are pure red next to the red 'Overdue' badge, and colors change on refresh. Two people in the presence stack share near-identical teal, and nothing else tells them apart.
- ✕ Raw random hues ignore lightness, so many fail contrast.
- ✕ Unstable colors break recognition, because users learn 'Ana is teal'.
- ✕ Saturated red and green avatars read as status, and near-duplicates make color useless for identity.

### ✓ Do — Hashed stable ID → curated 12-pair palette + name
hash(user.id) % 12 picks from 12 pre-validated tinted pairs at background oklch(0.92 0.05 H) and initials oklch(0.42 0.12 H), for example red #fedbd7/#822b2a, amber #f4e3bf/#624800, teal #c0f0e9/#005a52, blue #d4e6fe/#154d8c, and violet #e9dffe/#583a84, all 6.5–7.0:1. A toggle switches to the solid set at oklch(0.52 0.13 H) with white initials (5.2–5.9:1). The presence stack shows a name on hover, and live cursors carry a name tag. A 'Seed' input lets you type user IDs and watch them stay stable across reloads.
- ✓ Stable hashing builds recognition across sessions and devices.
- ✓ Pre-checked pairs guarantee contrast whatever the hash returns.
- ✓ Color stays secondary to initials and names, because 12 hues collide past about 5 users (birthday problem).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Hash → curated tinted pairs** | Comment threads, pickers, light-mode-heavy apps | Calm and accessible. Lower contrast against the page, so add a 1px ring. |
| **Hash → curated solid fills + white initials** | Presence stacks, cursors, small sizes | Strong identity. Can compete with status colors, so keep chroma below status chroma. |
| **User-chosen color from the curated set (Figma-style)** | Real-time multiplayer where users want their own identity | Personal and memorable. Duplicates in a room need a fallback such as name tags. |

**Sources:** [Dialpad Dialtone – Avatar](https://dialtone.dialpad.com/components/avatar.html) · [Radix – Composing a palette (multiplayer user colors)](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette) · [Redmine – avatar colors by user id proposal](https://redmine.org/issues/29824)

---
