# Visual Hierarchy, Elevation & Dark Mode — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Hierarchy in a list row: size, weight, and color (`visual-hierarchy-levers`)
**Platform:** all | **Principles:** `gestalt-focal-point`, `cognitive-load`, `gestalt-similarity`, `aesthetic-usability` | **Live demo:** `site/src/demos/visual/visual-hierarchy-levers.tsx`

**Problem:** A project-list row shows a name, owner, status, last-updated time, and member count. How do you make the name scannable without everything shouting?

### ✕ Don't — Everything black, hierarchy by size alone
Each row has five pieces of text, all in pure black #000 at weight 400, with only font size varying (20px name, 18px owner, 17px status, 16px date, 15px count). Labels precede every value ('Owner: Ana Lopez', 'Updated: 3 hours ago'). Rows are 96px tall and visually noisy, and the eye has nowhere to land.
- ✕ Small size differences (1–2px) are imperceptible as hierarchy. They just look inconsistent.
- ✕ Uniform ink and weight mean every element competes equally, which increases scan time.
- ✕ Redundant labels add words without information because the formats are self-evident.

### ✓ Do — Three levers: weight and ink do the work
The name is 15px/600 in primary ink. The owner avatar plus name and the '3h ago' time sit on a second line at 13px/400 in muted ink (about 60% contrast step). The status is a small pill with icon plus word. The member count is a right-aligned avatar stack with tabular '+4'. No 'Owner:'/'Updated:' labels. Row height is 56px.
- ✓ Weight plus color contrast creates clear primary and secondary levels with only 2 sizes.
- ✓ De-emphasizing the secondary info makes the name pop without making it louder.
- ✓ Dropping self-evident labels reduces the text by about 40% and speeds scanning.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Two-line row (title + muted meta)** | Lists where each item has a name plus 2–4 attributes | Very scannable. Taller rows mean fewer items per screen. |
| **Single-line table with muted columns** | Dense data comparison, desktop, many attributes | Highest density and sortable. Truncation risk on small screens. |
| **Card with heading + key-value footer** | Visual or gallery content, fewer items, mobile | Room for imagery. Lowest density, and the cards can become boxitis. |

