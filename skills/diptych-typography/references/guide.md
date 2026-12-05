# 12 — Typography & Fonts for Complex Multi-User Web Apps

This chapter goes deeper than [07-visual-design §1](./07-visual-design.md). It doesn't repeat the basics: body size 16–20px, measure 45–75, the modular-scale ratio list, Utopia basics, and the three hierarchy levers are all covered there. The scope is desktop and mobile web, dense product UI (tables, inspectors, chat, comments, IDs), and teams of people reading the same screen in many languages. Sources are linked inline, and the full list is at the end.

---

## 0. TL;DR — 16 rules

1. **Choose UI faces for function first.** Look for a large x-height (≥ ~0.5 em), open apertures, and distinct `Il1` / `0O` / `rn`–`m` glyphs. It should also have tabular figures and at least 4 weights. Inter, Geist, IBM Plex Sans, SF, and Segoe UI all qualify ([Inter](https://rsms.me/inter/), [Carbon](https://carbondesignsystem.com/elements/typography/type-sets/)).
2. **Use at most 2 families, 1 sans + 1 mono, or 1 sans + 1 display serif for marketing.** Each extra family costs a download and adds visual noise ([web.dev](https://web.dev/articles/font-best-practices), [Butterick](https://practicaltypography.com/summary-of-key-rules.html)).
3. **Load at most 3 weights in product UI: 400, 500 or 600, and 700.** Never use 300 or lighter for text under about 24px ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)).
4. **A dense app needs about 5–7 named type tokens, not 15.** Ship named roles (`label-sm`, `body`, `title`, …) rather than raw sizes. Carbon, Material 3, and Apple all ship a fixed role set.
5. **Line-height shrinks as size grows:** 1.5 for 12–14px meta, 1.4–1.5 for body, 1.25–1.3 for 20–24px titles, and 1.1–1.2 for 32px+ display. Carbon's 14/20 and 54/64 and Material's 16/24 and 57/64 follow this curve.
6. **Tracking is inverse to size:** about +0.01 to +0.03em at 11–13px, 0 at 16px, and −0.01 to −0.025em at 32px+. Add **+0.05 to +0.12em on ALL CAPS** ([Butterick](https://practicaltypography.com/letterspacing.html)). Inter's formula: `tracking = −0.0223 + 0.185·e^(−0.1745·size)` em.
7. **Use `font-variant-numeric: tabular-nums` wherever numbers update or stack:** tables, timers, counters, prices, progress, and diffs. Right-align numeric columns.
8. **Left-align (ragged-right) all UI and body text.** Don't justify on the web unless `hyphens: auto` is on and the `lang` is set, and even then avoid it at measures under about 60ch.
9. **Size in `rem`, never fixed `px` for text, and never `html{font-size:62.5%}`.** Use `rem` media queries too. Respect the user's default size ([Comeau](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)).
10. **Use 16px minimum for `<input>`, `<select>`, and `<textarea>` on mobile.** Smaller sizes trigger iOS Safari's focus zoom. Never "fix" this with `maximum-scale=1`.
11. **Fluid type:** use `clamp()` with a `rem` term, and keep max ≤ 2.5× min so 200% zoom still works ([Barvian, Smashing](https://smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type)).
12. **Webfonts need a metric-matched fallback** (`size-adjust`, `ascent-override`, `descent-override`, and `line-gap-override`) plus `font-display: swap` or `optional`. Preload at most 1–2 critical files ([Chrome](https://developer.chrome.com/blog/font-fallbacks)).
13. **Truncation needs a way to read the full text.** Use a tooltip, expand, or title on focus. For IDs, paths, and filenames, use a middle ellipsis (`inv_8f3a…c21b`). WCAG 1.4.12 fails clipped text that has no reveal ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)).
14. **Design for +30–300% text expansion.** Short strings expand the most (IBM: strings of ≤10 chars grow 200–300%). Buttons hug their content, and nothing has a fixed width ([W3C i18n](https://www.w3.org/International/articles/article-text-size)).
15. **Machine strings** (IDs, codes, tokens, hashes) go in mono with a slashed or dotted zero, or in a face with disambiguation features (Inter `ss02`, `zero`). Never put them in a geometric sans where `I`, `l`, and `1` collide.
16. **Text must survive WCAG 1.4.12 overrides:** line-height 1.5×, paragraph spacing 2×, letter-spacing 0.12em, and word-spacing 0.16em, with no clipping. That means `min-height`, not `height`.

---

## 1. Choosing a UI typeface

### 1.1 Legibility anatomy checklist
| Trait | What to look for | Why it matters in apps |
|---|---|---|
| x-height | ≥ 0.5 of the em. Inter is about 0.55, Verdana about 0.545, Helvetica about 0.52, Futura about 0.47, Garamond about 0.40 | Larger lowercase means more legible at 12–14px. Faces with the same nominal size can look 15% different ([Smashing](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/)) |
| Apertures | Open `c e a s` (Inter, Plex, Source Sans) vs closed (Helvetica, Arial) | Open counters stay distinct at small sizes, in blur, and in low contrast |
| Ambiguous glyphs | `Il1|`, `0O`, `rn` vs `m`, `cl` vs `d`, `5S`, `2Z`, `8B` | IDs, passwords, invite codes, and license keys are read and retyped |
| Stroke weight | Regular strokes about 8–10% of the cap height. Avoid "Light" defaults | Thin strokes vanish on low-DPI Windows screens and in dark mode with grey ink ([Beier & Oderkerk via HHS](https://odphp.health.gov/healthliteracyonline/design-easy-scanning/use-readable-font-thats-least-16-pixels)) |
| Spacing | Slightly generous default sidebearings | Tight display cuts get cramped at 12px |
| Figures | Tabular + proportional, lining + oldstyle, slashed zero | Tables, timers, and financial data |
| Weights | At least 400 / 500 / 600 / 700, ideally variable | Hierarchy without extra families |
| Optical sizes | `opsz` axis or Text/Display cuts (SF Pro Text/Display, Inter opsz 14–32) | Text cuts have a larger x-height and looser spacing. Display cuts are tighter with finer detail ([Inter](https://rsms.me/inter/), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)) |
| Coverage | Latin Ext + Cyrillic + Greek at minimum, plus a CJK/Arabic/Hebrew/Devanagari fallback plan | Multi-user means multi-locale names, even in an English-only UI |

**The "Il1 test":** type `Il1 O0 rnm 5S 8B` at 13px in the candidate face. If you can't tell the glyphs apart at arm's length, the face is wrong for IDs, or it needs an alternate enabled (e.g. Inter `cv05` tail-l, `cv08` serifed I, `zero`, or `ss02` disambiguation set).

### 1.2 Grotesk vs geometric vs humanist for UI
| Class | Examples | UI verdict |
|---|---|---|
| Neo-grotesk | Helvetica, Arial, Roboto, SF Pro | Neutral, but closed apertures and `Il` collide. Fine with tuned tracking |
| Humanist / "UI-grotesk" | Inter, Segoe UI, Source Sans, Plex Sans, Geist, Fira Sans | **Best for dense UI:** open apertures, tall x-height, and many features |
| Geometric | Futura, Avenir, Poppins, Montserrat | Brandy, but `a`, `o`, and `0` are round lookalikes with a small x-height. Use for display only |
| Serif text | Georgia, Source Serif, Charter | Long-form reading such as docs and comments. Avoid for chrome or data |
| Display serif | Instrument Serif, Playfair | Marketing headlines ≥ 32px only. Thin hairlines break at small sizes |
| Mono | Geist Mono, JetBrains Mono, Plex Mono, SF Mono, Menlo | Code, IDs, hashes, fixed-width columns. **Not** body text ([Butterick](https://practicaltypography.com/summary-of-key-rules.html)) |

### 1.3 System stack vs webfont
| | System stack (`system-ui`, `-apple-system`, `Segoe UI`, `Roboto`) | Webfont (Inter, Geist, Plex) |
|---|---|---|
| Perf | 0 bytes and no CLS | 20–100KB+ per weight/style. Needs a loading strategy |
| Consistency | Differs per OS: SF, Segoe, Roboto, Cantarell. Metrics differ, so truncation differs | Pixel-identical across platforms, which helps screenshots, docs, and support |
| Native feel | Matches the OS and supports Dynamic Type on iOS via `font: -apple-system-body` | Brand identity |
| Features | Varies. SF has tnum, Segoe has tnum | Known feature set (tnum, zero, ss/cv) |
| Verdict | Good for internal tools and app chrome. The `system-ui` caveat: on some Windows CJK locales it maps to a poor font | Good when brand, data density, or cross-platform truncation parity matters |

Recommended stacks:
```css
--font-sans: "Geist", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
--font-mono: "Geist Mono", ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
--font-serif: "Instrument Serif", Georgia, "Times New Roman", serif;
/* CJK: append, don't prepend — Latin glyphs of CJK fonts are poor */
--font-sans-ja: var(--font-sans), "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", Meiryo, sans-serif;
```

---

## 2. Pairing

1. **Use one superfamily if you can** (Plex Sans + Plex Mono, Geist + Geist Mono, Source Sans + Serif + Code). Matched x-heights and vertical metrics mean inline code doesn't jump the baseline ([Carbon](https://carbondesignsystem.com/elements/typography/type-sets/) uses Plex Mono only for `code-01` and `code-02`).
2. **Pair with contrast, not conflict** (Lupton, *Thinking with Type*; Bringhurst §6.5). A pairing works when the two faces differ clearly in class (serif vs sans) **and** share proportions (x-height, width). Two similar sans faces, like Inter + Roboto, look like a mistake.
3. **Assign one role per family:** sans for UI, mono for machine text, and serif for display or editorial. Never mix families inside one role.
4. **Cap it at 2 families + 1 mono.** Every extra family adds download cost and visual noise ([web.dev](https://web.dev/articles/font-best-practices)).
5. **Match x-heights** when mixing: use `font-size-adjust: from-font` or a number like `0.52` (Baseline 2024), or scale mono to about 0.9em inline ([Smashing](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/)).

| Pairing | Roles | Note |
|---|---|---|
| Geist + Geist Mono | UI + code/IDs | Same skeleton. The mono sits at the same x-height |
| Inter (opsz) + JetBrains Mono | UI + code | Inter Display for headings (as [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) does) |
| Instrument Serif + Geist | Marketing headline + UI | Serif only ≥ 32px. Clear contrast in class |
| Georgia + system-ui | Docs/comment prose + chrome | Zero bytes. Georgia has a large x-height for a serif |

---

## 3. Type scales — tokens, not sizes

### 3.1 Reference scales (verified values)
**Carbon productive (14px base)** ([Carbon type sets](https://carbondesignsystem.com/elements/typography/type-sets/))

| Token | Size / LH | Weight | Tracking |
|---|---|---|---|
| label-01 / helper / code-01 | 12 / 16 | 400 | +0.32px (≈ 0.027em) |
| body-compact-01 | 14 / 18 | 400 | +0.16px |
| body-01 | 14 / 20 | 400 | +0.16px |
| heading-01 | 14 / 20 | 600 | +0.16px |
| heading-03 | 20 / 28 | 400 | 0 |
| heading-04 | 28 / 36 | 400 | 0 |
| heading-05 | 32 / 40 | 400 | 0 |
| heading-07 | 54 / 64 | 300 | 0 |

Carbon uses 300 only at 42px and up. Its rule is that body-compact is for paragraphs of 4 lines or fewer, and body is always left-aligned.

**Material 3** (sp ≈ px at 1x; sizes and line-heights per [Compose M3](https://developer.android.com/develop/ui/compose/designsystems/material3); tracking from M3 TypeScaleTokens)

| Role | L | M | S |
|---|---|---|---|
| Display | 57/64, −0.25 | 45/52, 0 | 36/44, 0 |
| Headline | 32/40 | 28/36 | 24/32 |
| Title | 22/28, 400 | 16/24, 500, +0.15 | 14/20, 500, +0.1 |
| Body | 16/24, +0.5 | 14/20, +0.25 | 12/16, +0.4 |
| Label | 14/20, 500, +0.1 | 12/16, 500, +0.5 | 11/16, 500, +0.5 |

**Apple iOS Dynamic Type, "Large" default** (pt; [HIG](https://developer.apple.com/design/human-interface-guidelines/typography))

| Style | Size/Leading | Weight |
|---|---|---|
| Large Title | 34/41 | Regular |
| Title 1 / 2 / 3 | 28/34, 22/28, 20/25 | Regular |
| Headline | 17/22 | **Semibold** |
| Body | 17/22 | Regular |
| Callout / Subhead | 16/21, 15/20 | Regular |
| Footnote | 13/18 | Regular |
| Caption 1 / 2 | 12/16, 11/13 | Regular |

The iOS minimum is 11pt and the macOS default is 13pt. Dynamic Type runs xSmall → xxxLarge plus 5 accessibility sizes, and Body reaches about 53pt at AX5. On the web, `font: -apple-system-body` (Safari) follows the user's Dynamic Type.

### 3.2 A recommended app scale (rem, 16px root)
| Token | rem / px | LH | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `caption` | 0.75 / 12 | 16 (1.33) | 400/500 | +0.01em | timestamps, meta, table footers |
| `label` | 0.8125 / 13 | 18 (1.38) | 500 | +0.005em | form labels, tabs, badges |
| `body-sm` | 0.875 / 14 | 20 (1.43) | 400 | 0 | dense UI default, table cells |
| `body` | 1 / 16 | 24 (1.5) | 400 | 0 | comments, docs, inputs (mobile) |
| `title` | 1.125 / 18 | 26 (1.44) | 600 | −0.005em | panel/card titles |
| `h2` | 1.5 / 24 | 30 (1.25) | 600 | −0.015em | page sections |
| `h1` | 2 / 32 | 38 (1.19) | 600/700 | −0.02em | page title |
| `display` | `clamp(2.5rem, 1.8rem+3vw, 4rem)` | 1.05–1.1 | 600 | −0.025em | marketing hero only |

That gives 7 tokens. Linear, Vercel, and Stripe dashboards use 13–14px for chrome and 15–16px for reading surfaces.

### 3.3 Modular vs hand-tuned
- A **modular** scale (base × r^n) is coherent and easy to make fluid, but it produces fractions (16 × 1.25³ = 31.25) and too few steps in the 12–16 band, which is where apps live.
- **Hand-tuned** scales (Refactoring UI's 12/14/16/18/20/24/30/36/48/60/72, or Carbon's) put more steps at small sizes and use whole pixels.
- **Hybrid:** hand-tune the steps ≤ 20px and use a ratio (1.25–1.333) above that. Snap line-heights to a 4px grid, which every reference above does.

### 3.4 Fluid type rules
- `font-size: clamp(min-rem, rem + vw, max-rem)`. Always include a `rem` term. A pure `vw` value ignores zoom and fails WCAG 1.4.4.
- **Max ≤ 2.5 × min** guarantees that 200% zoom is reachable in all modern browsers ([Barvian, Smashing 2023](https://smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type); [Yevych 2022](https://smashingmagazine.com/2022/12/fluid-typography-predict-problem-users-zoom-in/)).
- Only **display and h1** should be fluid in product UI. Body and labels stay fixed in rem, since dense UI needs predictable truncation. Carbon calls these the "productive = fixed, expressive = fluid" sets.
- Utopia pairs two scales: 1.2 at 320px and 1.333 at 1500px ([Utopia](https://utopia.fyi/blog/designing-with-fluid-type-scales/)).

---

## 4. Line-height (leading)

| Size | LH multiplier | Rationale |
|---|---|---|
| 11–13px | 1.4–1.5 (16–18px) | Small text needs air. Lines must not fuse |
| 14–16px body | 1.43–1.6 | Butterick 120–145%; long-form 1.5–1.6; WCAG 1.4.12 must tolerate 1.5 |
| 18–24px titles | 1.25–1.35 | |
| 28–40px | 1.1–1.25 | |
| 48px+ display | 1.0–1.1 | Large leading makes multi-line headings fall apart |
| CJK body | 1.7–1.8 | Square ideographs with no ascenders or descenders read better with more leading ([W3C jlreq](https://www.w3.org/International/jlreq/jpan/)) |
| Thai, Arabic, Devanagari | ≥ 1.6 and never clip | Tall stacked marks. IBM/W3C say to allow taller lines ([W3C i18n](https://www.w3.org/International/articles/article-text-size)) |

- **x-height-relative leading** ([Smashing 2020](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/)): body `line-height: calc(1ex / 0.32)`, h1/h2 `1ex / 0.42`, h3 `1ex / 0.38`, h4 `1ex / 0.37`. This adapts automatically to the face's x-height.
- **Unitless always** (`line-height: 1.5`, never `24px` on a parent), so children inherit the ratio, not a fixed value.
- **Longer measure needs more leading.** At 45ch use 1.4, at 75ch use 1.6. The eye needs a bigger "return track."
- **`text-box: trim-both cap alphabetic`** (Chrome 133+, Safari 18.2+) trims half-leading so the optical padding in buttons and badges equals the CSS padding.
- **Inter dynamic metrics:** line-height ≈ 1.4 × size at 16px (22.4px) ([rsms dynmetrics](https://d.rsms.me/inter-website/v3/dynmetrics)).

---

## 5. Letter-spacing (tracking)

1. **Size-inverse curve.** Text faces are spaced for about 12–16px. At display sizes the gaps look loose, so tighten them. At 11px they look tight, so loosen them.
   - Inter formula: `tracking(em) = −0.0223 + 0.185 × e^(−0.1745 × px)`. That gives about +0.012em at 12px, −0.011em at 16px, −0.019em at 24px, and −0.022em at 40px or more ([gist / rsms](https://gist.github.com/ademilter/8e8af0e8823bc6b40698bacd5290a1d4)).
   - Apple HIG publishes per-size tracking tables for SF. The system applies them automatically, but a webfont doesn't.
2. **ALL CAPS and small caps: +5–12%** (0.05–0.12em) ([Butterick](https://practicaltypography.com/letterspacing.html)). Caps are designed to sit next to lowercase, so in a row of capitals they collide. Material's 11–12px labels use +0.5px (≈ 0.045em).
3. **Never letterspace lowercase body text for style.** Butterick: "letterspacing lowercase is almost always a bad idea". Exceptions are accessibility overrides (WCAG 1.4.12 0.12em) and dyslexia preferences.
4. **Dyslexia:** wider letter spacing helps more than special glyph shapes ([Zorzi et al. 2012, PNAS](https://www.pnas.org/doi/10.1073/pnas.1205566109), cited in [Smashing](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/)). Offer it as a user setting rather than the default.
5. **Mono and tabular figures:** don't add tracking. It breaks column alignment math only cosmetically, but it widens tables.
6. **Variable fonts:** tracking can't be part of `font-variation-settings`. Use per-token `letter-spacing` in em so it scales with size.

---

## 6. Weight

| Weight | Use | Avoid |
|---|---|---|
| 100–300 | Display ≥ 32–40px only (Carbon uses 300 at 42px+) | **Any text < 24px**, any grey text, dark mode body |
| 400 | Body, values, table cells | — |
| 500 | Labels, tabs, nav, buttons (M3 labels = 500) | Long paragraphs (it looks bold-ish on Mac) |
| 600 | Titles, headings, emphasis, active nav | More than about 20% of the visible text |
| 700 | Page title, key numbers | Combined with italic ([Butterick](https://practicaltypography.com/summary-of-key-rules.html): never bold + italic) |
| 800–900 | Marketing only | Product UI |

- **Light + grey is a common legibility failure.** Weight 300 at `#888` on white is about 3.5:1, which fails AA, and the thin strokes lower effective contrast further. APCA accounts for weight: a 300 weight needs about 4–6px more size for the same Lc ([APCA](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)).
- **Platform rendering:** macOS renders heavier (no hinting, with grayscale AA) and Windows renders thinner, so a 300 weight that "looks fine" on a Retina Mac is spindly on a 1080p Windows monitor. Test on Windows.
- **`-webkit-font-smoothing: antialiased`** thins light-on-dark text on macOS. It's OK for dark mode, but don't combine it with 300.
- **Hover/active weight changes cause layout shift.** Text that goes from 400 to 600 gets wider. Reserve the width with a hidden bold `::after` pseudo-element (`content: attr(data-text); font-weight:600; visibility:hidden; height:0`), or use a variable font with `font-variation-settings` and a grade (`GRAD`) axis, which changes weight without changing width.
- **Dark mode:** light text on dark looks heavier (irradiation). Drop about 1 grade or about 50 units of weight if the font has a `GRAD` or `wght` axis.

---

## 7. Hierarchy (beyond 07 §1.3)

1. **Per region, use 1 primary, 1 secondary, and 1 tertiary.** Primary is ink 100% at 600. Secondary is ink about 70% at 400. Tertiary is ink about 55% at 400 and 12–13px. A fourth level is noise.
2. **Ladder of levers (cheapest first):** color, then weight, then size, then case or tracking, then family. Changing family is the most disruptive and should signal a different *kind* of content (code, quote).
3. **Size steps must be ≥ 1.2× to read as hierarchy.** A 15px vs 16px difference reads as a bug.
4. **Numbers as hero:** key metrics use 600–700, `tabular-nums`, tight tracking (−0.02em), and a unit in a smaller muted size (`$12.4k` + `/mo`).
5. **Section labels** (small caps or uppercase): 11–12px, 500–600, +0.06–0.08em, 60% ink. These are the "eyebrow" headers in sidebars and inspectors. Use them for ≤ 3 words.

---

## 8. Measure (line length) — deltas from 07

- Comments, chat, and doc panes: `max-inline-size: 65ch` **even inside wide panels**. Use the extra width for margins or side info, not longer lines.
- Chat bubbles: 40–60ch maximum. Short lines are acceptable for conversation.
- Table cells: measure doesn't apply. Wrap at most 2 lines, then truncate with a reveal (§11).
- `ch` is based on the "0" glyph. In a font with a narrow 0 the real character count is higher, so verify visually.
- CJK measure: 30–40 characters (each about 1em wide) is equivalent to about 60–75 Latin characters.

---

## 9. Alignment & wrapping

1. **Ragged-right (start-aligned) by default.** Justified web text produces **rivers** and uneven word gaps because browsers do greedy line breaking (not Knuth-Plass), and hyphenation is off by default ([Smashing](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/), [Butterick](https://practicaltypography.com/justified-text.html)).
   - If you must justify, use `hyphens: auto` + `lang="…"` + `text-wrap: pretty` + measure ≥ 60ch. Never justify in narrow columns or on mobile.
   - Justified text also hurts dyslexic readers ([BDA Style Guide](https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide)).
2. **Use `text-align: start`, not `left`,** so RTL locales flip automatically.
3. **Center** only for ≤ 2-line headings, empty states, and modal titles. Never center paragraphs or form labels.
4. **Numeric columns align right** (or on the decimal). Text columns align left. A column header aligns with its data.
5. **`text-wrap: balance`** suits headings, card titles, and toasts. It's limited to ≤ 6 lines per Chrome docs (WebKit says Chromium caps it at 4) and ships in Chrome 114, Firefox 121, and Safari 17.5. Don't use it on bordered cards, because the box stays full width while the text gets narrower ([Chrome](https://developer.chrome.com/docs/css-ui/css-text-wrap-balance)).
6. **`text-wrap: pretty`** suits paragraphs. Chrome 117+ only fixes the last 4 lines (orphans). WebKit evaluates the whole paragraph, improving rag and reducing hyphenation ([WebKit](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/)).
7. **Long unbroken strings** (URLs, hashes, German compounds): use `overflow-wrap: anywhere` in user content, `word-break: break-word` as legacy, and `hyphens: auto` for natural language. Use `&shy;` / `<wbr>` for known compounds.
8. **Keep units with values:** use `&nbsp;` in "12&nbsp;GB" and "3&nbsp;min" and between name parts that should not split.

---

## 10. ALL CAPS, italics, links

### 10.1 All caps
- Caps remove word-shape (ascender/descender) cues, so readers recognize words more slowly. Keep caps to ≤ 1 line and about 3 words ([Butterick](https://practicaltypography.com/all-caps.html)).
- Use `text-transform: uppercase` in CSS and keep the source text in sentence case. Screen readers may spell out typed caps ("N-E-W"), copying preserves the real case, and translations work.
- German `ß` uppercases to `SS`, which changes the length. Turkish `i` uppercases to `İ`, which needs the `lang` attribute. Some scripts (CJK, Arabic) have no case at all, so caps-dependent hierarchy disappears. Pair caps with weight and color.
- Add `font-feature-settings: "case"` with uppercase so hyphens, parens, and @ align to cap height (Inter supports `case`).
- **Buttons in sentence case.** Material moved from ALL CAPS buttons (M2) to sentence case (M3).

### 10.2 Italic
- Use it for emphasis, titles, and placeholders-as-example. Avoid it for long text: Rello & Baeza-Yates (2013, 48 dyslexic readers, 12 fonts) found that **italics decreased readability** ([summary](https://dyslexiahelp.umich.edu/latest/which-fonts-are-best-dyslexics/)).
- CJK has no italic, and browsers synthesize an ugly oblique. Use weight or emphasis marks (`text-emphasis`) for CJK.
- Set `font-synthesis: none` so the browser doesn't fake bold or italic when that weight isn't loaded (faux bold smears and changes width).

### 10.3 Links
- **Inline links in prose must be underlined** (or have 3:1 contrast against the body text plus a non-color cue on hover/focus, per WCAG 1.4.1 / technique G183).
- Modern underline: `text-decoration-thickness: 0.06em–1px; text-underline-offset: 0.15–0.2em; text-decoration-skip-ink: auto`, with color at about 40% on rest and 100% on hover.
- Links in nav, menus, and tables can be ununderlined when their position signals interactivity.
- Don't bold links in body text. Bold reads as emphasis, not as a link.

---

## 11. Truncation, ellipsis, line-clamp

| Content | Strategy | CSS / technique |
|---|---|---|
| Names, titles in list rows | End ellipsis, 1 line | `overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0` (flex children need `min-width:0`) |
| Descriptions, previews | Clamp 2–3 lines | `display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden` (now `line-clamp: 2`) |
| File names | **Middle ellipsis** that keeps the extension: `Q3-board-deck-fin…v7.pdf` | JS, or a split into two spans: flex with the head truncating and the tail fixed |
| IDs, hashes, paths, emails | Middle ellipsis that keeps the prefix and suffix: `inv_8f3a…c21b`, `~/proj/…/index.ts` | Users distinguish by both ends. Many hashes share prefixes |
| Numbers / money | **Never truncate.** Abbreviate (`1.2M`) with the full value in a tooltip, or widen the column | Truncating `$1,234,567` to `$1,23…` lies |
| Multi-user names | Truncate the surname first, keep the given name, show the full name in a tooltip | "Alexandra Papadopoulou-…" |

Rules:
1. **Always provide the full text.** Use a `title` or a tooltip on hover **and focus**, expand on click, or a detail view. WCAG 1.4.12 allows ellipsis only if the full content is reachable ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)).
2. Truncation must leave enough unique characters to tell rows apart. If 5 rows all read "Quarterly planning — …", use a middle ellipsis or show the distinguishing segment.
3. Show the tooltip only when the text is actually truncated (`el.scrollWidth > el.clientWidth`).
4. For translated text, prefer wrapping to 2 lines over truncating. German labels truncated to "Einstellun…" lose their meaning.

---

## 12. Numerals, dates, data formatting

1. **`tabular-nums`** for tables, timers, counters, prices, scoreboards, and live metrics. Proportional figures make a ticking value "jitter" horizontally because a `1` is narrower than an `8`. Inter's tnum widths are the same across all weights ([Inter](https://rsms.me/inter/)).
2. **`proportional-nums`** (default) for numbers inside running prose.
3. **Use `slashed-zero` / `zero`** in IDs, codes, and passwords.
4. **Lining figures** in UI. Old-style figures belong in editorial prose only.
5. **Format with `Intl.NumberFormat` / `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat`** per user locale: `1,234.5` (en) vs `1.234,5` (de) vs `1 234,5` (fr, with a narrow no-break space). Never hand-roll separators.
6. **Dates in multi-user apps:** use relative time for recent events ("3 min ago") and absolute time beyond about 7 days, with a full timestamp and timezone in a tooltip. Use unambiguous formats ("5 Dec 2026"), because 05/12/2026 means two different dates in en-US and en-GB.
7. **Units:** use a smaller, muted unit with a non-breaking space. Use the real minus sign (U+2212 `−`) for negative numbers in tables, since the hyphen-minus is narrower. Use the true multiplication sign `×`.
8. **Right-align numbers with the same number of decimals** so the decimal points line up.
9. Use `font-variant-numeric: tabular-nums slashed-zero` together for data grids.

---

## 13. Code & monospace

- Inline code: mono at **0.875–0.9em** (monos look larger at the same size), with a subtle background tint, padding of `0.1em 0.3em`, and a radius of 4px. Don't let it break the line-height (use `line-height: 1` on the inline element).
- Code blocks: 13–14px, line-height 1.5–1.6, no wrapping by default (horizontal scroll) with an optional wrap toggle, `tab-size: 2–4`, and ligatures off by default (`font-variant-ligatures: none`). Ligatures like `!=` → `≠` confuse readers who don't know the font.
- Mono for: IDs, hashes, API keys, CLI commands, log lines, fixed-width data, and diffs. **Not** for body text, labels, or numbers in tables (use tabular sans instead, which is narrower and less "techy").
- Mono with a slashed or dotted zero and a distinct `Il1` is the safest choice for anything a user must transcribe. Geist Mono, JetBrains Mono, and Plex Mono all disambiguate.

---

## 14. Font loading, performance, layout shift

### 14.1 font-display ([web.dev](https://web.dev/articles/font-best-practices))
| Value | Block | Swap | Use |
|---|---|---|---|
| `block` | 2–3s (Safari historically longer) | ∞ | Icon fonts only (better: SVG icons) |
| `swap` | 0ms | ∞ | Brand fonts that must show. **Pair with a metric-matched fallback** |
| `fallback` | 100ms | 3s | Body text compromise |
| `optional` | 100ms | none | **Best for CLS.** The webfont shows only if cached or fast. Ideal for app UI on repeat visits |

- **FOIT** (flash of invisible text) comes from `block` or the default: text is invisible for up to 3s on slow networks. **FOUT** (flash of unstyled text) comes from `swap`: the fallback shows, then reflows.
- In a dense app, the reflow from a swap changes truncation, wraps, and column widths, so buttons jump under the cursor. That makes it a *misclick* problem, not just a cosmetic one.

### 14.2 Metric-matched fallbacks ([Chrome](https://developer.chrome.com/blog/font-fallbacks))
```css
@font-face {
  font-family: "Geist-fallback";
  src: local("Arial");
  size-adjust: 104.5%;      /* avgCharWidth(web) / avgCharWidth(fallback) */
  ascent-override: 92%;     /* ascent / (UPM × size-adjust) */
  descent-override: 22%;
  line-gap-override: 0%;
}
body { font-family: "Geist", "Geist-fallback", system-ui, sans-serif; }
```
(The values above are illustrative. Compute real ones with Capsize, Fontaine, or `next/font`, which does this automatically, or use the [font-fallbacks dataset](https://github.com/khempenius/font-fallbacks-dataset).) Chrome's own example is Poppins → Arial: `size-adjust: 60.85%; ascent-override: 164.34%; descent-override: 57.52%; line-gap-override: 16.43%`. The metric overrides alone already reduce shift noticeably, and combined with `size-adjust` they can "effectively eliminate" it.

### 14.3 Checklist
1. **WOFF2 only.** It's about 30% smaller than WOFF because of Brotli.
2. **Subset** the font and split it with `unicode-range` (latin, latin-ext, cyrillic, …). Latin fonts have about 100–1,000 glyphs and CJK fonts more than 10,000, so CJK needs Google Fonts-style slicing into about 100 slices.
3. **Use variable fonts when you need ≥ 3 weights.** One file of about 40–100KB replaces three static files of about 25KB each. Below 3 weights, static files are smaller.
4. **Preload** only the 1–2 files used above the fold (`<link rel=preload as=font type=font/woff2 crossorigin>`). Preload ignores `unicode-range`, so over-preloading wastes bandwidth.
5. **Self-host** on your own origin with HTTP/2 or 3. Cross-origin font caching has been partitioned since 2020, so a "shared Google Fonts cache" no longer exists. If you use a third-party host, use `preconnect` both with and without `crossorigin`.
6. **Inline the `@font-face` CSS** in `<head>`. Don't inline the font files themselves.
7. **No icon fonts.** Their fallback is tofu or random letters, and they shift a lot.
8. **`font-synthesis: none`** prevents faux weights that change width when the real weight arrives late.
9. Measure CLS ≤ 0.1. Font swap is a top-3 CLS cause after images and ads ([web.dev CLS](https://web.dev/articles/optimize-cls)).

---

## 15. Respecting user font size (rem, zoom, Dynamic Type)

1. Browser **default font size** (Settings → Appearance → Font size) changes `1rem` only. `px` text ignores it. Zoom scales everything ([Comeau](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)).
2. Use `rem` for font-size, `rem` for media/container queries, `rem` for vertical rhythm, and `px` for borders and some horizontal padding (padding that grows with text eats the measure).
3. **Don't use `html { font-size: 62.5% }`.** It breaks third-party components that assume 1rem is readable. Use `calc(21rem / 16)` or tokens instead.
4. Use `min-height`, not `height`, on rows, buttons, and inputs. Fixed heights clip text at 200% or with 1.4.12 overrides.
5. **iOS Safari:** the Settings → Text Size slider doesn't affect web content unless you use `font: -apple-system-body` (then scale with `rem` from that). Safari's own per-site "Aa" zoom works with any unit.
6. **Android Chrome** applies the system font scale to `rem` and `px` via text autosizing / accessibility page zoom (Chrome 2024+ "page zoom" honors the OS font size). Layouts must survive 200%.
7. **WCAG 1.4.4:** text resizes to 200% without loss. **1.4.10 Reflow:** no 2D scroll at 320 CSS px (400% zoom of 1280px).
8. **Mobile inputs ≥ 16px** stop the iOS focus zoom ([Telerik](https://docs.telerik.com/devtools/aspnet-ajax/knowledge-base/common-disable-autozoom-input-safari-iphone), [Rick Strahl](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing)). If the design demands 14px, keep 16px on mobile breakpoints only. Never use `maximum-scale=1` or `user-scalable=no`, which block pinch zoom (WCAG 1.4.4).
9. **Minimum sizes:** 16px body on mobile web (HHS: ≥ 16px, and 19px for older audiences ([HHS](https://odphp.health.gov/healthliteracyonline/design-easy-scanning/use-readable-font-thats-least-16-pixels))). 12px is the absolute floor for meta. Apple's minimum is 11pt.

---

## 16. Internationalization

1. **Text expansion (IBM via [W3C](https://www.w3.org/International/articles/article-text-size)):**

| English length | Expected expansion |
|---|---|
| ≤ 10 chars | 200–300% |
| 11–20 | 180–200% |
| 21–30 | 160–180% |
| 31–50 | 140–160% |
| 51–70 | 151–170% |
| > 70 | 130% |

   Rule of thumb: whole UIs grow 30–40%, and button and tab labels can double. German, Finnish, and Russian are the usual stress tests. Examples: "Save" → "Speichern", "Settings" → "Einstellungen", "Share" → "Freigeben", "Download" → "Herunterladen".
2. **Layout:** buttons size to their content (`inline-size: auto`, `min-inline-size` for touch), tabs scroll or overflow into "More", labels go above inputs (not beside them in a fixed column), and nothing is `white-space: nowrap` with a fixed width.
3. **Pseudo-localization** in CI: `[Šéţţîñĝš ~~~~]` adds 30–40% length and accents to catch clipping and hard-coded strings.
4. **Logical properties** (`margin-inline-start`, `text-align: start`, `inset-inline-end`) make RTL (Arabic, Hebrew) work for free. Set `dir="auto"` on user-generated content, since names and messages can mix scripts.
5. **Set `lang` per element** for user content. It drives hyphenation, quotes, CJK glyph variants (the same Unicode codepoint renders differently in ja, zh-Hans, zh-Hant, and ko), and screen-reader voice.
6. **CJK:** no italics, no letter-spacing on body text, line-height 1.7–1.8, `word-break: keep-all` for Korean, `line-break: strict` for Japanese, and fonts appended after Latin in the stack. Don't load full CJK webfonts. Use system fonts (PingFang, Hiragino, Noto Sans CJK, Microsoft YaHei) or sliced `unicode-range`.
7. **Vertical metrics:** Thai, Vietnamese, and Devanagari stacked diacritics clip in fixed-height containers with `overflow:hidden`. Use ≥ 1.5 line-height and no fixed height.
8. **Name display:** never assume first/last order, length (Thai and Hawaiian names are long), or Latin script. Initials avatars break for CJK, so use the first glyph of the display name.

---

## 17. Readability research quick-reference

| Finding | Number | Source |
|---|---|---|
| Optimal measure | 45–75 chars, ideal 66 (Bringhurst); 45–90 (Butterick) | [webtypography.net](http://webtypography.net/2.1.2) |
| Users read only a portion of a page | ≈ 28% of words per visit | [NN/g](https://www.nngroup.com/articles/legibility-readability-comprehension/) |
| Legibility red flag | Reading ≥ 20% slower than a reference design | [NN/g](https://www.nngroup.com/articles/legibility-readability-comprehension/) |
| Reading level | 8th grade for consumers, 12th grade for B2B specialists | NN/g |
| Older users | ≥ 16px, 19px preferred. Heavier strokes beat light (KBH Text vs Gill Sans Light) | [HHS](https://odphp.health.gov/healthliteracyonline/design-easy-scanning/use-readable-font-thats-least-16-pixels) |
| Dyslexia fonts | Helvetica, Courier, Arial, Verdana, and CMU best. OpenDyslexic no better. Italics worse. Sans, mono, and roman styles helped | Rello & Baeza-Yates 2013 ([UMich summary](https://dyslexiahelp.umich.edu/latest/which-fonts-are-best-dyslexics/)) |
| Letter spacing for dyslexia | Extra spacing improved reading speed and accuracy in dyslexic children | Zorzi et al. 2012, PNAS |
| BDA style guide | Sans 12–14pt (16–19px), spacing about 35% of letter width, line spacing 1.5, left-aligned, no italics or underline for emphasis (use bold), avoid caps | [BDA](https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide) |
| Contrast polarity | Dark-on-light advantage grows as text gets smaller | [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401) |
| Too much contrast | Pure black on pure white can cause halos for some readers. Prefer about #111–#1a1a1a on #fff | [WebAIM](https://webaim.org/techniques/fonts/) |

---

## 18. Variable fonts (Pamental)

- Registered axes: `wght`, `wdth`, `opsz`, `ital`, `slnt`. Custom axes are uppercase (`GRAD`, `XTRA`).
- **`font-optical-sizing: auto`** (default) maps `opsz` to the CSS px size automatically. Inter 4 and Roboto Flex use it, giving more open small text and tighter display text.
- **Use `wdth` for responsive density:** a condensed width in narrow table columns avoids truncation.
- **`GRAD`** (Roboto Flex) changes the weight appearance without changing the width. Use it for dark mode or hover emphasis without reflow.
- Prefer high-level properties (`font-weight: 550`, `font-stretch: 87.5%`) over `font-variation-settings`, which doesn't cascade per axis. One override resets all the others ([Pamental, *Responsive Typography*](https://rwt.io/typography-tips)).
- One variable file is cheaper than 3+ static weights, so it unlocks hand-tuned in-between weights (e.g. 450 for dark-mode body).

---

## 19. Multi-user specific typography concerns

1. **Mentions and names:** `@name` at 500 or 600 with a tint background. Names from many scripts need fallback coverage (Noto).
2. **Presence and cursors:** cursor labels at 11–12px, 500 weight, white on the user's color. Check that each color achieves 4.5:1 against white, or switch to dark text per color.
3. **Edit diffs:** use mono or tabular figures. Show deletions with strikethrough **and** a color plus a `-` prefix, not color alone.
4. **Timestamps in feeds:** tabular-nums, muted, and right-aligned so the column doesn't jitter as "9:05" becomes "10:05".
5. **Live counters** (viewers, unread): tabular-nums plus a min-width in `ch` so a badge going from 9 to 10 doesn't reflow the header.
6. **User-generated content:** use `overflow-wrap: anywhere` for pasted URLs and `dir="auto"`. Never use `innerHTML` styling. Clamp to N lines with "Show more".

---

## 20. Anti-patterns

| # | Anti-pattern | Why it fails | Fix |
|---|---|---|---|
| 1 | 4+ families / 8 weights on one screen | Noise, download cost, no clear hierarchy | 1 sans + 1 mono, 3 weights |
| 2 | Body in 300 weight + grey (#999) | Contrast < 4.5:1, thin strokes vanish on Windows and in dark mode | 400 weight, ink ≥ 4.5:1 (APCA Lc ≥ 75) |
| 3 | Proportional numbers in live tables | Digits jitter and columns misalign | `tabular-nums`, right-align |
| 4 | Untracked ALL CAPS labels | Letters collide and look shouty and dense | +0.06–0.1em, ≤ 3 words, 11–12px, 500–600 |
| 5 | Heading line-height 1.5 inherited from body | Multi-line titles fall apart into separate lines | 1.1–1.25 for ≥ 24px |
| 6 | Body line-height 1.0–1.2 at 14px | Lines fuse and the eye loses its return track | 1.43–1.6 |
| 7 | `text-align: justify` on the web | Rivers and gaps, worse in narrow columns, harder for dyslexic readers | `start` + `text-wrap: pretty` |
| 8 | `font-display: block` + no fallback metrics | FOIT up to 3s, then a reflow that moves buttons | `swap`/`optional` + `size-adjust` fallback |
| 9 | End-truncating IDs or filenames | `inv_8f3a…` ×20 rows look identical. The extension is hidden | Middle ellipsis + tooltip/copy |
| 10 | Truncating money or numbers | Misleading values | Abbreviate + full value in a tooltip, or widen |
| 11 | Fixed-width buttons/tabs sized for English | German or Finnish labels clip or overflow | Content-sized, wrap, pseudo-loc tests |
| 12 | `font-size: 14px` on mobile inputs | iOS focus zoom shifts the layout | ≥ 16px on mobile |
| 13 | `maximum-scale=1` to stop zoom | Blocks pinch zoom and fails WCAG 1.4.4 | 16px inputs |
| 14 | Text sizes in px / 62.5% root hack | Ignores the user's default size | rem tokens |
| 15 | Pure `vw` font sizes | Zoom doesn't scale them, failing 1.4.4 | `clamp(rem, rem + vw, rem)`, max ≤ 2.5× min |
| 16 | IDs or codes in a geometric sans | `Il1` / `O0` misread, so codes get mistyped | Mono with slashed zero, or `ss02`/`zero` |
| 17 | `height:` on text containers | Clips at 200% zoom or 1.4.12 spacing | `min-height`, padding |
| 18 | Bold-on-hover nav | Width change shifts neighbors | Reserve width or use `GRAD` |
| 19 | Faux bold/italic (weight not loaded) | Smeared glyphs and width jump on load | `font-synthesis: none`, load the weight |
| 20 | Icon fonts | Tofu or letters while loading, CLS, AT reads the glyph | Inline SVG |
| 21 | Italic for long passages or CJK | Lower readability. CJK gets a fake oblique | Weight for emphasis, `text-emphasis` for CJK |
| 22 | Letterspaced lowercase "for elegance" | Breaks word shapes | Track only caps or small sizes |
| 23 | Typed ALL CAPS in source strings | Screen readers spell them out, translations break, `ß` → `SS` | `text-transform` + `case` feature |
| 24 | Link = color only, in body text | Fails 1.4.1 for color-blind users | Underline with offset |
| 25 | Hand-formatted numbers/dates | `05/12` means two dates. Separators are wrong per locale | `Intl.*` |

---

## Sources

- Butterick, *Practical Typography*: [Summary of key rules](https://practicaltypography.com/summary-of-key-rules.html), [Letterspacing](https://practicaltypography.com/letterspacing.html), [All caps](https://practicaltypography.com/all-caps.html), [Justified text](https://practicaltypography.com/justified-text.html)
- Bringhurst, *Elements of Typographic Style* via [webtypography.net 2.1.2 (measure)](http://webtypography.net/2.1.2)
- Lupton, *Thinking with Type* (pairing: contrast vs conflict): [thinkingwithtype.com](http://thinkingwithtype.com/)
- [Refactoring UI](https://www.refactoringui.com/), type chapter (hand-tuned scale, weights)
- [Carbon Design System: type sets](https://carbondesignsystem.com/elements/typography/type-sets/)
- [Material 3 in Compose (type scale)](https://developer.android.com/develop/ui/compose/designsystems/material3); [M3 typography](https://m3.material.io/styles/typography/type-scale-tokens)
- [Apple HIG: Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Inter (rsms.me)](https://rsms.me/inter/); [Inter dynamic metrics](https://d.rsms.me/inter-website/v3/dynmetrics); [tracking formula gist](https://gist.github.com/ademilter/8e8af0e8823bc6b40698bacd5290a1d4)
- [Vercel Geist font](https://vercel.com/font)
- [Linear: How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- [web.dev: Best practices for fonts](https://web.dev/articles/font-best-practices); [web.dev: Optimize CLS](https://web.dev/articles/optimize-cls)
- [Chrome: Improved font fallbacks (size-adjust, overrides)](https://developer.chrome.com/blog/font-fallbacks); [font-fallbacks dataset](https://github.com/khempenius/font-fallbacks-dataset)
- [Chrome: text-wrap: balance](https://developer.chrome.com/docs/css-ui/css-text-wrap-balance); [WebKit: text-wrap: pretty](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/)
- [Utopia: Designing with fluid type scales](https://utopia.fyi/blog/designing-with-fluid-type-scales/)
- [Barvian, Smashing 2023: Accessibility concerns with fluid type](https://smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type); [Yevych, Smashing 2022: Fluid type & zoom](https://smashingmagazine.com/2022/12/fluid-typography-predict-problem-users-zoom-in/)
- [Smashing 2020: CSS techniques for legibility](https://www.smashingmagazine.com/2020/07/css-techniques-legibility/)
- [Josh Comeau: The surprising truth about pixels and accessibility](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)
- [W3C WCAG 2.2 Understanding 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- [W3C i18n: Text size in translation](https://www.w3.org/International/articles/article-text-size); [W3C jlreq](https://www.w3.org/International/jlreq/jpan/); [W3C Chinese layout (hani-lreq)](https://www.w3.org/TR/hani-lreq)
- [NN/g: Legibility, readability, comprehension](https://www.nngroup.com/articles/legibility-readability-comprehension/)
- [HHS Health Literacy Online: ≥16px](https://odphp.health.gov/healthliteracyonline/design-easy-scanning/use-readable-font-thats-least-16-pixels)
- [WebAIM: Typefaces and fonts](https://webaim.org/techniques/fonts/)
- [UMich Dyslexia Help: which fonts are best](https://dyslexiahelp.umich.edu/latest/which-fonts-are-best-dyslexics/) (Rello & Baeza-Yates 2013); [Zorzi et al. 2012, PNAS](https://www.pnas.org/doi/10.1073/pnas.1205566109); [British Dyslexia Association style guide](https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide)
- [PMC: contrast polarity and text size](https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401)
- [APCA in a nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)
- [Rick Strahl: Preventing iOS textbox auto-zoom](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing); [Telerik KB: iOS input zoom](https://docs.telerik.com/devtools/aspnet-ajax/knowledge-base/common-disable-autozoom-input-safari-iphone)
- Pamental, *Responsive Typography* / [rwt.io typography tips](https://rwt.io/typography-tips)
- Matej Latin, [*Better Web Type*](https://betterwebtype.com/) (rhythm, line-height vs measure)
