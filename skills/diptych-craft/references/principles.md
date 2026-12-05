# Craft Details, Perceived Speed & Anti-Slop — Underlying Principles (51)

- **A mechanical craft floor under every design** (`craft-floor`): Separate checkable mechanics from taste. The floor is never negotiable: contrast ≥4.5:1, visible focus, every state (hover, focus, active, disabled, loading, empty, error, success), no text overflow at any breakpoint, hit areas ≥24px (44px on touch), and themed browser surfaces. Direction stays open above the floor.
  *Source:* [Impeccable – skill/reference/craft-floor.md](https://github.com/pbakaus/impeccable)
- **Accent scarcity** (`accent-scarcity`): The accent hue signals 'act here' only when it is rare: aim for about one solid accent element per region and neutral everything else. In dense product UI a realistic split is about 90% neutral, 8% accent, and 2% status, not the interior-design 60-30-10.
  *Source:* [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- **Act on intent before commitment** (`intent-before-commit`): Use the moments before a click to make the result feel instant: prefetch on hover dwell or focus, start work on pointerdown, restore scroll and state on Back, and show spinners only when work exceeds a threshold. Perceived latency matters more than measured latency.
  *Source:* [Vercel – Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Aesthetic and minimalist design** (`minimalist-design`): Every extra unit of information competes with the relevant ones and diminishes their visibility; remove irrelevant or rarely needed content. Nielsen heuristic #8.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Aesthetic-usability effect** (`aesthetic-usability`): Users perceive attractive designs as more usable and tolerate minor issues more. Polish can also mask real usability problems in testing.
  *Source:* [Laws of UX – Aesthetic-Usability Effect](https://lawsofux.com/aesthetic-usability-effect/)
- **Affordance** (`affordance`): The relationship between an object's properties and an agent's capabilities that determines how it can be used. On screens nearly everything affords clicking, so what matters is whether the possibility is perceived.
  *Source:* [Norman – Signifiers, not affordances](https://jnd.org/signifiers-not-affordances/)
- **Anticipation** (`anticipation`): Bring the information and tools users will need to them, rather than making them search. 'A tool users can't find might as well not exist.'
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Browser defaults are unfinished work** (`finish-browser-defaults`): Untouched selection color, caret, scrollbars, focus rings, straight quotes, '...' and proportional digits signal an unfinished product. Theme ::selection and caret-color, stabilize the scrollbar gutter, balance headings, use tabular numerals for changing numbers, and use the … glyph and non-breaking spaces in units and shortcuts.
  *Source:* [Vercel – Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Choice overload** (`choice-overload`): Too many options overwhelm people and can reduce decisions and satisfaction. Curate, compare side by side, and recommend.
  *Source:* [Laws of UX – Choice Overload](https://lawsofux.com/choice-overload/)
- **Consistency and standards** (`consistency-standards`): Users should not have to wonder whether different words, situations or actions mean the same thing; follow platform and industry conventions. Nielsen #4, Shneiderman #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Critique by subtraction, after looking** (`subtractive-critique`): Review the rendered result at the sizes it ships at, fix everything one look reveals, then remove at least one accessory (a badge, glow, eyebrow, second CTA) before shipping. Name three elements that pattern-match a template and replace each with something only this product could own.
  *Source:* [Anthropic – frontend-design skill (restraint and self-critique)](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- **Design against worst-case content** (`worst-case-content`): Demo data hides breakage. Test every rendered value with very long and unbroken strings, one-letter names, non-Latin scripts, 0, 1 and huge counts, empty, single and 1,000+ item lists, missing optional fields and broken images. Check at 320px, the widest layout and 200% zoom, using a dev toggle between Demo, Worst, Empty, One and Huge.
  *Source:* [Emil Kowalski – break-ui skill](https://github.com/emilkowalski/skills)
- **Design for text expansion** (`design-for-expansion`): Strings grow 30–40% on average when translated, and short labels can grow 200–300% (IBM). Containers size to their content, wrap before they clip, and are tested with pseudo-localization and German or Finnish copy.
  *Source:* [W3C i18n – Text size in translation](https://www.w3.org/International/articles/article-text-size)
- **Discoverability** (`discoverability`): Users must be able to figure out what actions are possible and how to perform them. 'Any attempt to hide complexity will serve to increase it.'
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Doherty threshold** (`doherty-threshold`): Productivity soars when the computer and user interact at a pace (<400 ms) where neither waits on the other. Use optimistic UI, skeletons and progress to stay under it.
  *Source:* [Laws of UX – Doherty Threshold](https://lawsofux.com/doherty-threshold/)
- **Feedback** (`feedback`): Communicate the result of every action immediately, informatively and proportionately. Too little leaves users guessing; too much becomes noise that gets ignored.
  *Source:* [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Fitts's law** (`fitts-law`): Time to acquire a target grows with distance and shrinks with size (MT = a + b·log2(D/W + 1)). Make frequent targets big and close; keep destructive ones away from frequent ones.
  *Source:* [Laws of UX – Fitts's Law](https://lawsofux.com/fittss-law/)
- **Flexibility and efficiency of use** (`flexibility-efficiency`): Accelerators hidden from novices (shortcuts, bulk actions, saved views) speed up experts so the design serves both. Nielsen heuristic #7.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Flow** (`flow`): A state of energized, absorbed focus that requires clear goals, immediate feedback and a balance of challenge and skill. Interruptions and friction break it.
  *Source:* [Laws of UX – Flow](https://lawsofux.com/flow/)
- **Gestalt: common region** (`gestalt-common-region`): Elements inside a shared, clearly defined boundary are perceived as a group; this overrides proximity. Cards and panels define relationships.
  *Source:* [Laws of UX – Law of Common Region](https://lawsofux.com/law-of-common-region/)
- **Gestalt: focal point** (`gestalt-focal-point`): Whatever stands out visually captures attention first. One focal point per view; competing focal points cancel each other.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Graceful degradation** (`graceful-degradation`): Technology should work even when it fails: offline modes, read-only fallbacks and visible connection status instead of hard failure.
  *Source:* [Calm Technology – Principles](https://calmtech.com/)
- **Ground the look in the subject** (`subject-grounded-direction`): Before picking colors or fonts, state the product in one concrete sentence, the specific audience and the page's single job. Then draw palette, type, imagery and texture from the subject's own materials and vernacular, not from what software sites look like. Brand test: hide the nav, and if the hero could belong to another company, the direction is too weak.
  *Source:* [Anthropic – frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- **Help and documentation** (`help-documentation`): Best if no explanation is needed; otherwise help should be searchable, contextual and focused on concrete steps. Nielsen heuristic #10.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Help users recognize, diagnose, and recover from errors** (`error-recovery`): Error messages in plain language that precisely state the problem and constructively suggest a fix, shown where the error is. Nielsen heuristic #9.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Hick's law (Hick–Hyman)** (`hicks-law`): Decision time increases logarithmically with the number and complexity of choices. Reduce and group choices at decision points and highlight a recommended option.
  *Source:* [Laws of UX – Hick's Law](https://lawsofux.com/hicks-law/)
- **Intrinsic, container-aware layout** (`intrinsic-layout`): Set tolerances (min/max sizes, flex-basis, auto-fit, container queries) and let the browser decide, instead of hard viewport breakpoints. Components adapt to the slot they're in (sidebar vs main), not to the window.
  *Source:* [Every Layout](https://every-layout.dev/)
- **Jakob's law** (`jakobs-law`): Users spend most of their time on other sites, so they expect yours to work the same way. Use established conventions unless deviation clearly pays.
  *Source:* [Laws of UX – Jakob's Law](https://lawsofux.com/jakobs-law/)
- **Latency reduction** (`latency-reduction`): Acknowledge every click within ~50 ms, do work in the background, and tell users when they must wait. Measure the user's productivity, not the computer's.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Locus of attention** (`locus-of-attention`): Attention is a single spotlight; feedback and mode indicators outside it are missed. Put status and errors where the user is looking.
  *Source:* [Raskin Center – Core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)
- **Name the default, then escape it** (`escape-the-default`): Generative tools and hurried teams both drift to the statistical middle: Inter, a purple gradient, three equal cards, 'Elevate your workflow'. Write down the defaults you are refusing and what replaces each. Ban categories, not single names, because a banned font is soon replaced by the next common one (Space Grotesk). A pinned brief or existing design system overrides the list.
  *Source:* [Anthropic – Improving frontend design through Skills](https://claude.com/blog/improving-frontend-design-through-skills)
- **Occam's razor** (`occams-razor`): Among equally good solutions, prefer the one with the fewest assumptions. Remove elements until removing more would hurt function.
  *Source:* [Laws of UX – Occam's Razor](https://lawsofux.com/occams-razor/)
- **Perceived performance** (`perceived-performance`): How fast a system feels matters as much as how fast it is: optimistic updates, skeletons, progress indicators and instant acknowledgement shrink perceived wait.
  *Source:* [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Permit easy reversal of actions** (`easy-reversal`): Reversible actions relieve anxiety and encourage exploration of unfamiliar options. Shneiderman golden rule #6.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Plan tokens, review the plan, then build** (`plan-before-pixels`): Draft a compact token sheet first: 4–6 named colors, type roles, a layout concept and one signature element. Review it against the brief for genericness and revise the free axes before writing code. Fixing a plan costs a sentence, while fixing a built page costs a rebuild.
  *Source:* [Anthropic – frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- **Postel's law (robustness principle)** (`postels-law`): Be liberal in what you accept and conservative in what you send. Accept messy human input formats; output a clean canonical form.
  *Source:* [Laws of UX – Postel's Law](https://lawsofux.com/postels-law/)
- **Preserve state** (`preserve-state`): Remember where users left off (scroll, filters, drafts, open panels) across sessions and devices so they can resume.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Recoverable, meaning-preserving truncation** (`recoverable-truncation`): Truncate only where the visible part still tells items apart (middle ellipsis for IDs, paths and filenames, never for numbers), and always offer the full text on hover, focus or expand. WCAG 1.4.12 accepts an ellipsis only if the full content can be reached.
  *Source:* [W3C – Understanding SC 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- **Scale ambition to the surface's mode** (`ambition-by-mode`): Persuade surfaces (landing, pricing) get a committed point of view. Operate surfaces (apps, dashboards) and Read surfaces (docs) show ambition as precision, density, familiar patterns and restraint: panel-sized headings, letter spacing 0, small radii. Choose the mode from the surface, not from the product.
  *Source:* [OpenAI – Frontend prompt instructions](https://developers.openai.com/api/docs/guides/frontend-prompt)
- **Seek universal usability** (`universal-usability`): Design for plasticity across novices and experts, ages, abilities, languages and devices. Shneiderman golden rule #2.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Signifier** (`signifier`): Any perceivable cue (deliberate or incidental, including social cues) that tells people where and how to act. 'What people need, and what design must provide, are signifiers.'
  *Source:* [Norman – Signifiers, not affordances](https://jnd.org/signifiers-not-affordances/)
- **Spatial memory** (`spatial-memory`): Users remember where things are on screen and navigate by location. Keep positions stable; adaptive menus that reorder destroy this.
  *Source:* [Tidwell – Designing Interfaces (behavioral patterns)](https://www.oreilly.com/library/view/designing-interfaces-3rd/9781492051954/)
- **Spend boldness in one place** (`spend-boldness-once`): Give each page one signature element (a type treatment, a live demo, a material) and keep everything else disciplined. Several competing effects such as a gradient headline, glowing CTA, blob background and tilted cards cancel each other out and read as template output.
  *Source:* [Anthropic – frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- **Stable text metrics (no font-driven layout shift)** (`stable-text-metrics`): Font loading, hover weight changes and live values must not reflow the layout. Use metric-matched fallbacks (size-adjust and ascent, descent and line-gap overrides), font-display swap or optional, reserved widths, and tabular digits, so targets don't move under the cursor.
  *Source:* [Chrome – Improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks)
- **Structure must carry information** (`structure-carries-meaning`): Eyebrow labels, 01/02/03 numbering, dividers, cards and icon tiles must encode something real (a sequence, a repeated item, a framed tool), or they are decoration posing as structure. Never nest cards. Sections are full-width bands with constrained content, and cards are reserved for repeated items, modals and tools.
  *Source:* [Impeccable – craft floor (Paul Bakaus)](https://github.com/pbakaus/impeccable)
- **Tabular figures for changing or stacked numbers** (`tabular-figures`): Numbers that update live or line up in columns use fixed-width (tabular) digits, right-aligned. Proportional digits jitter as values change and misalign in columns, which makes values harder to compare.
  *Source:* [Inter – tnum and numeric features](https://rsms.me/inter/)
- **Turn every correction into a written rule** (`corrections-become-rules`): When a reviewer corrects a design choice, generalize it to the narrowest class that would prevent a repeat, record it in DESIGN.md with a Why line and the dated original words, and promote anything machine-checkable to a lint rule. Taste then compounds across sessions and contributors instead of being re-taught.
  *Source:* [Emil Kowalski – learn-taste skill](https://github.com/emilkowalski/skills)
- **User control and freedom** (`user-control-freedom`): Users act by mistake and need a clearly marked 'emergency exit': cancel, back, undo and redo. Nielsen heuristic #3.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Visibility of system status** (`visibility-of-system-status`): Keep users informed about what is going on through appropriate feedback within a reasonable time. Nielsen heuristic #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Von Restorff (isolation) effect** (`von-restorff`): When several similar objects are present, the one that differs is most likely noticed and remembered. Make the primary action distinct, and use emphasis sparingly.
  *Source:* [Laws of UX – Von Restorff Effect](https://lawsofux.com/von-restorff-effect/)