**Sources:** [Refactoring UI](https://www.refactoringui.com/) · [Refactoring UI — 7 Practical Tips for Cheating at Design](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)

---

## Line length and leading for long text (`visual-line-length`)
**Platform:** desktop | **Principles:** `cognitive-load`, `aesthetic-usability`, `universal-usability` | **Live demo:** `site/src/demos/visual/visual-line-length.tsx`

**Problem:** A doc page or issue description renders long paragraphs in a wide 1440px window. How wide should text run?

### ✕ Don't — Full-bleed paragraphs at 180 characters per line
Body text is 14px with line-height 1.2 and spans the full 1300px content area, about 180 characters per line. Paragraphs are separated by both a first-line indent and a 24px gap. A toggle on the mock widens the window to show the measure growing unbounded.
- ✕ Lines over about 90 characters make the eye lose its place on the return sweep.
- ✕ Tight 1.2 leading at small size crowds the ascenders and descenders.
- ✕ Using an indent and a gap together double-signals the paragraph break.

### ✓ Do — 66ch measure, 1.55 leading, 17px
Body text is 17px/1.55 with max-width 66ch, aligned to the left content column. Side margins hold a table of contents and metadata. Paragraphs use a 0.75em gap only. Headings use 1.15 line-height with balanced wrapping. Resizing the window keeps the measure constant while the margins flex.
- ✓ 45–90 characters, ideal about 66, is the long-standing typographic consensus (Bringhurst, Butterick).
- ✓ Leading of 120–145% or more for body gives each line its own channel.
- ✓ The extra width goes to useful margins (TOC, metadata) instead of unreadable lines.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixed ch measure (max-width: 60–70ch)** | Any prose: docs, comments, descriptions | Simple and robust. Leaves empty space on ultra-wide screens unless margins are used. |
| **Fluid type with clamp() + measure** | Marketing or editorial pages spanning phone to desktop | Size scales gracefully. Needs rem in the clamp to respect zoom. |
| **Multi-pane layout (content + sidebar/inspector)** | Apps where wide screens should show more context | Uses the space productively. More layout complexity, and it must collapse on mobile. |

**Sources:** [Practical Typography — Summary of key rules](https://practicaltypography.com/summary-of-key-rules.html) · [Practical Typography — Line length](https://practicaltypography.com/line-length.html) · [webtypography.net — Bringhurst 2.1.2](http://webtypography.net/2.1.2) · [Every Layout — Axioms (measure)](https://every-layout.dev/rudiments/axioms/)

---

## Form spacing: grouping by proximity (`visual-spacing-proximity`)
**Platform:** all | **Principles:** `gestalt-proximity`, `consistency-standards`, `cognitive-load` | **Live demo:** `site/src/demos/visual/visual-spacing-proximity.tsx`

**Problem:** A settings form has 3 groups (Profile, Notifications, Danger zone) with labeled fields. How do you space it so groups and label/field pairs read correctly?

### ✕ Don't — Uniform 16px everywhere, random one-offs
Every gap is 16px: label to input, input to next label, and group to group. A few elements have arbitrary 13px and 22px margins. Group headings float equidistant between the previous group's last field and the next group's first field, so you can't tell which group they belong to.
- ✕ Equal spacing removes the proximity cue. Labels look as attached to the field above as the field below.
- ✕ Ad-hoc values (13, 22) create subtle misalignments that read as sloppy.
- ✕ Headings without more space above than below belong to nothing.

### ✓ Do — Scale-based spacing: inner < outer
Label to input 8px, field to field 24px, group heading to first field 16px, group to group 64px with a hairline rule. All values come from the 4/8 scale (4, 8, 16, 24, 32, 48, 64). The Danger zone group is set apart with a red-tinted header and extra top space. Toggling an 'overlay spacing' button shows labeled spacing tokens.
- ✓ Gestalt proximity: tighter spacing binds label and field, and looser spacing separates groups.
- ✓ A constrained, non-linear scale makes every spacing decision obvious and consistent.
- ✓ Space, not boxes, creates structure, so there is less visual noise.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Spacing scale tokens (4/8pt)** | Always. The foundation of any design system | Consistent. Requires discipline so nobody uses one-off values. |
| **Stack/flow primitives (Every Layout)** | Component libraries, CMS content | Rhythm by default via owl selector or gap. Less per-element control. |
| **Fieldset groups with subtle backgrounds** | Very long forms with many sections | Strong grouping. Heavier visual, and it risks boxes in boxes. |

**Sources:** [Refactoring UI](https://www.refactoringui.com/) · [Every Layout](https://every-layout.dev/) · [Material 3 — Spacing](https://m3.material.io/foundations/layout/understanding-layout/spacing)

---

## Separating dashboard sections: borders vs space (`visual-borders-vs-space`)
**Platform:** desktop | **Principles:** `gestalt-proximity`, `gestalt-common-region`, `aesthetic-usability`, `cognitive-load`, `minimalist-design` | **Live demo:** `site/src/demos/visual/visual-borders-vs-space.tsx`

**Problem:** A dashboard has a header, 4 KPI tiles, a chart, and an activity feed. How do you separate regions without clutter?

### ✕ Don't — Boxitis: borders around everything
Every region is a 1px #ccc bordered card. Inside the cards, each KPI has its own bordered box, and the activity feed rows each have borders too, producing double borders where they meet. The chart sits in a bordered card inside a bordered panel. The screen looks like a spreadsheet of rectangles.
- ✕ Borders everywhere compete with the content and add visual noise.
- ✕ Nested borders create double lines and ambiguous hierarchy.
- ✕ Every element gets equal weight, so nothing stands out.

### ✓ Do — Space first, then tint, then a hairline
KPI tiles sit on a subtle step-2 background tint with no border and 24px gaps. The chart sits directly on the page under a small heading. Feed rows are separated by 12px of space and one hairline divider at step 6. Only interactive inputs have visible 3:1 borders. One raised element (an open filter popover) has a soft layered shadow.
- ✓ Proximity and background tint group content with far less weight than borders.
- ✓ Reserving borders for inputs makes interactive elements identifiable.
- ✓ Shadows only on floating layers keep elevation meaningful.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Whitespace only** | Simple pages, few regions, editorial layouts | Cleanest. Can feel loose in dense data apps. |
| **Tinted surfaces (bg step 1 vs 2)** | Dashboards, sidebars vs main, inspector panels | Clear regions with low noise. Needs careful dark-mode tuning. |
| **Hairline dividers (low-contrast rules)** | Lists, tables, settings rows | Precise and familiar. Overuse slides back into boxitis. |

**Sources:** [Refactoring UI — Use fewer borders](https://www.refactoringui.com/) · [Radix Colors — Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)

---

## Color roles: brand, status, and destructive (`visual-semantic-color`)
**Platform:** all | **Principles:** `von-restorff`, `consistency-standards`, `error-prevention`, `aesthetic-usability`, `color-not-sole-cue` | **Live demo:** `site/src/demos/visual/visual-semantic-color.tsx`

**Problem:** A team members page has a primary 'Invite' action, role badges, status (active/pending/suspended), and a 'Remove member' action. How should color be assigned?

### ✕ Don't — Rainbow UI with brand color on everything
Invite, Remove, Export, and Filter buttons are all solid brand-purple. Role badges are random saturated colors (Admin hot pink, Editor lime, Viewer cyan). Status uses red/green/yellow text with no icons. The 'Remove member' button is also purple and sits next to 'Invite'.
- ✕ When everything is accented nothing is. The primary action loses its von Restorff pop.
- ✕ A destructive action styled like the primary invites mistakes.
- ✕ Arbitrary saturated hues carry no meaning and clash. Red/green-only status fails colorblind users.

### ✓ Do — Semantic tokens: one accent, neutral rest, red reserved
Only 'Invite member' is a solid accent button. Export and Filter are neutral ghost buttons. Role badges are neutral grey pills with text. Status uses tinted pills with icon plus word (● Active green-tint, ◷ Pending amber-tint, ⊘ Suspended grey). 'Remove' lives in a row ⋯ menu as red text and opens a confirm dialog with a solid red button.
- ✓ One accent per view makes the primary action obvious.
- ✓ Red is reserved for destructive actions, so it keeps its warning power.
- ✓ Tokens (accent, danger, success, warning, neutral) keep color meaningful across the app.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **12-step scales + semantic aliases (Radix-style)** | Custom design systems needing fine control | Precise states (hover, pressed, border). Many tokens to maintain. |
| **Seed-generated roles (Material 3 HCT)** | Themeable or brandable products | Automatic, accessible pairings. Less hand-tuned character. |
| **Few-input theme generator (Linear: base, accent, contrast in LCH)** | Apps with user themes and high-contrast modes | Elegant and consistent. Upfront engineering investment. |

**Sources:** [Radix Colors — Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) · [Material 3 — Color system](https://m3.material.io/styles/color/system/overview) · [Linear — How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Stripe — Designing accessible color systems](https://stripe.com/blog/accessible-color-systems)

---

## Dark mode for an app with cards and popovers (`visual-dark-mode`)
**Platform:** all | **Principles:** `aesthetic-usability`, `consistency-standards`, `user-control-freedom` | **Live demo:** `site/src/demos/visual/visual-dark-mode.tsx`

**Problem:** How do you build a dark theme for an issue tracker with a sidebar, cards, and a popover menu?

### ✕ Don't — Inverted colors on pure black
Background #000, text #fff, cards #000 with a black drop shadow (invisible), and the popover the same #000 as the page so it blends in. The brand blue stays at full saturation and vibrates against the black. Grey secondary text is #666, which looks faint. Screenshots and illustrations are color-inverted.
- ✕ Pure white on pure black causes halation and eye strain, and smearing on OLED.
- ✕ Shadows vanish on black, so elevation is lost and popovers merge with the page.
- ✕ Saturated accents tuned for light backgrounds vibrate and hurt legibility in dark.

### ✓ Do — Layered near-black surfaces, softened ink
Page oklch(0.17 0.012 265), sidebar slightly darker, cards one step lighter, popover two steps lighter with a subtle 1px top highlight. Text is warm off-white about L 0.94 and secondary about L 0.76. The accent blue is lighter and less saturated. A 3-way System/Light/Dark toggle is shown with no flash on reload.
- ✓ Lighter surfaces show elevation where shadows can't (Material, Apple 'elevated' backgrounds).
- ✓ Off-white text and desaturated accents reduce glare while keeping contrast high.
- ✓ Respecting the system preference with an override matches user expectations.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Separate token set (semantic tokens remapped)** | Any app with a design system | Full control per surface. Doubles the palette tuning work. |
| **Tonal surface ladder (M3 surface-container lowest→highest)** | Material-based or heavily layered UIs | Systematic elevation. Can look flat without borders. |
| **Generated theme from base/accent/contrast (LCH/OKLCH)** | Products offering custom themes | One system for all themes. Requires a perceptual color pipeline. |

**Sources:** [Apple HIG — Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) · [Material Design 2 — Dark theme](https://m2.material.io/design/color/dark-theme.html) · [Material 3 — Elevation](https://m3.material.io/styles/elevation/overview) · [NN/g — Dark Mode vs. Light Mode](https://www.nngroup.com/articles/dark-mode/)

---

## Elevation with shadows (`visual-shadow-elevation`)
**Platform:** desktop | **Principles:** `feedback`, `aesthetic-usability`, `consistency-standards` | **Live demo:** `site/src/demos/visual/visual-shadow-elevation.tsx`

**Problem:** A kanban board has resting cards, a hovered card, a card being dragged, and an open context menu. How should depth be shown?

### ✕ Don't — Heavy black shadows, inconsistent light
Every card has box-shadow 0 0 15px rgba(0,0,0,.5), a gloomy halo on all sides. The context menu's shadow is offset up and left while the cards' shadows go down and right. The dragged card looks identical to resting cards. The board background is tinted blue, and the black shadows turn it muddy grey.
- ✕ Uniform heavy shadows make everything look elevated, so elevation means nothing.
- ✕ Conflicting light directions break the physical metaphor.
- ✕ Untinted black shadows desaturate colored backgrounds.

### ✓ Do — Layered, hue-tinted shadows by elevation
Resting cards have a tight 2-layer shadow (0 1px 1px, 0 2px 2px at 6% opacity, tinted to the board hue). Hover adds one layer. The dragged card lifts with a 5-layer shadow (offsets 1→16px, y = 2x), rotates 2°, and scales 1.02. The context menu uses the highest elevation. All light comes from above.
- ✓ Elevation tied to state (rest, hover, dragging, floating) communicates interactivity and layering.
- ✓ Layered shadows mimic a real penumbra and look natural.
- ✓ Hue-tinted shadows keep backgrounds vibrant.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Layered box-shadow tokens (shadow-1…5)** | Light themes, cards, popovers | Beautiful. Several layers cost paint, so never animate them directly. |
| **Border + subtle shadow hybrid** | Dense apps and dark mode | Crisp edges in both themes. Less dramatic depth. |
| **Surface tint elevation (M3 tonal)** | Dark mode, Material systems | Works where shadows fail. Needs a perceptual color ramp. |

**Sources:** [Josh W. Comeau — Designing Beautiful Shadows](https://www.joshwcomeau.com/css/designing-shadows/) · [Material 3 — Elevation](https://m3.material.io/styles/elevation/overview) · [Refactoring UI](https://www.refactoringui.com/)

---

## Dropdown menu animation timing (`visual-motion-timing`)
**Platform:** desktop | **Principles:** `doherty-threshold`, `feedback`, `aesthetic-usability` | **Live demo:** `site/src/demos/visual/visual-motion-timing.tsx`

**Problem:** A dropdown menu is opened hundreds of times a day. How should it animate?

### ✕ Don't — 600ms bouncy scale-from-zero
On click, the menu scales from scale(0) at its center with a 600ms elastic bounce, overshooting to 1.1. Closing replays the same 600ms. Clicking quickly twice forces the full animation to finish before reversing. A Play button replays it, and a counter shows cumulative seconds wasted after 200 opens.
- ✕ Long animations on high-frequency actions feel sluggish and waste time (200 opens × 1.2s = 4 minutes a day).
- ✕ Scaling from 0 at the center ignores where the menu came from.
- ✕ Non-interruptible keyframes block the user's next intent.

### ✓ Do — 160ms ease-out from the trigger, interruptible
The menu scales from 0.96 to 1 with opacity 0 to 1 over 160ms using cubic-bezier(0.23, 1, 0.32, 1), with transform-origin at the trigger button. Closing takes 120ms. It uses CSS transitions, so a rapid re-click reverses smoothly from the current state. Keyboard-opened menus appear instantly. Under prefers-reduced-motion it uses only a 100ms fade.
- ✓ Under 200ms with a strong ease-out feels instant yet still shows where the menu came from.
- ✓ Origin-aware scaling explains the spatial relationship to the trigger.
- ✓ Interruptible transitions and instant keyboard response respect frequency of use.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS transitions (transform/opacity, custom ease-out)** | Menus, popovers, tooltips | Cheap, interruptible, and compositor-friendly. Limited choreography. |
| **Spring physics (Framer Motion / Motion One)** | Gesture-driven or velocity-aware UI | Natural and interruptible with velocity. JS cost, and it can drop frames under load. |
| **No animation (instant)** | Command palettes, keyboard-triggered, very high frequency | Fastest. Loses spatial context for new users. |

**Sources:** [Emil Kowalski — 7 practical animation tips](https://emilkowal.ski/ui/7-practical-animation-tips) · [Emil Kowalski — Great animations](https://emilkowal.ski/ui/great-animations) · [Rauno Freiberg — Invisible details of interaction design](https://rauno.me/craft/interaction-design) · [Material Components — Motion (easing tokens)](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)

---

## Button states and press feedback (`visual-press-feedback`)
**Platform:** all | **Principles:** `feedback`, `visibility-of-system-status`, `error-prevention`, `doherty-threshold`, `perceived-performance` | **Live demo:** `site/src/demos/visual/visual-press-feedback.tsx`

**Problem:** A 'Save changes' button triggers a 1–2 second network request. What should each state look like?

### ✕ Don't — No press state, label swapped for a spinner
The button has no hover or active style. On click nothing changes for 300ms, then the label is replaced by a 16px spinner and the button shrinks from 132px to 48px wide, shifting the adjacent Cancel button. On success the button snaps back with no confirmation. Double-clicking sends two requests.
- ✕ Without immediate press feedback, users doubt the click registered and click again.
- ✕ A width change causes layout shift and moves the neighboring target.
- ✕ No success state means the user doesn't know if it saved (visibility of system status).

### ✓ Do — Instant press, stable width, clear outcome
Hover darkens the background one step (pointer devices only). Press applies scale(0.97) instantly. On click the button disables re-submission, keeps its width, and shows a spinner beside 'Saving…'. On success it morphs to '✓ Saved' for 1.5s, then returns to 'Save changes'. Errors show inline text below the button. Focus-visible shows a 2px ring.
- ✓ Instant tactile feedback (<100ms) confirms input before the network responds.
- ✓ Fixed width prevents layout shift and mis-taps.
- ✓ Explicit saving and saved states communicate system status and prevent duplicate submits.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **In-button loading state (fixed width)** | Form submits taking 0.5–5s | Feedback in context. Must handle accessibility (aria-busy, live status). |
| **Optimistic UI + undo toast** | Low-risk, reversible actions (like, archive, reorder) | Feels instant. Needs rollback handling on failure. |
| **Global progress indicator / autosave status** | Editors with continuous saving (docs, design tools) | Unobtrusive. Easy to miss, so it needs a persistent 'Saved' indicator. |

**Sources:** [Emil Kowalski — 7 practical animation tips (scale 0.97)](https://emilkowal.ski/ui/7-practical-animation-tips) · [NN/g — Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/) · [web.dev — Cumulative Layout Shift](https://web.dev/articles/cls)

---

## Toolbar icons: labels or not (`visual-icon-labels`)
**Platform:** desktop | **Principles:** `recognition-over-recall`, `fitts-law`, `consistency-standards`, `cognitive-load`, `discoverability` | **Live demo:** `site/src/demos/visual/visual-icon-labels.tsx`

**Problem:** A document editor toolbar has 9 actions (share, comment, history, export, duplicate, archive, star, present, settings). How do you present them?

### ✕ Don't — Nine mystery-meat icons
A row of nine 16px outline icons from three different icon sets with mismatched stroke weights, spaced 4px apart, with no labels or tooltips. 'History' is a clock, 'Archive' is a box, and 'Present' is a monitor. Users must hover-guess or click to find out.
- ✕ Few icons are universally understood, so unlabeled icons force recall and trial-and-error.
- ✕ Mixed icon sets break visual consistency.
- ✕ Tiny, tightly packed targets increase errors (Fitts's law).

### ✓ Do — Labeled primary actions, overflow for the rest
'Share' is a labeled primary button. 'Comment' and 'Present' are icon plus text buttons. Star is a toggle icon with a tooltip ('Star · S') and aria-pressed. The remaining five live in a ⋯ 'More' menu with icon plus label rows and shortcut hints. One icon set, 1.5px stroke at 20px, in 32px targets.
- ✓ Labels make actions recognizable without recall.
- ✓ Prioritizing by frequency reduces toolbar clutter (progressive disclosure).
- ✓ Tooltips with shortcuts help experts learn accelerators.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Icon + label buttons** | Primary and frequent actions, first-run users | Most usable. Takes horizontal space. |
| **Icon-only with tooltip + shortcut** | Dense pro tools with expert users (Figma, Linear) | Compact. Poor discoverability on touch and for new users. |
| **Overflow menu (⋯) with labeled items** | Infrequent actions | Clean toolbar. Hidden actions get used less. |

**Sources:** [NN/g — Icon Usability](https://www.nngroup.com/articles/icon-usability/) · [Emil Kowalski — 7 practical animation tips (tooltip delay)](https://emilkowal.ski/ui/7-practical-animation-tips)

---
