# Typography, Fluid Scales & Internationalization — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Font families and weights on a project dashboard (`type-font-discipline`)
**Platform:** all | **Principles:** `typographic-economy`, `consistency-standards`, `minimalist-design`, `cognitive-load` | **Live demo:** `site/src/demos/typography/type-font-discipline.tsx`

**Problem:** A project dashboard has a page title, section headers, card titles, body text, metadata, and a code snippet. How many families and weights do you need to make a clear hierarchy?

### ✕ Don't — Five families, seven weights
The page title is Instrument Serif 40px italic. Section headers are Georgia 22px bold. Card titles are system-ui 17px weight 800. Body is Geist 15px weight 300, metadata is Times 13px italic, and the code snippet uses Geist Mono 13px weight 600. Each card mixes 3 or more families, and sizes step 13/14/15/16/17/19/22/40.
- ✕ Each family has its own x-height, color and rhythm, so the page looks like several products pasted together.
- ✕ Too many weights and sizes stop signalling rank. When 8 sizes compete, none of them reads as primary.
- ✕ Each extra family or weight is another font download and another chance of a layout shift on load.

### ✓ Do — Geist + Geist Mono, 3 weights, 6 tokens
Everything is Geist except the code snippet, which is Geist Mono 13px/400. Tokens: h1 32/38 weight 600 at −0.02em, h2 20/28 weight 600, card title 16/24 weight 600, body 14/20 weight 400, meta 12/16 weight 400 in muted ink (#6b6b6b), code 13/20 mono. Only weights 400 and 600 are used, and 700 is reserved for KPI numbers.
- ✓ One superfamily shares x-height and metrics, so inline mono sits on the same baseline.
- ✓ With 6 sizes that are at least 1.2× apart, the hierarchy is easy to see at a glance.
- ✓ 3 font files instead of about 10 means faster first render and no font-induced CLS.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Single sans superfamily + its mono** | Product UI, dashboards, dev tools | Most coherent and cheapest. Less expressive on brand surfaces. |
| **Sans for UI + display serif for headlines** | Marketing pages, onboarding, empty-state heroes | Adds character. The serif must stay ≥ 32px and only in headlines. |
| **System stack + system mono** | Internal tools, performance-critical apps | Zero bytes and native feel. The face and its metrics differ per OS, so truncation points vary. |

**Sources:** [web.dev – Best practices for fonts](https://web.dev/articles/font-best-practices) · [Butterick – Summary of key rules](https://practicaltypography.com/summary-of-key-rules.html) · [Carbon – Type sets](https://carbondesignsystem.com/elements/typography/type-sets/)

---

## Live-updating numbers in a table (`type-tabular-numerals`)
**Platform:** all | **Principles:** `tabular-figures`, `stable-text-metrics`, `selective-attention`, `gestalt-continuity` | **Live demo:** `site/src/demos/typography/type-tabular-numerals.tsx`

**Problem:** A deployments table shows Requests/s, p95 latency (ms), and Cost ($) for 6 services, with values updating every 500ms. How do you keep it readable while numbers change?

### ✕ Don't — Proportional digits, left-aligned
The numbers use Geist 14px with default proportional figures and are left-aligned. As values tick (e.g. 1,111 → 1,198 → 988), each number's width changes, so the digits shift left and right and the columns' right edges never line up. Decimal places vary per row ($12.5, $8.25, $104).
- ✕ A '1' is narrower than an '8' in proportional figures, so a ticking value shifts horizontally every update. The motion grabs attention from everything else on the screen.
- ✕ Left-aligned numbers with mixed decimals can't be compared by magnitude at a glance.
- ✕ The jitter also moves anything inline after it, so text and icons appear to vibrate.

### ✓ Do — Tabular figures, right-aligned, fixed decimals
Numeric cells use font-variant-numeric: tabular-nums and are right-aligned, and the column headers are right-aligned too. Costs always show 2 decimals ($12.50, $8.25, $104.00). Values update in place without moving horizontally, and a changed value flashes a soft background for 600ms.
- ✓ Fixed-width digits keep every column aligned, so magnitude is visible as length.
- ✓ Updates are visible only as digit changes, not as motion, which keeps the screen calm.
- ✓ Fixed decimals make the decimal points line up vertically.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **tabular-nums in the sans** | Default for tables, KPIs, timers, counters | Keeps the UI face. Requires a font with tnum (Inter, Geist, SF, Segoe). |
| **Monospace numbers** | Logs, terminals, diffs, fixed-width data | Always aligned. Wider and more 'technical'-looking. |
| **Reserved min-width in ch + right-align** | Fonts without tnum or badge counters | Stops neighbors from reflowing, but the digits themselves still wobble slightly. |

**Sources:** [Inter – OpenType features](https://rsms.me/inter/) · [MDN – font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric)

---

## Uppercase section labels in a sidebar (`type-caps-tracking`)
**Platform:** all | **Principles:** `size-inverse-spacing`, `gestalt-similarity`, `visible-navigation`, `universal-usability` | **Live demo:** `site/src/demos/typography/type-caps-tracking.tsx`

**Problem:** A sidebar groups items under small headings (Projects, Shared with me, Archive). How do you style these eyebrow labels so they're distinct but not loud?

### ✕ Don't — Untracked, typed-in caps at body size
Labels are typed as 'SHARED WITH ME' in the source and set at system-ui 14px weight 700, letter-spacing 0, in full black, the same size as the items below. One label is 'RECENTLY ARCHIVED BY YOUR TEAM MEMBERS' and wraps onto two lines.
- ✕ Capital letters are spaced to sit next to lowercase, so in a row of caps they crowd together and read as a dense block.
- ✕ Same size and darker ink makes the labels compete with the items they introduce.
- ✕ Typed caps are read letter by letter by some screen readers, can't be restyled, and break translations.

### ✓ Do — 11px caps, +0.08em, muted, via text-transform
The source text is 'Shared with me', rendered with text-transform: uppercase at 11px, weight 600, letter-spacing 0.08em, and muted ink (#737373) with 'case' feature on. Labels are 1–3 words and have 16px of space above and 4px below. Items below are 14px/400 in full ink.
- ✓ +5–12% tracking restores the space between capitals, so the label is legible at 11px.
- ✓ Small size and muted color make the label rank below the items, so it organizes without shouting.
- ✓ CSS-only caps keep the source string sentence case for screen readers, copy and translation.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Small tracked caps eyebrow** | Sidebar or inspector groups, ≤ 3 words | Compact and conventional. Scripts without case (CJK, Arabic) lose the cue, so pair it with weight and color. |
| **Sentence-case 13px semibold muted** | Localized apps, longer labels | Reads naturally in every language. Slightly less distinct from the items. |
| **Divider + label** | Long lists where groups need a strong break | Clearest separation. Adds lines, and borders add visual weight. |

**Sources:** [Butterick – Letterspacing](https://practicaltypography.com/letterspacing.html) · [Butterick – All caps](https://practicaltypography.com/all-caps.html) · [Material 3 – Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)

---

## Line-height for headings vs body (`type-leading-by-size`)
**Platform:** all | **Principles:** `size-inverse-spacing`, `gestalt-proximity`, `readable-measure`, `aesthetic-usability` | **Live demo:** `site/src/demos/typography/type-leading-by-size.tsx`

**Problem:** A doc page has a 36px two-line title, a 20px subtitle, and 15px body paragraphs. One global line-height is set on body. What goes wrong, and what should each size use?

### ✕ Don't — line-height: 1.6 everywhere (or 1.1 everywhere)
With body { line-height: 1.6 } the 36px title 'Quarterly planning for the platform migration' wraps to two lines with 58px leading and looks like two separate headings. In the opposite variant, line-height 1.1 on everything makes the 15px paragraphs cramped, with only 16.5px between lines.
- ✕ Large type with body leading leaves a big gap between its own lines, so the heading falls apart.
- ✕ Tight leading on small text makes lines fuse and makes it easy to lose your place returning to the next line.
- ✕ Leading isn't proportional. Larger type needs proportionally less.

### ✓ Do — Leading tightens as size grows
The title is 36px with line-height 1.15 (≈ 41px) and −0.02em tracking, plus text-wrap: balance. The subtitle is 20px at 1.35. Body is 15px at 1.6 (24px) with max-inline-size: 65ch, and meta is 12px at 1.4. Line-heights snap to a 4px grid.
- ✓ The two-line title reads as one unit, and balance evens out the line lengths.
- ✓ Body has the 1.5+ leading that WCAG 1.4.12 expects, and the eye returns to the next line easily.
- ✓ One rule (leading inversely proportional to size) generalizes to every token.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Per-token line-height (Carbon / Material style)** | Design systems with named tokens | Predictable and grid-aligned. Must be maintained per token. |
| **x-height-relative calc(1ex / 0.32)** | Fluid or multi-font systems | Adapts to each font. Less intuitive and harder to snap to a grid. |
| **Two globals: 1.5 for text, 1.15 for headings** | Small apps, prototypes | Simple. Mid sizes (20–24px) end up slightly off. |

**Sources:** [Smashing – CSS techniques for legibility](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/) · [Carbon – Type sets](https://carbondesignsystem.com/elements/typography/type-sets/) · [Butterick – Summary of key rules](https://practicaltypography.com/summary-of-key-rules.html)

---

## Justified vs ragged-right text in a narrow column (`type-justified-rivers`)
**Platform:** mobile-web | **Principles:** `ragged-right-default`, `universal-usability`, `cognitive-load`, `readable-measure` | **Live demo:** `site/src/demos/typography/type-justified-rivers.tsx`

**Problem:** A comment thread or release-notes panel is about 320px wide on mobile. Someone asks for 'clean edges'. Should the text be justified?

### ✕ Don't — text-align: justify, no hyphenation, 320px column
15px Georgia paragraphs are justified in a 320px column (about 38 characters per line) with hyphenation off. Lines containing long words like 'internationalization' or a pasted URL have huge gaps between words, which line up vertically into white rivers.
- ✕ Browsers break lines greedily and don't hyphenate by default, so all the leftover space goes into word gaps.
- ✕ Uneven spacing breaks reading rhythm, and dyslexia style guides advise against justified text.
- ✕ Narrow mobile columns make it far worse because there are fewer gaps to absorb the slack.

### ✓ Do — Ragged-right with text-wrap: pretty
The same paragraphs use text-align: start and text-wrap: pretty, plus overflow-wrap: anywhere for URLs. Word spacing is even, the right edge has a gentle rag, and there are no one-word last lines.
- ✓ Even word spacing preserves reading rhythm.
- ✓ pretty avoids orphans and smooths the rag without the cost of justification.
- ✓ start alignment flips automatically for RTL locales.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Ragged-right + text-wrap: pretty** | Default for all UI and body text | Best readability. The edge isn't 'clean'. |
| **Justify + hyphens: auto + lang + ≥ 60ch** | Long-form editorial on wide screens only | Print-like look. Hyphenation quality varies by browser and language. |
| **Ragged-right + balance on headings only** | Cards, toasts, short blurbs | Neat short blocks. balance is limited to a few lines and shrinks visible width. |

**Sources:** [Butterick – Justified text](https://practicaltypography.com/justified-text.html) · [WebKit – Better typography with text-wrap: pretty](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/) · [British Dyslexia Association – Style guide](https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide)

---

## Webfont loading and layout shift (`type-font-loading-shift`)
**Platform:** all | **Principles:** `stable-text-metrics`, `perceived-performance`, `visibility-of-system-status`, `fitts-law` | **Live demo:** `site/src/demos/typography/type-font-loading-shift.tsx`

**Problem:** An app shell uses Geist. On a slow 3G first visit, what does the user see while the font loads, and does the UI jump when it arrives? (Simulate it with a 'Load font' button and a throttle slider.)

### ✕ Don't — FOIT, then a reflow that moves the button
With font-display: block, the page renders for 2.5s with invisible text, showing only boxes and icons. Then Geist arrives and everything reflows: the fallback (Times) was 12% narrower, so the toolbar wraps to 2 lines and the 'Approve' button moves 40px down just as the user clicks where it was.
- ✕ Invisible text for seconds looks broken and delays the first point at which anything is readable.
- ✕ A fallback with different metrics changes wraps and truncation, so targets move under the cursor and cause misclicks.
- ✕ Font swaps are a top contributor to CLS, which is a Core Web Vital.

### ✓ Do — Metric-matched fallback + swap (or optional)
Text renders immediately in an Arial-based fallback @font-face with size-adjust and ascent, descent and line-gap overrides tuned to Geist. When Geist loads, only the letter shapes change subtly. Line breaks, the toolbar and the 'Approve' button stay put, and CLS from the font is about 0.
- ✓ Content is readable from the first paint.
- ✓ Matched advance widths and vertical metrics keep line breaks and positions stable.
- ✓ With optional, repeat visits use the cached font and slow first visits simply keep the fallback.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **swap + size-adjusted fallback** | Brand font must eventually show | Immediate text, a small glyph change. The overrides must be computed (next/font, Fontaine, Capsize). |
| **optional + preload** | App UI where stability beats brand on first visit | Zero shift. First-time slow users may never see the webfont. |
| **System font stack** | Internal tools, perf-critical | No loading at all. Inconsistent across OSes. |

**Sources:** [Chrome – Improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks) · [web.dev – Best practices for fonts](https://web.dev/articles/font-best-practices) · [web.dev – Optimize CLS](https://web.dev/articles/optimize-cls)

---

## Truncating filenames and IDs in a narrow column (`type-smart-truncation`)
**Platform:** desktop | **Principles:** `recoverable-truncation`, `recognition-over-recall`, `information-scent`, `error-prevention` | **Live demo:** `site/src/demos/typography/type-smart-truncation.tsx`

**Problem:** A 200px-wide 'File' column lists uploads such as 'Q3-board-deck-final-v7.pdf', 'Q3-board-deck-final-v8.pdf', and 'Q3-board-deck-draft.key', plus an ID column (inv_8f3a91d2c21b). How do you truncate without destroying meaning?

### ✕ Don't — End ellipsis, no reveal
Every filename renders as 'Q3-board-deck-fi…' with text-overflow: ellipsis at the end, and IDs show 'inv_8f3a…'. There is no tooltip or title, and the cell can't be expanded, so the five rows look identical and the file extension is hidden.
- ✕ Items that share a prefix become impossible to tell apart, so users open the wrong file.
- ✕ The extension (.pdf vs .key) is hidden even though it's the most decision-relevant part.
- ✕ There's no way to read the full value, which fails WCAG 1.4.12 when truncation hides content with no reveal.

### ✓ Do — Middle ellipsis + tooltip + copy
Filenames keep the start and the version or extension: 'Q3-board-dec…final-v7.pdf'. IDs keep both ends: 'inv_8f3a…c21b' in Geist Mono. On hover or keyboard focus a tooltip shows the full string, and the ID has a copy button. The tooltip appears only when the text is actually truncated.
- ✓ Both ends carry the distinguishing information, so each row stays unique.
- ✓ The full value is always reachable by pointer, keyboard and copy.
- ✓ Mono IDs keep a constant width, so the truncation point is predictable.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Middle ellipsis (head…tail)** | Filenames, paths, IDs, hashes, emails | Preserves meaning. Needs JS or a two-span flex split. |
| **Two-line clamp + 'Show more'** | Titles, descriptions, comments | More text visible. Rows vary in height. |
| **Resizable or auto-fit column** | Power-user data grids | User-controlled. Columns compete for width. |

**Sources:** [W3C – Understanding SC 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) · [MDN – text-overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow)

---

## Button and tab labels in German (`type-i18n-expansion`)
**Platform:** all | **Principles:** `design-for-expansion`, `graceful-degradation`, `universal-usability`, `consistency-standards` | **Live demo:** `site/src/demos/typography/type-i18n-expansion.tsx`

**Problem:** A toolbar has fixed 88px buttons 'Save', 'Share', 'Download', 'Settings' and tabs 'Files / Activity / Members'. Switch the locale to German. What breaks?

### ✕ Don't — Fixed-width buttons, nowrap, overflow hidden
Buttons are width: 88px with white-space: nowrap and overflow: hidden. In German, 'Speichern' fits, but 'Herunterladen' renders as 'Herunterla' and 'Einstellungen' as 'Einstellun'. The tab 'Mitglieder' overlaps the 'Aktivität' tab, and a 13px uppercase style turns 'Straße' into 'STRASSE', which is wider still.
- ✕ Short English strings expand the most (IBM: strings of ≤ 10 characters grow 200–300%), so fixed widths sized for English clip.
- ✕ Clipped words change meaning or become unreadable, and nothing reveals the full text.
- ✕ German compounds can't wrap without hyphenation, so a layout that relies on wrapping still fails.

### ✓ Do — Content-sized controls that wrap
Buttons use padding 0 12px, min-inline-size 44px and auto width, and the toolbar is a flex-wrap row. When labels don't fit, secondary actions collapse into a 'Mehr' (More) overflow menu. Tabs scroll horizontally with fade edges. A pseudo-locale toggle ([Šéţţîñĝš ~~~~]) lets you test with +40% length.
- ✓ Controls grow with their labels, so every language stays fully legible.
- ✓ Graceful overflow (wrap, then More) keeps the primary actions visible.
- ✓ Pseudo-localization catches the clipping before translators do.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Intrinsic sizing + flex-wrap** | Toolbars, button groups, forms | Robust. Layout height may vary by locale. |
| **Priority overflow menu** | Dense toolbars with many actions | Keeps one row. Hidden actions are less discoverable. |
| **Icon + label with label hidden at narrow widths** | Mobile toolbars | Compact. Relies on recognizable icons and accessible names. |

**Sources:** [W3C i18n – Text size in translation](https://www.w3.org/International/articles/article-text-size) · [MDN – CSS logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values)

---

## Invite codes and API keys people must retype (`type-ambiguous-glyphs`)
**Platform:** all | **Principles:** `glyph-disambiguation`, `error-prevention`, `chunking`, `recognition-over-recall` | **Live demo:** `site/src/demos/typography/type-ambiguous-glyphs.tsx`

**Problem:** A team invite screen shows a code 'Il1O0-rnm5S' that teammates read aloud or type on another device. How do you make the code unambiguous?

### ✕ Don't — Geometric sans, ambiguous character set
The code is shown in a geometric sans (system-ui fallback, e.g. Helvetica-like) at 14px: 'XlI0O-1rnS5'. Capital I, lowercase l and digit 1 look identical, O and 0 differ only slightly, and 'rn' looks like 'm'. There's no copy button.
- ✕ Glyphs that look the same cause transcription errors and failed joins, which leads to support tickets.
- ✕ Reading the code aloud over a call ('is that an eye or an el?') adds friction for every invite.
- ✕ Relying on memory between screens increases errors.

### ✓ Do — Mono, slashed zero, safe alphabet, copy
The code uses Geist Mono 20px weight 500 with +0.05em tracking, grouped as 'K7Q2-HX9P-4MTR'. The alphabet excludes 0/O/1/I/l, the display uses slashed zero, and there's a 'Copy' button with 'Copied ✓' feedback. A share link is provided too, so most people never type the code.
- ✓ Mono with disambiguated glyphs makes every character distinct at a glance.
- ✓ Groups of 4 chunk the code for working memory and reading aloud.
- ✓ Copy and link options avoid retyping altogether.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Mono with slashed or dotted zero** | IDs, keys, hashes, codes | Unambiguous. Wider and more technical-looking. |
| **Sans with disambiguation features (Inter ss02, zero, cv05, cv08)** | Codes inline in prose | Matches the UI face. Depends on font support for those features. |
| **Ambiguity-free alphabet (Crockford base32)** | You control code generation | Fixes the problem at the source. Codes get slightly longer. |

**Sources:** [Inter – OpenType features](https://rsms.me/inter/) · [Crockford – Base32 encoding](https://www.crockford.com/base32.html) · [Vercel – Geist font](https://vercel.com/font)

---

## Honoring the user's default font size (`type-rem-user-size`)
**Platform:** all | **Principles:** `respect-user-text-size`, `user-control-freedom`, `universal-usability`, `flexibility-efficiency` | **Live demo:** `site/src/demos/typography/type-rem-user-size.tsx`

**Problem:** A low-vision user sets their browser default font size to 24px (150%). Simulate it with a 'Default font size' slider from 16 to 32px. Does the app's text scale, and does the layout cope?

### ✕ Don't — px text, px breakpoints, fixed heights
Text is font-size: 14px, list rows are height: 40px, and the sidebar breakpoint is @media (min-width: 900px). Moving the slider to 24px changes nothing, so the text stays 14px. Zooming instead makes the 40px rows clip their descenders, and the 220px sidebar squeezes the content into 20 characters per line.
- ✕ px font sizes ignore the browser's default text size, which is a key low-vision setting.
- ✕ Fixed heights clip enlarged text, causing loss of content under WCAG 1.4.4 and 1.4.12.
- ✕ px breakpoints don't adapt when text grows, so the layout stays 'desktop' with no room.

### ✓ Do — rem tokens, rem breakpoints, min-height
Text uses 0.875rem/1.25rem tokens, rows use min-height: 2.5rem with padding, and the breakpoint is @media (min-width: 56rem). At 24px the text becomes 21px, rows grow, and the layout switches to the single-column mobile arrangement, so lines stay about 60 characters. Borders stay 1px.
- ✓ rem follows the user's setting, so their preference just works.
- ✓ min-height lets rows grow, so nothing clips.
- ✓ rem breakpoints collapse the layout when text gets bigger, preserving the measure.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **rem everything typographic + rem media queries** | Default for all web apps | Respects users. Horizontal padding in rem can eat width, so use px there. |
| **Fluid clamp() with rem terms (max ≤ 2.5× min)** | Marketing/display type | Smooth scaling. Must be checked against 200% zoom. |
| **In-app text-size setting (S / M / L / XL)** | Reading-heavy apps, older audiences | Discoverable and per-account. Duplicates the OS and browser setting. |

**Sources:** [Josh Comeau – The surprising truth about pixels and accessibility](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/) · [Smashing – Addressing accessibility concerns with fluid type](https://smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type) · [W3C – Understanding 1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)

---
