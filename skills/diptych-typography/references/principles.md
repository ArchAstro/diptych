# Typography, Fluid Scales & Internationalization — Underlying Principles (30)

- **Aesthetic and minimalist design** (`minimalist-design`): Every extra unit of information competes with the relevant ones and diminishes their visibility; remove irrelevant or rarely needed content. Nielsen heuristic #8.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Aesthetic-usability effect** (`aesthetic-usability`): Users perceive attractive designs as more usable and tolerate minor issues more. Polish can also mask real usability problems in testing.
  *Source:* [Laws of UX – Aesthetic-Usability Effect](https://lawsofux.com/aesthetic-usability-effect/)
- **Chunking** (`chunking`): Breaking information into small meaningful groups makes it easier to scan, understand and remember (e.g. grouped card numbers, sectioned forms).
  *Source:* [Laws of UX – Chunking](https://lawsofux.com/chunking/)
- **Cognitive load** (`cognitive-load`): Mental effort needed to use an interface: intrinsic (task), extraneous (presentation) and germane (learning). Eliminate extraneous load; sequence intrinsic load.
  *Source:* [NN/g – Minimize Cognitive Load to Maximize Usability](https://www.nngroup.com/articles/minimize-cognitive-load/)
- **Consistency and standards** (`consistency-standards`): Users should not have to wonder whether different words, situations or actions mean the same thing; follow platform and industry conventions. Nielsen #4, Shneiderman #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Design for text expansion** (`design-for-expansion`): Strings grow 30–40% on average when translated, and short labels can grow 200–300% (IBM). Containers size to their content, wrap before they clip, and are tested with pseudo-localization and German or Finnish copy.
  *Source:* [W3C i18n – Text size in translation](https://www.w3.org/International/articles/article-text-size)
- **Error prevention** (`error-prevention`): Better than good error messages is a design that prevents problems: constraints, good defaults, confirmation for irreversible acts. Nielsen #5, Shneiderman #5.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Fitts's law** (`fitts-law`): Time to acquire a target grows with distance and shrinks with size (MT = a + b·log2(D/W + 1)). Make frequent targets big and close; keep destructive ones away from frequent ones.
  *Source:* [Laws of UX – Fitts's Law](https://lawsofux.com/fittss-law/)
- **Flexibility and efficiency of use** (`flexibility-efficiency`): Accelerators hidden from novices (shortcuts, bulk actions, saved views) speed up experts so the design serves both. Nielsen heuristic #7.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Gestalt: continuity** (`gestalt-continuity`): The eye follows lines, curves and alignments, perceiving aligned elements as a continuous sequence. Strong alignment guides scanning.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Gestalt: proximity** (`gestalt-proximity`): Objects near each other are perceived as a group. Spacing is a statement about relationship: labels must sit closer to their field than to neighbors.
  *Source:* [Laws of UX – Law of Proximity](https://lawsofux.com/law-of-proximity/)
- **Gestalt: similarity** (`gestalt-similarity`): Elements that look alike (color, shape, size) are perceived as related even when apart. Keep interactive and static styles distinct.
  *Source:* [Laws of UX – Law of Similarity](https://lawsofux.com/law-of-similarity/)
- **Glyph disambiguation for machine strings** (`glyph-disambiguation`): IDs, codes, keys and hashes that people read aloud or retype need glyphs that can't be confused: mono or a sans with slashed zero and a tailed l / serifed I. Ideally the character set also excludes ambiguous characters, and a copy action is provided.
  *Source:* [Inter – disambiguation features (ss02, zero, cv05, cv08)](https://rsms.me/inter/)
- **Graceful degradation** (`graceful-degradation`): Technology should work even when it fails: offline modes, read-only fallbacks and visible connection status instead of hard failure.
  *Source:* [Calm Technology – Principles](https://calmtech.com/)
- **Information scent** (`information-scent`): The user's imperfect estimate, from labels and context cues, of the value a link or path will deliver. Specific, user-language labels give strong scent; 'Learn more' gives none.
  *Source:* [NN/g – Information Scent](https://www.nngroup.com/articles/information-scent/)
- **Perceived performance** (`perceived-performance`): How fast a system feels matters as much as how fast it is: optimistic updates, skeletons, progress indicators and instant acknowledgement shrink perceived wait.
  *Source:* [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Ragged-right by default** (`ragged-right-default`): On the web, set text start-aligned with a ragged right edge. Browsers break lines greedily and hyphenation is off by default, so justified text forms rivers and uneven gaps, especially in narrow columns and for dyslexic readers.
  *Source:* [Butterick – Justified text](https://practicaltypography.com/justified-text.html)
- **Readable measure (don't fill the screen)** (`readable-measure`): Cap running text at about 60–75 characters (60ch Every Layout axiom) and center it with gutters. Width is not something to fill. Exception: data grids and canvases, whose value is the width itself.
  *Source:* [Every Layout – Axioms](https://every-layout.dev/rudiments/axioms/)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Recoverable, meaning-preserving truncation** (`recoverable-truncation`): Truncate only where the visible part still tells items apart (middle ellipsis for IDs, paths and filenames, never for numbers), and always offer the full text on hover, focus or expand. WCAG 1.4.12 accepts an ellipsis only if the full content can be reached.
  *Source:* [W3C – Understanding SC 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- **Respect the user's text size** (`respect-user-text-size`): Text and breakpoints use rem so the browser's default font size, zoom and OS text scaling work. Layouts must survive 200% text and WCAG 1.4.12 spacing overrides without clipping. Fixed px text, vw-only sizes, 62.5% root hacks and maximum-scale=1 take control away from the user.
  *Source:* [Josh Comeau – The surprising truth about pixels and accessibility](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)
- **Seek universal usability** (`universal-usability`): Design for plasticity across novices and experts, ages, abilities, languages and devices. Shneiderman golden rule #2.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Selective attention** (`selective-attention`): People attend only to the subset of stimuli relevant to their goals, causing banner blindness and change blindness. Don't make important things look like ads or put them outside the focus.
  *Source:* [Laws of UX – Selective Attention](https://lawsofux.com/selective-attention/)
- **Size-inverse leading and tracking** (`size-inverse-spacing`): As type gets larger, line-height and letter-spacing should shrink: about 1.5 leading and +0.01em tracking at 12px, 1.1 leading and −0.02em at 40px+. ALL CAPS gets +0.05–0.12em. One value for every size makes headings fall apart and small text cramped.
  *Source:* [Butterick – Letterspacing](https://practicaltypography.com/letterspacing.html)
- **Stable text metrics (no font-driven layout shift)** (`stable-text-metrics`): Font loading, hover weight changes and live values must not reflow the layout. Use metric-matched fallbacks (size-adjust and ascent, descent and line-gap overrides), font-display swap or optional, reserved widths, and tabular digits, so targets don't move under the cursor.
  *Source:* [Chrome – Improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks)
- **Tabular figures for changing or stacked numbers** (`tabular-figures`): Numbers that update live or line up in columns use fixed-width (tabular) digits, right-aligned. Proportional digits jitter as values change and misalign in columns, which makes values harder to compare.
  *Source:* [Inter – tnum and numeric features](https://rsms.me/inter/)
- **Typographic economy** (`typographic-economy`): Use at most 2 families (sans + mono, or sans + display serif) and about 3 weights, exposed as 5–7 named type tokens. Each extra family, weight or size adds download cost and visual noise without adding hierarchy.
  *Source:* [web.dev – Best practices for fonts](https://web.dev/articles/font-best-practices)
- **User control and freedom** (`user-control-freedom`): Users act by mistake and need a clearly marked 'emergency exit': cancel, back, undo and redo. Nielsen heuristic #3.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Visibility of system status** (`visibility-of-system-status`): Keep users informed about what is going on through appropriate feedback within a reasonable time. Nielsen heuristic #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Visible navigation** (`visible-navigation`): Keep navigation persistent and visible so users don't have to build mental maps; use breadcrumbs and stable menus.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
