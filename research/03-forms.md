# 03 — Forms, Input & Data Entry

Research notes for the "forms" category. Each section: rules of thumb → evidence/stats → platform differences → anti-patterns → sources. Every claim has an inline link; full source list at the end.

Notes on evidence quality:
- **Strong / quantitative:** Wroblewski & Etre inline-validation study (n=22, eye-tracking), Seckler et al. CHI 2014 (78% vs 42% error-free first submits), Baymard benchmarks (large-scale e-commerce audits + moderated testing), Chrome autofill telemetry (correlational, US only).
- **Expert guidance / qualitative:** NN/g articles, GOV.UK Design System (backed by govt user research, little published numbers), Adam Silver, Apple HIG, Material, W3C WAI.
- Where sources disagree (e.g. on-blur vs on-submit validation), both positions are recorded.

---

## 0. Big-picture numbers

| Stat | Source |
|---|---|
| Forms following usability guidelines: **78%** of users submit error-free on first try vs **42%** for non-compliant forms; also significantly faster | Seckler et al., CHI 2014, via [NN/g Website Forms Usability: Top 10](https://www.nngroup.com/articles/web-form-design/) |
| "Every time you cut a field or question from a form, you increase its conversion rate" — example form cut from 6 → 2 fields | [NN/g Top 10](https://www.nngroup.com/articles/web-form-design/) |
| Average checkout (2024): **5.1 steps, 11.3 form fields**; many sites need only ~8 | [Baymard – Current state of checkout UX](https://baymard.com/blog/current-state-of-checkout-ux) |
| **17%** of US shoppers abandoned a checkout in the last quarter because it was "too long / complicated" | [Baymard – Reduce cart abandonment](https://baymard.com/learn/reduce-cart-abandonment) |
| **18%** abandoned because they didn't want to create an account | Baymard (via search summary of [current state of checkout UX](https://baymard.com/blog/current-state-of-checkout-ux)) |
| Autofill users abandon forms **75% less** and spend **~35% less time** filling forms (correlational, US) | [Chrome – Autofill in action 2024](https://developer.chrome.com/blog/autofill-insights-2024) |
| Up to **41%** increase in checkout completion with autofill sessions (Shopify figure cited by Chrome docs) | [Chrome – Autofill docs](https://developer.chrome.com/docs/identity/autofill) |
| **9%** of manually entered shipping addresses had typos | [Baymard – Automatic address lookup](https://baymard.com/blog/automatic-address-lookup) |

---

## 1. Labels: top-aligned vs placeholder-as-label vs floating

### Rules of thumb
1. **Visible label above the field** is the default for mobile and most desktop forms.
2. **Never use placeholder as the label.** If used at all, placeholder = optional example only, with a persistent label + hint outside the field.
3. **Floating labels** beat placeholder-only, but lose to labels above the field.
4. **Left-aligned labels** only for long desktop settings/preferences forms where users should slow down and scan labels.
5. Hints go **between label and field** (not inside the field, not below — below gets covered by autocomplete dropdowns/keyboard).
6. Sentence case for labels, hints, errors (Adam Silver).

### Evidence
- **Label alignment (Wroblewski / Penzo eye-tracking)** — [LukeW – Top, right or left aligned form labels](https://lukew.com/ff/entry.asp?504):
  - Top-aligned: fastest for familiar data (address, card); label + field taken in "a single eye fixation"; best for localization (German/French labels ~2× English length). Cost: vertical space.
  - Right-aligned: less vertical space, slower than top; ragged left edge hurts scanning.
  - Left-aligned: slowest (more fixations), but good for unfamiliar/optional data where you want users to slow down.
- **NN/g on placeholders** — [Placeholders in form fields are harmful](https://www.nngroup.com/articles/form-design-placeholders/). 7 problems:
  1. Disappear on typing → "strains users' short-term memory"
  2. Can't review entries before submit (and can't verify autofill)
  3. Errors: user can't tell what the field wanted
  4. Keyboard users tab past before reading
  5. Eye-tracking: "users' eyes are drawn to empty fields" → filled-looking fields get skipped
  6. Mistaken for prefilled default → field skipped entirely
  7. Some placeholders must be manually deleted
  - Accessibility: low-contrast grey; some screen readers don't announce placeholder.
  - Floating labels: "Ultimately, floating labels do offer a better user experience than the label as a placeholder" — but problems 5 & 6 remain; "if screen space allows, labels outside the field are still the best option."
- **NN/g Top 10**: labels above the field on mobile and shorter desktop forms; beside on very long desktop forms; avoid equal spacing between label and two fields (gestalt proximity) — [NN/g](https://www.nngroup.com/articles/web-form-design/).
- **Adam Silver / Form Design Patterns** — [Smashing excerpt](https://www.smashingmagazine.com/2018/10/form-design-patterns-excerpt-a-registration-form/):
  - "every control that accepts input should have an auxiliary `<label>`" — clicking the label focuses the field (bigger hit area).
  - Hints: above the control, inside the `<label>` (span) so they're read with it. "hints are optional and shouldn't be used as a matter of course."
  - Floating labels: avoid — no room for hints, small/low-contrast text, mistaken for values, don't actually save space. Quotes Wroblewski: "Seems like a lot of effort when you could simply put labels above inputs & get all the benefits/none of the issues."
- **Apple HIG Text fields** — placeholder "can also be useful to include a separate label describing the field to remind people of its purpose" since it disappears on typing; evenly space fields so each label clearly belongs to its field — [Apple HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).
- **Material** — Filled vs outlined text fields are functionally identical (emphasis difference). Material's label sits inside then floats on focus (floating label). Helper/supporting text below; error text **replaces** helper text until fixed; pair with icon (not colour alone); character counter only when there is a limit — [Material Web text field docs](https://github.com/material-components/material-web/blob/main/docs/components/text-field.md), [M2 Text fields](https://m2.material.io/components/text-fields), [M3 Text fields](https://m3.material.io/components/text-fields/guidelines).
- **GOV.UK** — On question pages, set the `<label>`/`<legend>` as the page `<h1>` so screen readers hear it once; hints single short sentence, no links — [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages/).

### Platform differences
- **Android (Material):** floating-label pattern is native idiom; acceptable if label stays visible after typing, contrast is AA, and hints are outside the field.
- **iOS (HIG):** grouped table-style forms often use left label + right value in a row (Settings-style). Fine for short, familiar settings; for data-entry forms on mobile web, top labels.
- **Mobile web:** top-aligned; avoid two-column; font-size ≥16px on inputs or iOS Safari auto-zooms on focus (and doesn't zoom back) — [West Wind: Preventing iOS textbox auto-zooming](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing), [CSS-Tricks](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/).
- **Desktop:** single column still wins (Baymard: multi-column forms cause skipped fields and misread relationships) — [Baymard – Avoid multi-column forms](https://baymard.com/blog/avoid-multi-column-forms). Exceptions: City / State / ZIP on one row (NN/g).

### Anti-patterns
- Placeholder-only labels ("Email", "Password" ghost text).
- Grey placeholder text that looks like a pre-filled value ("John Smith").
- Label floats into a 10px, low-contrast top-border slot.
- Equal spacing between label/field rows so labels float ambiguously between two inputs.
- Hints in tooltips behind ⓘ icons.

---

## 2. Inline validation timing

### The positions
| Timing | Who recommends | Notes |
|---|---|---|
| **On keystroke (while typing)** from first char | Nobody for normal fields | Premature errors; "yelling at me" |
| **On blur ("after")** | Wroblewski/Etre study, NN/g, Baymard, Apple HIG (for email) | Default for most e-commerce/app forms |
| **Reward early, punish late** | Mihael Konjević, Smashing, Baymard | Blur to *show* errors; keystroke to *clear* them |
| **Live while typing (intended)** | All, for passwords/usernames/char count | Strict-boundary fields |
| **On submit only** | GOV.UK, Adam Silver | + error summary; slower typists, AT users, password managers |
| **Immediately on "impossible" input** | Smashing | Letters in digits-only code, malformed IBAN prefix |

### Evidence
- **Wroblewski & Etre study** (22 users, 6 variants of registration form, eye-tracking) — [A List Apart: Inline Validation in Web Forms](https://alistapart.com/article/inline-validation-in-web-forms/):
  - Best inline variant vs control: **+22% success, −22% errors, +31% satisfaction, −42% completion time, −47% eye fixations.**
  - "After" (on blur) was **7–10 s faster** than "while" and "before and while".
  - "While" (keypress): users typed one more char and waited for the message to update → slower.
  - "Before and while": **highest error rates, worst satisfaction.**
  - Messages seen by only **30–50%** on simple fields (name, email, country, postcode) vs **80–100%** on hard fields (username, password).
  - Green success checks on easy fields confused people ("correct? valid? complete?").
  - Fading success messages were missed.
  - Quotes: "inline validation is most useful for input fields that are difficult to complete easily"; "validating inputs prematurely can be harmful"; participant: "It's frustrating that you don't get the chance to put anything in [the field] before it's flashing red at you."
  - Caveat: n=22, within-subjects → indicative not definitive.
- **Baymard** — [Usability testing of inline form validation](https://baymard.com/blog/inline-form-validation):
  - **31%** of benchmarked sites lack inline validation entirely.
  - Premature examples: Etsy validated the street field on focus; Build.com flagged email before typing; Hayneedle on first phone digit; Williams Sonoma before card was complete.
  - Rules: default = validate on blur; **fixed-length fields** (ZIP, phone, card, CVC) validate once the expected length is reached; **never validate a new, error-free field while typing**; once in error, re-validate on each keystroke and **clear the error the moment it's valid**; confirmation fields compare once lengths match.
  - Stale errors: L.L. Bean's mismatch error stayed after fix → "highly misleading". REI's CVC error cleared on 3rd digit (good).
  - Submit-only cost: American Eagle needed two page reloads for sequential phone errors; many forms **reset** on submit, wiping entries.
  - Quotes: "Why are you telling me my email address is wrong, I haven't had a chance to fill it all out yet!"; Etsy participant: "I don't like how this is like kind of yelling at me before… I didn't try to submit anything, you know?"
- **Smashing (Vitaly Friedman, 2022)** — [A Complete Guide to Live Validation UX](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/):
  - Premature = validating on focus of empty field. Keystroke with a char threshold "delays frustration rather than removing it".
  - **Empty required fields: validate only on submit** (user may have skipped accidentally, mis-tabbed, or be going back).
  - **Reward early, punish late** (Konjević): if editing an erroneous field → validate immediately so the error clears; if editing a valid field → wait for blur.
  - Always provide a "way out" / override for unreliable validators (e.g. address verification).
  - Live feedback justified for: password strength, username availability, character limits.
  - Short forms: validate mostly on submit; split long journeys into single-task pages.
  - Original: [Mihael Konjević – Inline validation in forms: designing the experience](https://medium.com/wdstack/inline-validation-in-forms-designing-the-experience-123fb34088ce).
- **NN/g** — [10 Design Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/): validate inline; "avoid showing an error until the user has finished with the field"; success indicators only for complex fields (password meter); 3+ errors in one attempt = redesign signal.
- **GOV.UK** — [Validation pattern](https://design-system.service.gov.uk/patterns/validation/): "Do not validate when the user moves away from a field." Validate on Continue/submit. Live validation only if research shows it solves more than it causes (e.g. Character count). Turn off HTML5 validation (`novalidate`), don't add `required` attribute (inconsistent browser bubbles). Always server-validate.
- **Adam Silver** — "The problem with live feedback is that it interrupts users either too early or too late." Blur fires when users switch windows or use a password manager. Listen to `submit` event, not button `click` (Enter key) — [Smashing excerpt](https://www.smashingmagazine.com/2018/10/form-design-patterns-excerpt-a-registration-form/).
- **Apple HIG** — "when entering an email address, it's best to validate when people switch to another field; when creating a user name or password, validation needs to happen before people switch to another field" — [HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).

### Synthesis for complex multi-user apps
- Default: **validate on blur for non-empty fields, re-validate on keystroke once in error, empty-required only on submit, always also on submit with summary.**
- Short (1–3 field) forms or GOV-style one-question pages: submit-only is fine.
- Password/username/char-limit: live, positive framing (checklist ticks), not red errors.

### Forgiveness (don't validate what you can fix)
- GOV.UK: ignore spaces/hyphens in card/sort codes/postcodes, leading/trailing whitespace, dictation artefacts; accept unambiguous format variants — [GOV.UK Validation](https://design-system.service.gov.uk/patterns/validation/).
- NN/g dates: accept any separator, leading zeros irrelevant; "Do not require users to enter special characters to format dates" — [NN/g Date input](https://www.nngroup.com/articles/date-input/).

---

## 3. Error messages: writing + presentation

### Writing rules (GOV.UK, NN/g, Silver)
1. Say **what went wrong and how to fix it**, plain English, positive.
2. **Reuse the label's words.** Label "How many hours do you work a week?" → "Enter how many hours you work a week".
3. Instruction for empty: **"Enter your first name"**. Description for rule-break: **"Name must be 35 characters or less"**. Pick one style, stay consistent.
4. Avoid: "invalid", "valid", "forbidden", "illegal", "you forgot", "prohibited", "please", "sorry", "oops", "An error occurred", "This field is required", "Fill in the field", "Select an option".
5. No jargon ("form post error", "unspecified error", "ERR_422").
6. Identical message in field and in error summary.
7. Don't repeat an example already shown in the hint.
8. Never clear fields — keep both passing and failing answers.
9. Eligibility/permission issues aren't validation errors → separate page.
Source: [GOV.UK Error message](https://design-system.service.gov.uk/components/error-message/).

GOV.UK verbatim examples:
- "Enter your first name"
- "Enter a first name that is 35 characters or less"
- "The date your passport was issued must be in the past"
- "Enter a date after 31 August 2017 for when you started the course"
- "Enter a National Insurance number in the correct format"
- "Enter address line 1, typically the building and street"
- "Select if you are British, Irish or a citizen of a different country"
- Dates: "[Whatever it is] must include a [month]" / "must be a real date" / "must be in the past" / "must be today or in the future" — [GOV.UK Date input](https://design-system.service.gov.uk/components/date-input/)
- Files: "The selected file must be a CSV or ODS", "The selected file must be smaller than 2MB", "The selected file is empty", "The selected file could not be uploaded – try again" — [GOV.UK File upload](https://design-system.service.gov.uk/components/file-upload/)

### Presentation rules
- **Next to the field** (NN/g) — Silver/GOV.UK put it **above** the input (below label/hint) so autocomplete panels and keyboards don't cover it.
- **Multiple cues**: red border + red text + icon + heavier weight — not colour alone (WCAG 1.4.1) — [NN/g Top 10](https://www.nngroup.com/articles/web-form-design/), [NN/g errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/).
- **Don't animate text**; icon can animate subtly once.
- **No tooltip-only errors**; **no modal** for field errors (forces memorising).
- **Error summary** (GOV.UK) — [Error summary](https://design-system.service.gov.uk/components/error-summary/):
  - "Always show an error summary when there is a validation error, even if there's only one."
  - Top of `main`, above `<h1>`; heading **"There is a problem"**; each item is a link to the field (multi-part date → first erroneous part; radios → first radio).
  - **Move focus** to summary; prefix page `<title>` with **"Error: "**.
  - Silver: `role="group"`, `tabindex="-1"` (not 0); prefix title with error count.
- NN/g: summary may supplement but **not replace** field-level errors.
- `aria-invalid="true"` + `aria-describedby` → error message (Silver).
- 3+ repeated errors on same field → escalate help (NN/g).
- WCAG: [3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) (A), [3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) (AA), [3.3.4 Error Prevention (legal, financial, data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) (AA: reversible, checked, or confirmed).

### Anti-patterns
- "Invalid input." / "Error 400." / "Please enter a valid value."
- Red toast at top that disappears after 3 s.
- Clearing the password + card number after a failed submit.
- Errors only at top with no field highlighting; or only inline on a long form with no summary (user can't find the one off-screen error).

---

## 4. Required vs optional marking

### Rules
1. Ask only what you need (Silver's "question protocol"; NN/g: limit optional fields to 1–2).
2. **Mark both** — asterisk (*) on required **and** "(optional)" text on optional — or, if nearly all are required, mark optional explicitly *and* explain the asterisk.
3. Never rely on "All fields are required" banner — overlooked.
4. Asterisk: red/high contrast, not pale grey; before label if scanning left edge matters (long forms) — NN/g.
5. GOV.UK approach: don't mark required at all, mark optional with "(optional)" in label — works because GOV.UK asks very few questions per page and almost all are required.

### Evidence
- **Baymard** — [Required/optional form fields](https://baymard.com/blog/required-optional-form-fields):
  - Only **14%** of sites mark both (9% in 2012).
  - **37%** mark only optional → in testing **32%** of users then hit a validation error on an unmarked required field.
  - **42%** mark only required (fared better than optional-only).
  - "All fields required" statements were overlooked.
- **NN/g** — [Marking required fields in forms](https://www.nngroup.com/articles/required-fields/): mark every required field with asterisk; avoid pale grey; login forms can skip; registration forms beyond username/password: mark all including those two.
- **NN/g Top 10**: label optional fields; keep them to 1–2.
- Material: no official asterisk rule in M3; Material Web examples use "*required" supporting text.
- Code: `aria-required="true"` (or `required` if not using custom validation — GOV.UK says omit native `required` to avoid browser bubbles).

---

## 5. Field length as affordance

- **Size the field to the expected input** — width signals what's expected. NN/g: 19 chars covered 99.9% of city names in their sample — [NN/g Top 10](https://www.nngroup.com/articles/web-form-design/).
- Apple HIG: "match the size of a text field to the quantity of anticipated text… helps people visually gauge the amount of information to provide." Use consistent widths per group — [HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).
- Baymard (Holst 2010): three classes — fixed length (birth year, CVC → exact width), variable with typical average (email → shared default), variable with unusual average — [Baymard – Matching user expectations](https://baymard.com/blog/form-field-usability-matching-user-expectations).
- GOV.UK width classes: `--width-2` (DD/MM), `--width-4` (YYYY), `--width-10` (postcode/phone), `--width-20` etc. — [GOV.UK Text input](https://design-system.service.gov.uk/components/text-input/).
- Search box: **≥27 characters** wide (avg query 14.5 chars) — [NN/g Magnifying glass icon](https://www.nngroup.com/articles/magnifying-glass-icon/), [USWDS Search](https://designsystem.digital.gov/components/search/).
- Anti-pattern: every input 100% wide on desktop (ZIP field 600px wide; CVC field as wide as address).
- Mobile: full width is fine for long fields; still shrink fixed-length fields (CVC, ZIP, MM/YY) so they read as short.

---

## 6. Input masks & formatting

- **Baymard**: **64%** of sites don't use input masks, or use them incorrectly, for restricted inputs like phone — [Baymard – Input masking](https://baymard.com/blog/input-masking-form-field). Masks "must work flawlessly to avoid doing more harm than good". Don't reuse a US mask ("(315) 415-9999") across countries.
- **Card numbers**: auto-format with spaces as user types (4-4-4-4; Amex 4-6-5; up to 19 digits); **15%** of sites don't — unformatted 16-digit strings cause transposition errors and users typing their own spaces → errors — [Baymard – Credit card auto-format spaces](https://baymard.com/blog/credit-card-field-auto-format-spaces). Detect card type from number, don't ask for it ([Baymard payment method](https://baymard.com/blog/payment-method-selection)).
- **Live Luhn check** (Wayfair) let a user catch transposed digits before Continue — [Baymard inline validation](https://baymard.com/blog/inline-form-validation).
- **Mask pitfalls**: caret jumps to end on mid-string edit; paste of "+1 (555) 123-4567" doubled up/rejected; mask characters typed by user rejected; backspace stuck on a literal; masks on name/email (never).
- **GOV.UK/web.dev**: accept spaces/hyphens and strip server-side rather than enforce; use **one input** for card/phone (not 4 boxes) — [web.dev Autofill](https://web.dev/learn/forms/autofill).
- Prefer **formatting on blur / lenient parsing** over hard keystroke masks for free-ish formats (phone international). Hard masks OK for fixed formats (card, MM/YY expiry, US SSN).

---

## 7. Autocomplete / autofill

### Rules
1. Every personal-data field gets a correct `autocomplete` token. Required by **WCAG 1.3.5 Identify Input Purpose (AA)** — [Understanding 1.3.5](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html); GOV.UK notes DOB must use `bday-day/bday-month/bday-year` to meet it ([Date input](https://design-system.service.gov.uk/components/date-input/)).
2. Common tokens ([MDN autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete), [web.dev](https://web.dev/learn/forms/autofill)): `name`, `given-name`, `family-name`, `email`, `tel`, `organization`, `street-address`, `address-line1`, `address-line2`, `address-level2` (city), `address-level1` (state), `postal-code`, `country`, `cc-name`, `cc-number`, `cc-exp`, `cc-exp-month`, `cc-exp-year`, `cc-csc`, `bday`, `username`, `current-password`, `new-password`, `one-time-code`.
3. Section prefixes: `shipping postal-code`, `billing street-address`.
4. `new-password` on sign-up (browser offers generated password); `current-password` on sign-in; different `name`/`id` between sign-up and sign-in forms — [web.dev Sign-up form best practices](https://web.dev/articles/sign-up-form-best-practices).
5. Use one input per value (card number single field; native `<select>` for expiry if not text) or autofill breaks.
6. `autocomplete="off"` only for genuinely one-off values; password managers ignore it anyway.
7. Don't ask for data twice (no "confirm email") — send a confirmation code instead (web.dev). WCAG **3.3.7 Redundant Entry (A)**: info already entered in the same process must be auto-populated or selectable (e.g. "Billing same as shipping" checkbox; keep card number after failed payment) — [Understanding 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html).
8. Address lookup (postcode → address) is the most effective way to reduce address effort (Baymard), but keep a "Enter address manually" escape.

### Stats
- Chrome: autofill users abandon **75% less**, **~35% faster** — [Chrome blog](https://developer.chrome.com/blog/autofill-insights-2024).
- ~1/3 of guest checkouts use autofill; up to **41%** higher checkout completion (Shopify, via [Chrome docs](https://developer.chrome.com/docs/identity/autofill)).
- eBay: only Android/Chrome fully implements the spec tokens — [eBay Autofill deep dive](https://innovation.ebayinc.com/stories/autofill-deep-dive/).

### Platform
- **iOS Safari**: AutoFill from Contacts + iCloud Keychain; `one-time-code` surfaces the SMS code above keyboard (Safari 14+).
- **Android Chrome**: Google autofill, WebOTP API for SMS codes.
- **Desktop**: browser dropdown under field; password managers (1Password, Bitwarden) key off `autocomplete` + `type`.

---

## 8. inputmode, type & mobile keyboards

### Rules
| Data | Markup | Keyboard |
|---|---|---|
| Email | `type="email" autocomplete="email" autocapitalize="off" spellcheck="false"` | @ and . keys |
| Phone | `type="tel" autocomplete="tel"` | phone keypad |
| Card number, OTP, ZIP (US), PIN | `type="text" inputmode="numeric" autocomplete="cc-number"` | 0–9 pad |
| Money/quantity with decimals | `type="text" inputmode="decimal"` | digits + locale separator |
| URL | `type="url"` | `/` and `.com` |
| Search | `type="search" enterkeyhint="search"` | Return labelled "Search"/"Go" |
| Name | `autocapitalize="words" autocomplete="name"` | caps on first letter |
| Username/code | `autocapitalize="none" autocorrect="off" spellcheck="false"` | no autocorrect mangling |

- MDN `inputmode` values: `none`, `text`, `decimal`, `numeric`, `tel`, `search`, `email`, `url`; inputmode does **not** enforce validity — [MDN inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode). `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` — [MDN enterkeyhint](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/enterkeyhint).
- **Don't use `type="number"` for codes/IDs/cards**. GOV.UK switched to `type="text" inputmode="numeric"` because: Dragon can't dictate into it; NVDA announces unlabeled spin buttons; large values rounded / turned into exponent notation; Chrome silently drops letters; scroll wheel changes value (dangerous on passport numbers). Spec: number is "not appropriate for input that happens to only consist of numbers but isn't strictly speaking a number" — [GOV.UK tech blog](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/).
- Baymard (2015): **54%** of mobile sites fail to invoke optimised keyboards for phone, ZIP or card; numeric keypad keys are **521% larger** than the QWERTY number row on iPhone 6S → fewer typos — [Baymard Mobile touch keyboards](https://baymard.com/blog/mobile-touch-keyboards), [demo lab](https://baymard.com/labs/touch-keyboard-types).
- Apple HIG: "display the keyboard that's appropriate for the type of content people are entering" — [HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).

### Platform differences
- **iOS**: `inputmode="numeric"` → large digit pad (no decimal, no minus). `decimal` → pad with "." or ",". `tel` → pad with + * #. iOS also shows QuickType bar (autofill suggestions, OTP). Inputs <16px trigger zoom.
- **Android (Gboard)**: `numeric` → numeric pad with some symbols; minus key may appear. Samsung keyboard varies.
- **Desktop**: no visible difference, but `type="email"`/`url` still give built-in validation; `type="number"` adds spinners + scroll-wheel hazard.
- UK/CA postcodes are alphanumeric → do NOT use numeric keyboard for "postal code" internationally; only US ZIP.

---

## 9. Date pickers

### Rules
1. **Memorable / known dates** (birth date, passport issue): **three text fields (Day / Month / Year)** or one typed field — never a calendar. GOV.UK: Date input for dates users "already know, or can look up without using a calendar" — [GOV.UK Date input](https://design-system.service.gov.uk/components/date-input/), [GOV.UK Dates pattern](https://design-system.service.gov.uk/patterns/dates/).
2. **Calendar picker** only when users need to: pick a near-future/recent-past date; know day of week; see dates relative to others (ranges). NN/g: within ~1 year of now — [NN/g Date input](https://www.nngroup.com/articles/date-input/).
3. **Always allow typing** even when a calendar exists. "Never make a calendar control that depends on JavaScript as the only input option" (GOV.UK).
4. **No D/M/Y dropdowns** — "We advise against using this pattern" (NN/g): 3 opens + long scroll (year list of 100).
5. Accept any separator, no leading zeros required; parse "9-3-17".
6. International: label fields Day/Month/Year explicitly; spell months in pickers; example with day ≥13 and month ≤9 ("27 3 2007") to show order unambiguously (GOV.UK).
7. Ranges: disable impossible dates (return before departure); keep calendar layout stable after first click (Southwest shifted it → slip errors).
8. Few valid dates (delivery slots): show a list of ≤~10 options with disabled unavailable ones.
9. Mark "Today".
10. Widths: Day/Month 2ch, Year 4ch; `inputmode="numeric"`; `autocomplete="bday-day|bday-month|bday-year"`.

### Platform differences
- **iOS Safari `<input type="date">`**: since iOS 14 shows a compact button that opens an inline calendar popover (month/year header taps into wheels). Selecting 1987 = tap header → spin year wheel ~40 years → choose month → choose day. Native, accessible, but slow for distant dates; display format follows device locale and can't be styled.
- **Apple HIG UIDatePicker styles**: **Compact** (button → modal calendar; "Use a compact date picker when space is constrained"), **Inline** (calendar view in layout), **Wheels** (scrolling wheels; also supports keyboard entry), **Automatic**. Modes: Date, Time, Date and time, Countdown. Minute interval can be coarsened (0/15/30/45). "Avoid switching views to show a picker" — show in context. Values/order depend on locale — [Apple HIG Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers).
- **Android Chrome**: `type="date"` opens Material date-picker dialog (calendar; year list tap; pencil icon to switch to text entry). Material 3 date pickers: docked (desktop), modal, modal input (text) — [M3 Date pickers](https://m3.material.io/components/date-pickers/overview).
- **Desktop Chrome/Edge/Firefox/Safari**: `type="date"` = segmented text field (mm/dd/yyyy per locale) + calendar popover; typing works. Format locale-bound, cannot show custom format.
- **macOS HIG**: textual (stepper field) vs graphical (calendar/clock) date pickers.

### Anti-patterns
- Birthdate via calendar that starts on today's month → 400+ "previous month" clicks or hidden year-jump.
- Three `<select>`s (Day 1–31, Month, Year 1900–2026).
- Read-only text field that only opens a JS calendar (no typing, no keyboard).
- Ambiguous "01/02/03".

---

## 10. Choice controls: select vs radio vs segmented vs combobox vs checkbox

### Thresholds (rules of thumb; no single canonical number)
| Options | Control |
|---|---|
| 2 (on/off, applies immediately) | Toggle switch |
| 2 (on/off, part of a form) | Single checkbox |
| 2–5/6, mutually exclusive, needs comparison | **Radio buttons** (vertical) |
| 2–5 view/mode switches (filter, range) | **Segmented control** (≤5 on iPhone, 5–7 wide) |
| ~7–15 well-known, predictable order | Native `<select>` acceptable |
| 15+ / long known lists (country, state, timezone, assignee) | **Combobox / autocomplete** (type-to-filter) |
| Multi-select few | Checkboxes |
| Multi-select many | Multi-select combobox with chips |

### Evidence
- NN/g: "Use radio buttons instead of drop-downs for two or three options" — [NN/g Top 10](https://www.nngroup.com/articles/web-form-design/). Long dropdowns: can't see all choices; steering law; faster to type "NY" — [NN/g Drop-down menus](https://www.nngroup.com/articles/drop-down-menus/).
- Baymard: radios for few options ("doesn't require users to open the drop-down just to scan the options"); country → text field + autocomplete "greatly speed[s] up the country-selection process"; don't fixate on exact numbers — [Baymard Drop-down usability](https://baymard.com/blog/drop-down-usability).
- GOV.UK Select: "should only be used as a last resort". Research: users couldn't close it, tried to type into it, confused focused vs selected item, tried to pinch-zoom options, didn't realise they could scroll — [GOV.UK Select](https://design-system.service.gov.uk/components/select/). Accessible combobox: [GOV.UK accessible-autocomplete](https://github.com/alphagov/accessible-autocomplete).
- Radios: GOV.UK — **don't pre-select** in questions (users miss question); alphabetical default ordering; inline only for 2 short options; include "None of the above"/"I do not know"; "or" divider for exclusive option — [GOV.UK Radios](https://design-system.service.gov.uk/components/radios/). NN/g contrasts: "Always offer a default selection for radio button lists" (settings context) — [NN/g Checkboxes vs radio](https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/). Reconcile: **settings → default; questions/consent → no default.**
- Checkbox labels: positive & active wording, no negations ("Don't send me email") — NN/g.
- Apple HIG Segmented: "no more than about five to seven segments in a wide interface and no more than about five segments on iPhone"; equal width; nouns; text *or* icons, not both; don't mix actions and selection — [HIG Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls).
- Apple HIG Pickers: for short lists use a pull-down button; for very large sets use a list/table with index — [HIG Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers).
- Baymard size selection: use buttons not dropdowns for apparel sizes — [Baymard](https://baymard.com/blog/use-buttons-for-size-selection).

### Platform
- **iOS Safari `<select>`**: opens wheel picker (≤iOS 15) / popover menu list (iOS 16+ for short lists) — fine for short lists, painful for 200 countries (no type-to-filter).
- **Android Chrome `<select>`**: full-screen/modal radio list dialog.
- **Desktop**: native select supports type-ahead (first letters) — but undiscoverable.

---

## 11. Multi-step wizards vs single page

- **One thing per page** (GOV.UK, Silver): start with one question per page, merge only when research says so. Question page = back link + heading (label as h1) + Continue button (left-aligned, "Continue" not "Next"). Don't break browser back. Ask each thing only once; carry forward — [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages/), [Silver – End with one thing per page](https://adam-silver-2.kit.com/posts/end-with-one-thing-per-page).
- Case study: Boots.com accordion one-page checkout → separate pages: substantial conversion gain (unrecorded); Just Eat estimated **+2 million orders/year** (modelled) — [Smashing – One thing per page](https://www.smashingmagazine.com/2017/05/better-form-design-one-thing-per-page/).
- Progress indicators: GOV.UK Carer's Allowance removed a 12-step indicator with **no effect** on completion rate or time; only add if research shows a need.
- **NN/g Wizards** — [Wizards: definition and design recommendations](https://www.nngroup.com/articles/wizards/): use for novices/infrequent tasks; offer faster path for frequent users; show steps + current + completed; strict order where dependent; explicit Back/Next with specific labels; **save & resume** for complex wizards; each step self-sufficient; help panel beside, not overlay; downsides = interaction cost, hard to compare across steps, not interruptible, modal blocks context.
- Wroblewski: "Provide people with a single path to completion"; primary (Save/Continue/Submit) vs secondary (Cancel/Back/Reset) visually distinct; avoid secondary where possible; align primary with fields — [LukeW Web Form Design PDF](https://static.lukew.com/WebForms_LukeW_101209.pdf).
- NN/g: no Reset/Clear buttons — [NN/g Top 10](https://www.nngroup.com/articles/web-form-design/).
- Complex apps: settings pages = single page, sectioned, with one Save (or autosave); create flows with branching = wizard/stepper; review page with "Change" links (GOV.UK check-answers) before irreversible submit (WCAG 3.3.4).

---

## 12. Save, autosave & unsaved-changes guards

- **Primer (GitHub)** — [Saving pattern](https://primer.style/ui-patterns/saving):
  - "never mix save patterns in a single form".
  - Explicit save for declarative controls (text inputs, checkbox/radio groups, native selects); automatic save for imperative controls (toggle switches, segmented controls, non-native single-select menus).
  - One save button per form/page; bottom-left with Cancel to its right (page), bottom-right in dialogs; next to the input for inline edit.
  - "Always keep the save button enabled" even when unchanged/invalid.
  - `beforeunload` for leave-with-unsaved-changes; browsers force a generic message.
  - On failure: keep data, show feedback.
- **Grafana Saga** — autosave only for low-impact areas, confirm with inline toast; **don't autosave changes that affect other users** (org settings, shared dashboards); warn on navigate-away with unsaved changes — [Grafana Save pattern](https://grafana.com/developers/saga/patterns/save/).
- **SAP** — avoid "save changes?" dialog if autosave exists — [SAP Save changes dialog](https://www.sap.com/design-system/btp/patterns/dialogs-pre-horizon/save-changes-dialog/usage).
- Dialog choices should be distinct verbs: **Keep editing / Discard changes / Save** (not OK/Cancel); excessive warnings train dismissal — [screensdesign](https://screensdesign.com/articles/mobile-app-unsaved-changes-dialog-ux/).
- Autosave status needs a real timestamp ("Saved 2 min ago") + failure state ("Couldn't save — retrying… / Offline, changes stored locally").
- Multi-user: autosave + presence + conflict detection ("Dana changed this field 1 min ago — Keep mine / Use theirs").
- NN/g Wizards: support save & resume for long flows.
- WCAG 2.2.5 / time limits: warn before session timeout, let users extend; never wipe entries on timeout ([WAI forms tutorial](https://www.w3.org/WAI/tutorials/forms/)).
- Platform: iOS sheets — swipe-down on a dirty sheet should show "Discard Changes / Keep Editing" action sheet (UIKit `isModalInPresentation` + `presentationControllerDidAttemptToDismiss`) — [Apple HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets). Android: system back on dirty form → dialog.

---

## 13. Password fields

### Rules
1. **Show/hide toggle** (button "Show"/"Hide" or `aria-pressed`), masked by default on shared-device contexts — Silver. Wroblewski went further (Polar): show by default with Hide.
2. **No confirm-password field** — "it's better to let users reveal their password" (Silver). WCAG 3.3.7 allows confirmation for security but it's not required.
3. **State rules up front**, above the field (keyboard covers below), as a checklist that ticks live — positive framing.
4. **Don't block paste**; don't break password managers — WCAG **3.3.8 Accessible Authentication (AA)**: failures include blocking paste, asking for 1st/3rd/5th characters, split OTP boxes that reject paste, scripts that block autofill — [Understanding 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html).
5. `autocomplete="new-password"` (sign-up) / `current-password` (sign-in) / `one-time-code` (OTP).
6. Don't reject strong generated passwords with arbitrary composition rules; check against breach lists (HIBP); follow NIST (length > composition, no forced rotation) — [web.dev Sign-up](https://web.dev/articles/sign-up-form-best-practices), [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html).
7. Consider passphrases (≥16 chars) — Silver.

### Stats
- Baymard: **82%** of e-commerce sites have very complex password requirements (another edition: 65%); up to **19%** checkout abandonment among existing users solely due to password reset — [Baymard password requirements](https://baymard.com/blog/password-requirements-and-password-reset).
- Wroblewski (citing sources): ~82% of people have forgotten a password; **75%** who need password recovery during checkout don't complete the purchase; Nielsen: "Masking passwords doesn't even increase security, but it does cost you business due to login failures." — [LukeW – Showing passwords on log-in screens](https://www.lukew.com/ff/entry.asp?1653).

### Platform
- iOS: Strong Password suggestion (yellow field) via `new-password`; iCloud Keychain AutoFill.
- Android: Google Password Manager; `autocomplete` hints.
- Desktop: Edge has native reveal (`::-ms-reveal` — suppress if you add your own, Silver).

---

## 14. Search inputs

- Visible open text field, not icon-only (NN/g recommends against icon-only); ≥27 chars wide — [NN/g Magnifying glass](https://www.nngroup.com/articles/magnifying-glass-icon/), [NN/g Search visible & simple](https://www.nngroup.com/articles/search-visible-and-simple/).
- `type="search"` + `enterkeyhint="search"` + `role="search"` landmark; clear (×) button; keep query in box on results page (WCAG 3.3.7 example).
- Autocomplete suggestions: Baymard — **80%** of sites have search autocomplete, only **19%** get all details right; recommend ≤~10 suggestions, highlight the *completion* not the typed part, keyboard navigable, no scrollbar — [Baymard Autocomplete design](https://baymard.com/blog/autocomplete-design).
- In-app (complex multi-user): ⌘K / `/` shortcut to focus; scope chip ("in: Project X"); recent searches; debounce ~150–300 ms; show "Searching…" state; typo tolerance.

---

## 15. Disabled submit buttons

### Why bad
- No feedback — user must hunt for the reason (Silver).
- Fixing one of several errors leaves it disabled → "may cause users to think they didn't fix it".
- Low contrast (exempt from WCAG contrast, so often unreadable).
- **Not focusable** → keyboard & screen-reader users can't discover it or its reason.
- Users click it anyway; enabling change happens off-screen.
— [Adam Silver – Problem with disabled buttons](https://adamsilver.io/blog/the-problem-with-disabled-buttons-and-what-to-do-instead/); Smashing cites "nearly 100% abandonment" in a case — [Smashing live validation](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/), [Smashing – Usability pitfalls of disabled buttons](https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/).
- Primer: "Always keep the save button enabled" — [Primer Saving](https://primer.style/ui-patterns/saving).

### Instead
1. Keep enabled; on click run validation → error summary + inline errors + focus to summary.
2. If you must signal unavailability (e.g. permissions), use `aria-disabled="true"` (stays focusable) + visible reason text / tooltip — [USWDS](https://designsystem.digital.gov/components/button/), [CSS-Tricks – Making disabled buttons more inclusive](https://css-tricks.com/making-disabled-buttons-more-inclusive/).
3. Prevent double-submit with a **loading state** ("Saving…" + spinner, button busy) — this is the legit short-lived disable.
4. Counterpoint: Adrian Roselli — blanket rule too broad; warnings mainly concern submit buttons — [Roselli – Don't disable form controls](https://adrianroselli.com/2024/02/dont-disable-form-controls.html).

---

## 16. Toggles vs checkboxes (immediate vs deferred apply)

- NN/g: "Toggle switches should take immediate effect"; if not possible use checkbox/radio; **don't mix toggles in a form with a Save button**; label describes the ON state; test by appending "on/off"; visible state change beyond colour; avoid single "Off" descriptor that reads as label — [NN/g Toggle switch guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/).
  - Don't: United iOS toggle with no visible result; Chase app inconsistent toggles/radios → users unsure if saved.
- Apple HIG: iOS switch "only in a list row"; don't rely on colour alone; macOS: prefer checkbox for hierarchy, "don't replace a checkbox with a switch"; switches for emphasized settings — [HIG Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles).
- Primer: toggle = imperative = autosave.
- NN/g checkboxes: if a checkbox label can't describe both states clearly, use two radios — [NN/g Checkboxes vs radio](https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/).
- Opt-in consent: unchecked by default (NN/g; also GDPR).
- Multi-user: immediate toggles that affect others (e.g. "Require 2FA for all members") need confirmation + undo/toast, and an audit trail.

---

## 17. Inline editing in apps (tables, detail pages)

- Signal editability: pencil on hover + persistent subtle affordance (hover is absent on touch) — [Cloudscape Inline edit](https://cloudscape.design/patterns/resource-management/edit/inline-edit/).
- Whole value is the click target, not just pencil; Tab to focus, Enter/Space to edit, Esc cancels, Enter saves — [Iterable Aurora](https://aurora.iterable.com/latest/patterns/inline-editing-EW5rvZvh), [Atlassian inline edit](https://developer.atlassian.com/platform/forge/ui-kit/components/inline-edit/).
- Explicit ✓ / ✕ confirm/cancel; submit only on confirm; success tick persists until next edit (Cloudscape). PatternFly: one row at a time with Save/Cancel — [PatternFly Inline edit](https://www.patternfly.org/components/inline-edit/design-guidelines).
- If table sorted by that column, unsort so the edited row doesn't jump away (Cloudscape).
- Validate in context, error next to the input.
- Accessibility: AT can't discover hidden inline-edit → provide explicit "Edit" button / alternative page (Designing Web Interfaces, Scott & Neil) — [O'Reilly ch.1](https://www.oreilly.com/library/view/designing-web-interfaces/9780596155353/ch01.html). WCAG 2.1.1 keyboard.
- Multi-user: optimistic update + rollback on failure; show conflicts if someone else edited; lock indicator ("Sam is editing").
- Mobile: no hover → tap row opens edit sheet rather than cell editing.

---

## 18. File upload / drag-drop

- Ask for uploads only when critical; let users reuse a file already uploaded in the journey — [GOV.UK File upload](https://design-system.service.gov.uk/components/file-upload/).
- **Drag-and-drop must not be the only way** — always a "Choose file" button (WCAG 2.2 **2.5.7 Dragging Movements**). Improved GOV.UK component: larger, always-visible drop zone that reacts on drag-over.
- DWP research: drop zones that appear only during drag leave users guessing — [DWP file upload research](https://design-system.dwp.gov.uk/research/file-upload/discoverable).
- Mobile: no drag-drop; say "Choose file" / "Take photo"; `accept="image/*" capture` opens camera (iOS/Android sheet: Photo Library / Take Photo / Choose File) — [Queensland Health DS](https://www.design-system.health.qld.gov.au/components/file-upload).
- State limits **before** upload (types, max size, count); per-file progress, cancel, retry, remove; specific errors (GOV.UK list above); table with per-file status for dense UIs (Visa) — [Visa file upload a11y](https://design.visa.com/patterns/file-upload/accessibility/).
- Don't make users re-upload after a validation error elsewhere (WCAG 3.3.7; NSW DS) — [NSW Design System](https://designsystem.nsw.gov.au/components/file-upload/index.html).
- [GOV.UK Design notes – tips for uploading things](https://designnotes.blog.gov.uk/2017/02/14/some-design-tips-for-uploading-things).

---

## 19. Rich text

- Prefer plain textarea + Markdown or a minimal toolbar for comments; full WYSIWYG only where formatting matters.
- Must-haves: keyboard shortcuts (⌘B/⌘I/⌘K), toolbar buttons with `aria-pressed`, paste cleanup (strip Word styles; "paste as plain text" ⌘⇧V), link dialog with URL validation, undo history, autosave drafts, character count if limit — [GOV.UK Character count](https://design-system.service.gov.uk/components/character-count/) (count down "You have 20 characters remaining", only announce periodically to AT).
- Textarea: size to expected length (rows = expected lines); auto-grow; don't cap without telling.
- Mobile: toolbars above keyboard (iOS input accessory view); floating selection toolbar.
- Multi-user: @mentions combobox, presence cursors, conflict-free (CRDT) merge.

---

## 20. Platform cheat sheet

| Concern | Desktop web | iOS (Safari / native) | Android (Chrome / native) |
|---|---|---|---|
| Labels | Top; left only for long settings | Grouped rows label-left/value-right in Settings-style; top labels on web | Material floating labels native; keep visible |
| Keyboard | n/a; Enter submits | `inputmode` keypads; <16px zoom; QuickType autofill & OTP | Gboard layouts; WebOTP |
| Date | `type=date` segmented + popover | compact → calendar popover; wheels for time | Material dialog with text-entry switch |
| Select | dropdown w/ type-ahead | wheel/popover menu, no filter | modal radio dialog |
| Toggle | checkbox in forms, switch for instant | switch only in list rows; instant | switch instant |
| Unsaved | `beforeunload` + in-app dialog | sheet swipe-down → "Discard Changes" action sheet | back → dialog |
| Upload | drag-drop + button | Photo Library / Take Photo / Files sheet | system picker / camera |

---

## Sources

### Books / authors
- Luke Wroblewski – *Web Form Design: Filling in the Blanks* (Rosenfeld, 2008); slides: https://static.lukew.com/WebForms_LukeW_101209.pdf
- LukeW – Top, Right or Left Aligned Form Labels: https://lukew.com/ff/entry.asp?504
- LukeW – Showing Passwords on Log-In Screens: https://www.lukew.com/ff/entry.asp?1653
- Wroblewski & Etre – Inline Validation in Web Forms (A List Apart): https://alistapart.com/article/inline-validation-in-web-forms/
- Adam Silver – *Form Design Patterns* (Smashing, 2018); excerpt: https://www.smashingmagazine.com/2018/10/form-design-patterns-excerpt-a-registration-form/
- Adam Silver – The problem with disabled buttons: https://adamsilver.io/blog/the-problem-with-disabled-buttons-and-what-to-do-instead/
- Adam Silver – End with one thing per page: https://adam-silver-2.kit.com/posts/end-with-one-thing-per-page
- Smashing – Better Form Design: One Thing Per Page: https://www.smashingmagazine.com/2017/05/better-form-design-one-thing-per-page/
- Smashing – Complete guide to live validation UX: https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/
- Smashing – Usability pitfalls of disabled buttons: https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/
- Mihael Konjević – Inline validation in forms: https://medium.com/wdstack/inline-validation-in-forms-designing-the-experience-123fb34088ce

### NN/g
- Website Forms Usability: Top 10 Recommendations: https://www.nngroup.com/articles/web-form-design/
- Placeholders in Form Fields Are Harmful: https://www.nngroup.com/articles/form-design-placeholders/
- 10 Design Guidelines for Reporting Errors in Forms: https://www.nngroup.com/articles/errors-forms-design-guidelines/
- Marking Required Fields in Forms: https://www.nngroup.com/articles/required-fields/
- Date-Input Form Fields: https://www.nngroup.com/articles/date-input/
- Drop-Down Menus: https://www.nngroup.com/articles/drop-down-menus/
- Checkboxes vs. Radio Buttons: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/
- Toggle-Switch Guidelines: https://www.nngroup.com/articles/toggle-switch-guidelines/
- Wizards: https://www.nngroup.com/articles/wizards/
- Magnifying-Glass Icon: https://www.nngroup.com/articles/magnifying-glass-icon/
- Search: Visible and Simple: https://www.nngroup.com/articles/search-visible-and-simple/

### Baymard
- Inline form validation: https://baymard.com/blog/inline-form-validation
- Required & optional fields: https://baymard.com/blog/required-optional-form-fields
- Input masking: https://baymard.com/blog/input-masking-form-field
- Credit card auto-format spaces: https://baymard.com/blog/credit-card-field-auto-format-spaces
- Mobile touch keyboards: https://baymard.com/blog/mobile-touch-keyboards ; lab: https://baymard.com/labs/touch-keyboard-types
- Drop-down usability: https://baymard.com/blog/drop-down-usability
- Password requirements & reset: https://baymard.com/blog/password-requirements-and-password-reset
- Current state of checkout UX: https://baymard.com/blog/current-state-of-checkout-ux
- Reduce cart abandonment: https://baymard.com/learn/reduce-cart-abandonment
- Avoid multi-column forms: https://baymard.com/blog/avoid-multi-column-forms
- Form field usability – matching user expectations: https://baymard.com/blog/form-field-usability-matching-user-expectations
- Automatic address lookup: https://baymard.com/blog/automatic-address-lookup
- Autocomplete design: https://baymard.com/blog/autocomplete-design
- Payment method selection: https://baymard.com/blog/payment-method-selection
- Buttons for size selection: https://baymard.com/blog/use-buttons-for-size-selection

### GOV.UK
- Validation: https://design-system.service.gov.uk/patterns/validation/
- Error summary: https://design-system.service.gov.uk/components/error-summary/
- Error message: https://design-system.service.gov.uk/components/error-message/
- Question pages: https://design-system.service.gov.uk/patterns/question-pages/
- Date input: https://design-system.service.gov.uk/components/date-input/
- Dates pattern: https://design-system.service.gov.uk/patterns/dates/
- Select: https://design-system.service.gov.uk/components/select/
- Radios: https://design-system.service.gov.uk/components/radios/
- File upload: https://design-system.service.gov.uk/components/file-upload/
- Text input: https://design-system.service.gov.uk/components/text-input/
- Character count: https://design-system.service.gov.uk/components/character-count/
- Why we changed the input type for numbers: https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/
- Tips for uploading things: https://designnotes.blog.gov.uk/2017/02/14/some-design-tips-for-uploading-things
- accessible-autocomplete: https://github.com/alphagov/accessible-autocomplete

### Platform guidelines
- Apple HIG Text fields: https://developer.apple.com/design/human-interface-guidelines/text-fields
- Apple HIG Pickers: https://developer.apple.com/design/human-interface-guidelines/pickers
- Apple HIG Toggles: https://developer.apple.com/design/human-interface-guidelines/toggles
- Apple HIG Segmented controls: https://developer.apple.com/design/human-interface-guidelines/segmented-controls
- Apple HIG Sheets: https://developer.apple.com/design/human-interface-guidelines/sheets
- Material 3 Text fields: https://m3.material.io/components/text-fields/guidelines
- Material 3 Date pickers: https://m3.material.io/components/date-pickers/overview
- Material 2 Text fields: https://m2.material.io/components/text-fields
- Material Web text field docs: https://github.com/material-components/material-web/blob/main/docs/components/text-field.md

### Web platform / accessibility
- web.dev Sign-up form best practices: https://web.dev/articles/sign-up-form-best-practices
- web.dev Learn Forms – Autofill: https://web.dev/learn/forms/autofill
- Chrome – Autofill in action (2024): https://developer.chrome.com/blog/autofill-insights-2024
- Chrome – Autofill docs: https://developer.chrome.com/docs/identity/autofill
- eBay – Autofill on browsers deep dive: https://innovation.ebayinc.com/stories/autofill-deep-dive/
- MDN inputmode: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode
- MDN enterkeyhint: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/enterkeyhint
- MDN autocomplete: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete
- W3C WAI Forms tutorial: https://www.w3.org/WAI/tutorials/forms/
- WCAG 1.3.5 Identify Input Purpose: https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html
- WCAG 3.3.1 Error Identification: https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html
- WCAG 3.3.3 Error Suggestion: https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html
- WCAG 3.3.4 Error Prevention: https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html
- WCAG 3.3.7 Redundant Entry: https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html
- WCAG 3.3.8 Accessible Authentication: https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html
- NIST SP 800-63B: https://pages.nist.gov/800-63-4/sp800-63b.html
- iOS input zoom: https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing ; https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/

### Design systems (save / inline edit / upload / disabled)
- Primer Saving: https://primer.style/ui-patterns/saving
- Grafana Saga Save: https://grafana.com/developers/saga/patterns/save/
- SAP Save changes dialog: https://www.sap.com/design-system/btp/patterns/dialogs-pre-horizon/save-changes-dialog/usage
- Unsaved changes dialog UX: https://screensdesign.com/articles/mobile-app-unsaved-changes-dialog-ux/
- Cloudscape Inline edit: https://cloudscape.design/patterns/resource-management/edit/inline-edit/
- PatternFly Inline edit: https://www.patternfly.org/components/inline-edit/design-guidelines
- Iterable Aurora inline editing: https://aurora.iterable.com/latest/patterns/inline-editing-EW5rvZvh
- Atlassian Inline edit: https://developer.atlassian.com/platform/forge/ui-kit/components/inline-edit/
- Designing Web Interfaces ch.1 In-Page Editing: https://www.oreilly.com/library/view/designing-web-interfaces/9780596155353/ch01.html
- DWP file upload research: https://design-system.dwp.gov.uk/research/file-upload/discoverable
- Queensland Health file upload: https://www.design-system.health.qld.gov.au/components/file-upload
- NSW file upload: https://designsystem.nsw.gov.au/components/file-upload/index.html
- Visa file upload accessibility: https://design.visa.com/patterns/file-upload/accessibility/
- USWDS Button / Search: https://designsystem.digital.gov/components/button/ ; https://designsystem.digital.gov/components/search/
- CSS-Tricks – Making disabled buttons more inclusive: https://css-tricks.com/making-disabled-buttons-more-inclusive/
- Adrian Roselli – Don't disable form controls: https://adrianroselli.com/2024/02/dont-disable-form-controls.html
