# Forms, Inputs & Validation — Worked Scenarios (14)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Field labels: placeholder vs visible label (`forms-labels`)
**Platform:** all | **Principles:** `recognition-over-recall`, `cognitive-load`, `gestalt-proximity`, `error-prevention` | **Live demo:** `site/src/demos/forms/forms-labels.tsx`

**Problem:** How do you tell users what each field wants, before, during and after they type?

### ✕ Don't — Placeholder text as the only label
A 'Create workspace' card with four borderless inputs whose only labels are light-grey placeholders: 'Workspace name', 'Your work email', 'Team size', 'Billing contact'. The 'Team size' field is pre-styled with placeholder 'e.g. 25' that looks like a real value. Typing into any field makes its placeholder vanish, so after filling three fields and tabbing back you cannot tell which box was 'Your work email' vs 'Billing contact'; on submit, a red border appears on one unlabeled box with the message 'Invalid'.
- ✕ Placeholders disappear on input, forcing users to remember what each field was for; reviewing or fixing answers becomes guesswork.
- ✕ Grey example text ('e.g. 25') is read as a pre-filled default and the field gets skipped (NN/g).
- ✕ Placeholder grey usually fails contrast and some screen readers don't announce it.
- ✕ Autofill can put the wrong data in a field and the user can't verify it because no label remains.

### ✓ Do — Persistent label above, hint between label and field
Same card, but each field has a bold label above it ('Workspace name', 'Work email', 'Team size', 'Billing contact email') and, where needed, a one-line grey hint directly under the label ('Shown to everyone you invite'; 'Approximate number of people, for example 25'). Inputs have visible 1px borders, are empty (no placeholder), and are sized to content: Team size is 6ch wide. Labels stay put while typing, and clicking a label focuses its input.
- ✓ The label is always visible, so users can check and fix answers at any time (recognition over recall).
- ✓ Label + field are read in a single fixation when top-aligned, the fastest layout for familiar data (Wroblewski/Penzo).
- ✓ Hints above the field aren't covered by the on-screen keyboard or autocomplete dropdown.
- ✓ Clickable labels enlarge the hit target, especially for checkboxes and radios.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Top-aligned label** | Default for mobile and most desktop forms with familiar data | Fastest completion and best for localization; costs vertical space. |
| **Left-aligned label** | Long desktop settings/preferences forms with unfamiliar or optional fields | Easy to scan labels and saves height; slower to complete, breaks on narrow screens and long translated labels. |
| **Floating label (Material)** | Android-native or Material-styled apps where vertical space is tight | Better than placeholder-only and keeps a label while typing; small low-contrast label, no room for hints, empty fields still look filled. |

**Sources:** [NN/g – Placeholders in Form Fields Are Harmful](https://www.nngroup.com/articles/form-design-placeholders/) · [LukeW – Top, Right or Left Aligned Form Labels](https://lukew.com/ff/entry.asp?504) · [Adam Silver – Form Design Patterns excerpt (Smashing)](https://www.smashingmagazine.com/2018/10/form-design-patterns-excerpt-a-registration-form/) · [NN/g – Website Forms Usability: Top 10 Recommendations](https://www.nngroup.com/articles/web-form-design/)

---

## When to show inline validation errors (`forms-validation-timing`)
**Platform:** desktop | **Principles:** `feedback`, `error-prevention`, `error-recovery`, `cognitive-load` | **Live demo:** `site/src/demos/forms/forms-validation-timing.tsx`

**Problem:** When should a field tell the user they got it wrong: as they type, when they leave, or on submit?

### ✕ Don't — Errors fire on every keystroke from the first character
An 'Invite teammate' form with 'Email' and 'Role'. Clicking into Email instantly shows a red border and 'Email is required'. Typing 'd' changes it to 'Please enter a valid email address' in red, which stays as the user types 'dana@acme' and only disappears after '.com'. If the user tabs away from a correctly typed field and comes back to fix a typo, the error reappears mid-word.
- ✕ Premature errors punish users before they've had a chance to finish; Baymard participants described it as being 'yelled at'.
- ✕ Keystroke validation made users stop and wait for the message to update, slowing completion (Wroblewski/Etre).
- ✕ 'Before and while' validation produced the highest error rates and lowest satisfaction of all variants tested.
- ✕ Error on focus of an empty field is pure noise; the user hasn't done anything wrong yet.

### ✓ Do — Reward early, punish late
Same form. Typing 'dana@acme' shows nothing. Tabbing out of the field with an incomplete address shows, below the label, a red icon and 'Enter an email address in the correct format, like name@example.com'. As soon as the user returns and types '.com', the error clears on that keystroke (no need to blur). Empty fields are only flagged when 'Send invite' is pressed, which also shows an error summary at the top listing each problem as a link.
- ✓ On-blur validation was 7–10 s faster than keystroke variants and inline validation overall gave +22% success, −22% errors, −42% time (Wroblewski/Etre).
- ✓ Clearing the error the moment it's fixed rewards the correction and avoids stale messages (Baymard: L.L. Bean's stale mismatch error was 'highly misleading').
- ✓ Leaving empty-required checks to submit avoids flagging fields users skipped intentionally or are coming back to.
- ✓ Submit-time summary catches anything missed and moves focus for keyboard/screen-reader users.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Blur to show, keystroke to clear (reward early, punish late)** | Most app and checkout forms with several fields | Best balance of speed and calm; more state logic, tricky with dependent fields. |
| **Submit-only with error summary (GOV.UK)** | Short forms or one-question-per-page flows; audiences with slow typists or heavy assistive tech | Never interrupts and is very robust; errors surface later and need a round trip. |
| **Live while typing, positive framing** | Strict-boundary fields: password rules, username availability, character limits, fixed-length codes once full | Prevents errors on hard fields; distracting if applied to easy fields or shown as red before the user is done. |

**Sources:** [Wroblewski – Inline Validation in Web Forms (A List Apart)](https://alistapart.com/article/inline-validation-in-web-forms/) · [Baymard – Usability Testing of Inline Form Validation](https://baymard.com/blog/inline-form-validation) · [Smashing – A Complete Guide to Live Validation UX](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/) · [GOV.UK – Validation pattern](https://design-system.service.gov.uk/patterns/validation/) · [NN/g – 10 Design Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/)

---

## Writing and placing error messages (`forms-error-messages`)
**Platform:** all | **Principles:** `error-recovery`, `visibility-of-system-status`, `match-real-world`, `recognition-over-recall` | **Live demo:** `site/src/demos/forms/forms-error-messages.tsx`

**Problem:** After a failed submit, how do users find every problem and know exactly how to fix it?

### ✕ Don't — Generic toast and cleared fields
A 'New project' form (Project name, Project key, Start date, Budget). Pressing 'Create' shows a red toast at the top: 'Error 422: Invalid input. Please try again.' that disappears after 3 seconds. The Budget field is wiped, and Project key gets a red border with no text. Scrolled below the fold, Start date also has a red border nobody sees.
- ✕ The message doesn't say which field or what to do; 'invalid' and error codes add nothing (GOV.UK words to avoid).
- ✕ Auto-dismissing toasts vanish before users can read or act on them.
- ✕ Colour-only marking fails users with colour blindness (WCAG 1.4.1) and gives no fix.
- ✕ Clearing fields forces re-entry and breaks WCAG 3.3.7 Redundant Entry.

### ✓ Do — Error summary + specific inline messages
On 'Create', the page scrolls to a bordered box at the top titled 'There is a problem' with links: 'Project key must be 2 to 10 capital letters, like MKT' and 'Start date must be today or in the future'. Focus moves to the box and the page title becomes 'Error: New project'. Each erroneous field shows the identical message with a warning icon above the input and a thick red left border; all typed values, including Budget, are kept. Clicking a summary link focuses that field.
- ✓ The summary shows the full list of problems at once and links straight to each one (GOV.UK error summary).
- ✓ Messages reuse the label's words and state the fix, so users can correct without guessing.
- ✓ Icon + text + border = redundant cues not reliant on colour.
- ✓ Focus management and 'Error:' title prefix tell screen-reader users immediately.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Error summary + inline messages** | Any form with more than 2–3 fields or below-the-fold content | Most robust and accessible; takes space at top and needs focus management. |
| **Inline messages only** | Short forms that fit in one viewport | Simple; on long forms an off-screen error can be missed. |
| **Scroll-to-and-focus first error** | Mobile forms where a summary pushes content too far | Fast to fix one error; user doesn't learn how many remain. |

**Sources:** [GOV.UK – Error message](https://design-system.service.gov.uk/components/error-message/) · [GOV.UK – Error summary](https://design-system.service.gov.uk/components/error-summary/) · [NN/g – 10 Design Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/) · [W3C – Understanding SC 3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)

---

## Marking required and optional fields (`forms-required-optional`)
**Platform:** all | **Principles:** `error-prevention`, `cognitive-load`, `visibility-of-system-status` | **Live demo:** `site/src/demos/forms/forms-required-optional.tsx`

**Problem:** How do users know which fields they can skip?

### ✕ Don't — 'All fields are required' banner, with silent exceptions
A 'Company profile' form shows small grey text at the top: 'All fields are required.' Fields: Company name, Website, VAT number, Phone, Address line 2. In reality, Website, VAT number and Address line 2 are optional, but nothing marks them. Users who leave Phone blank get an error on submit; users who carefully look up a VAT number waste minutes on a field that wasn't needed.
- ✕ Page-level statements are routinely overlooked in testing (Baymard).
- ✕ When only some fields are marked, 32% of test users hit a validation error on an unmarked required field (Baymard, optional-only marking).
- ✕ Users waste effort on optional data they think is mandatory, or abandon.

### ✓ Do — Required asterisk and explicit '(optional)'
Same form: required labels end with a red asterisk ('Company name *', 'Phone *') and a one-line legend at the top reads '* required'. Optional fields say so in the label in normal weight: 'Website (optional)', 'VAT number (optional)', 'Address line 2 (optional)'. Only 2 optional fields remain because Website was removed as unnecessary.
- ✓ Marking both removes guesswork; only 14% of sites do it, which is why errors are so common (Baymard).
- ✓ Asterisks are compact and widely recognized; '(optional)' in words is unambiguous.
- ✓ Fewer optional fields means less to scan and less to decide (NN/g: keep optional fields to 1–2).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Mark both (* + '(optional)')** | Mixed forms in apps and checkouts | Clearest; slightly more visual noise. |
| **Mark only optional (GOV.UK)** | Nearly every field is required and pages are short (one thing per page) | Clean; unsafe when many fields are optional. |
| **Remove optional fields entirely** | Data can be collected later or derived | Best conversion; product may lose nice-to-have data. |

**Sources:** [Baymard – Mark both required and optional fields](https://baymard.com/blog/required-optional-form-fields) · [NN/g – Marking Required Fields in Forms](https://www.nngroup.com/articles/required-fields/) · [NN/g – Website Forms Usability: Top 10](https://www.nngroup.com/articles/web-form-design/)

---

## Getting the right mobile keyboard (`forms-keyboard-mobile`)
**Platform:** mobile-web | **Principles:** `constraints`, `error-prevention`, `match-real-world` | **Live demo:** `site/src/demos/forms/forms-keyboard-mobile.tsx`

**Problem:** On a phone, how do you make entering numbers, emails and codes fast and error-free?

### ✕ Don't — Full QWERTY for everything, type=number for codes
A mobile 'Payment details' screen. Card number and ZIP are plain type='text', so iOS shows the full QWERTY keyboard and the user must tap '123' first. Email field autocapitalizes ('Dana@acme.com') and autocorrects 'acme' to 'acne'. The 6-digit 'Verification code' uses type='number': it shows spinner arrows on desktop, drops the leading zero of '042913', and scrolling the page over it changes the value. Inputs are 14px, so iOS Safari zooms in on focus and stays zoomed.
- ✕ Wrong keyboards add taps and typos; 54% of mobile sites failed to invoke optimised keyboards for phone, ZIP or card (Baymard).
- ✕ type='number' is for quantities: it mangles codes (leading zeros, exponent notation), confuses screen readers and Dragon, and changes on scroll (GOV.UK).
- ✕ Autocapitalize/autocorrect corrupt emails and usernames silently.
- ✕ Inputs under 16px trigger iOS auto-zoom that disorients users.

### ✓ Do — type + inputmode + autocomplete per field
Same screen: Card number is type='text' inputmode='numeric' autocomplete='cc-number' and shows the big digit pad, auto-grouping '4242 4242 4242 4242'. ZIP uses inputmode='numeric' (US only). Email is type='email' autocapitalize='off' spellcheck='false', showing the @ keyboard. Verification code is inputmode='numeric' autocomplete='one-time-code', so iOS offers the SMS code above the keyboard in one tap. Inputs are 16px, and the last field's return key reads 'Done' (enterkeyhint).
- ✓ The iOS numeric pad's keys are about 521% larger than the QWERTY number row, so there are fewer mistaps (Baymard).
- ✓ Text + inputmode gives the keypad without number-input bugs (GOV.UK recommendation).
- ✓ one-time-code autofill turns a 6-digit transcription into a single tap.
- ✓ 16px text avoids zoom, and enterkeyhint tells users what Return will do.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **type='text' + inputmode='numeric'** | Card numbers, OTPs, PINs, US ZIP, IDs: digits that aren't quantities | Right keypad, no number-input bugs; you must validate digits yourself. |
| **Semantic type (email, tel, url, search)** | Values with a matching HTML type | Keyboard plus built-in semantics; browser validation bubbles are inconsistent (use novalidate). |
| **type='number' / inputmode='decimal'** | True quantities: price, seats, hours | Steppers and decimal keypad; avoid type=number for large values; decimal separator varies by locale. |

**Sources:** [MDN – inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode) · [GOV.UK – Why we changed the input type for numbers](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/) · [Baymard – Mobile touch keyboards](https://baymard.com/blog/mobile-touch-keyboards) · [web.dev – Autofill](https://web.dev/learn/forms/autofill)

---

## Entering a date of birth on iOS (`forms-date-ios`)
**Platform:** ios | **Principles:** `recognition-over-recall`, `constraints`, `match-real-world`, `error-prevention` | **Live demo:** `site/src/demos/forms/forms-date-ios.tsx`

**Problem:** How should users enter a memorable date, like a birth date, on an iPhone?

### ✕ Don't — Calendar picker that opens on today
A 'Verify your identity' screen with a 'Date of birth' row that opens a calendar sheet showing December 2026. To reach 14 March 1987 the user must tap the month/year header, spin a year wheel back ~40 years, pick March, then tap 14. On a custom web calendar without the header shortcut, they tap '<' about 470 times. The field itself is read-only, so typing is impossible.
- ✕ Calendars suit dates near today; for distant dates typing is far faster (NN/g).
- ✕ Users already know their birth date, so a calendar adds browsing to a pure recall task (GOV.UK: date input for dates users already know).
- ✕ A read-only, JS-only calendar blocks keyboard, dictation and autofill users.

### ✓ Do — Three labelled numeric fields
The same screen asks 'What is your date of birth?' with hint 'For example, 27 3 1987' and three inputs labelled Day (2ch), Month (2ch), Year (4ch), each inputmode='numeric' with autocomplete bday-day / bday-month / bday-year. The digit pad appears; QuickType can offer the saved birthday. Typing '14', '3', '1987' takes about 3 seconds. Entering '31' '2' shows 'Date of birth must be a real date' under the hint.
- ✓ Recall + numeric keypad is the fastest path for known dates.
- ✓ Labelled parts remove day/month order ambiguity for international users.
- ✓ bday tokens enable autofill and meet WCAG 1.3.5.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Day / Month / Year text fields** | Memorable or document dates: birth date, passport issue | Fast and unambiguous; needs validation for impossible dates. |
| **Native compact date picker (UIDatePicker / input type=date)** | Dates within about a year of today: due dates, appointments | Familiar and accessible; slow for distant years; locale format fixed. |
| **Wheels picker** | Times, or month+year only, on iOS | Good for small ranges and minute intervals; tedious for long ranges. |

**Sources:** [GOV.UK – Date input](https://design-system.service.gov.uk/components/date-input/) · [GOV.UK – Dates pattern](https://design-system.service.gov.uk/patterns/dates/) · [NN/g – Date-Input Form Fields](https://www.nngroup.com/articles/date-input/) · [Apple HIG – Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)

---

## Picking a near-future date range on desktop (`forms-date-range-desktop`)
**Platform:** desktop | **Principles:** `constraints`, `error-prevention`, `recognition-over-recall`, `visibility-of-system-status` | **Live demo:** `site/src/demos/forms/forms-date-range-desktop.tsx`

**Problem:** How should users pick a sprint or out-of-office range a few weeks out?

### ✕ Don't — Three dropdowns per date
'Out of office' has 'From' and 'To', each built from three selects: Day (1–31), Month (January–December), Year (2020–2035). There's no weekday shown and nothing stops picking a 'To' before 'From'. Choosing 'Fri 19 Dec' means guessing it's a Friday. Saving 'To: 2 Jan 2026' (in the past) succeeds silently.
- ✕ Split dropdowns multiply clicks and scrolling (NN/g advises against).
- ✕ For scheduling, users need weekdays and relative position, which only a calendar shows (GOV.UK).
- ✕ Allowing illogical ranges invites errors that are only caught later.

### ✓ Do — Typeable fields with a two-month range calendar
Two text fields 'From' and 'To' (format hint 'DD/MM/YYYY') each with a calendar button. Opening shows December and January side by side, 'Today' ringed, past dates greyed and disabled. Clicking Fri 19 Dec then Fri 2 Jan fills both fields and shades the range, with the summary '19 Dec – 2 Jan · 11 working days'. Typing '19/12' and Tab also works and updates the calendar.
- ✓ Calendars are best for near dates and ranges where weekdays matter (NN/g, GOV.UK).
- ✓ Disabling impossible dates prevents errors instead of reporting them.
- ✓ Typing remains available for keyboard and power users ('always allow typing').

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Range calendar + typeable inputs** | Bookings, OOO, sprints, reports within ~12 months | Shows weekdays and context; more complex to build accessibly. |
| **Relative presets ('Next week', 'Last 30 days')** | Analytics filters and common recurring ranges | One-click for common cases; needs a custom fallback. |
| **Short list of valid dates/slots** | Only a few dates are available (delivery slots, ≤~10) | Fastest and error-proof; doesn't scale to open ranges. |

**Sources:** [NN/g – Date-Input Form Fields](https://www.nngroup.com/articles/date-input/) · [GOV.UK – Dates pattern](https://design-system.service.gov.uk/patterns/dates/) · [Material 3 – Date pickers](https://m3.material.io/components/date-pickers/overview)

---

## Choosing between select, radios, segmented and combobox (`forms-choice-control`)
**Platform:** all | **Principles:** `recognition-over-recall`, `cognitive-load`, `constraints` | **Live demo:** `site/src/demos/forms/forms-choice-control.tsx`

**Problem:** Which control should you use for picking one option from a set?

### ✕ Don't — Dropdowns for everything
An 'Invite member' form uses a <select> for 'Role' with three options (Viewer, Editor, Admin), so the options and their meaning are hidden until opened. 'Country' is a <select> of 249 countries; on iOS it opens a spinning wheel with no search, so reaching 'United Kingdom' means a long flick. 'Assignee' is a <select> of 180 teammates sorted by user ID.
- ✕ For 2–3 options, a dropdown hides choices that could be compared at a glance (NN/g: use radios).
- ✕ Long selects can't be scanned in one view, and on mobile they lack type-to-filter; GOV.UK research saw users unable to close them or trying to type into them.
- ✕ Typing 'uni' is much faster than scrolling (NN/g, Baymard country selector).

### ✓ Do — Control matched to option count
Role uses three vertical radios, each with a one-line description: 'Viewer: can comment', 'Editor: can edit pages', 'Admin: can manage billing and members'. Country is a combobox: typing 'uni' filters to 'United Arab Emirates, United Kingdom, United States' and arrow keys + Enter pick. Assignee is a combobox showing avatar + name, with 'Me' and recently used people first.
- ✓ Radios show every option and its consequence without extra clicks.
- ✓ Comboboxes turn recall-by-scrolling into recognition-by-typing for long lists.
- ✓ Surfacing recent and 'Me' options exploits frequency in multi-user apps.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Radio buttons** | 2–6 mutually exclusive options that benefit from comparison | Visible and fast; use vertical space; no default for questions, sensible default for settings. |
| **Segmented control** | 2–5 short peer options that switch a view or mode (iPhone ≤5) | Compact with instant feedback; labels must be short nouns; not for form questions with descriptions. |
| **Combobox / autocomplete** | 15+ options or known values (country, timezone, people, tags) | Scales and supports search; harder to build accessibly (use a tested library). |

**Sources:** [GOV.UK – Select](https://design-system.service.gov.uk/components/select/) · [GOV.UK – Radios](https://design-system.service.gov.uk/components/radios/) · [Baymard – Drop-down usability](https://baymard.com/blog/drop-down-usability) · [NN/g – Drop-Down Menus](https://www.nngroup.com/articles/drop-down-menus/) · [Apple HIG – Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)

---

## Disabled submit buttons (`forms-disabled-submit`)
**Platform:** all | **Principles:** `feedback`, `visibility-of-system-status`, `error-recovery`, `user-control-freedom` | **Live demo:** `site/src/demos/forms/forms-disabled-submit.tsx`

**Problem:** Should the submit button be disabled until the form is valid?

### ✕ Don't — Greyed-out button with no explanation
A 'Create API key' form: Key name, Expiry (select), Scopes (checkboxes). The 'Create key' button is light grey (#ccc text on #eee) and does nothing when clicked. The user filled name and expiry but didn't notice scopes need at least one checked. Tab skips the button entirely; a screen reader never announces it. The user clicks repeatedly, then gives up.
- ✕ Gives no feedback about what is missing; users must hunt (Adam Silver).
- ✕ Disabled buttons aren't focusable, so keyboard and screen-reader users can't find them or learn why.
- ✕ Low contrast makes the label unreadable; Smashing cites near-100% abandonment in one case.
- ✕ Fixing one of several problems leaves it disabled, so users think their fix didn't work.

### ✓ Do — Always-enabled button that explains on click
'Create key' is a normal primary button. Clicking it with no scope selected shows an error summary 'There is a problem – Select at least one scope' and the same message above the Scopes group, and focus moves to the summary. After a valid submit, the button shows a spinner and 'Creating…' (aria-busy) for the ~1 s request to prevent double-submits, then the new key appears.
- ✓ Users always get an answer to 'why can't I continue?' (Primer: 'Always keep the save button enabled').
- ✓ Keyboard and AT users can reach the button and hear the result.
- ✓ The only legitimate temporary disable is during submission, shown as a clear busy state.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Enabled button + validation on submit** | Default for every form submit | Most accessible and informative; user only learns of issues after clicking. |
| **aria-disabled + visible reason** | Action unavailable for a non-input reason (permissions, plan limit, pending approval) | Focusable and explains itself; needs JS to block activation and a reason message. |
| **Busy/loading state after submit** | Async submit where double-clicks would duplicate | Prevents duplicates and shows status; must time out or recover on failure. |

**Sources:** [Adam Silver – The problem with disabled buttons](https://adamsilver.io/blog/the-problem-with-disabled-buttons-and-what-to-do-instead/) · [Smashing – Usability Pitfalls of Disabled Buttons](https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/) · [Primer – Saving](https://primer.style/ui-patterns/saving) · [USWDS – Button](https://designsystem.digital.gov/components/button/)

---

## Creating a password (`forms-password`)
**Platform:** all | **Principles:** `error-prevention`, `visibility-of-system-status`, `user-control-freedom`, `feedback` | **Live demo:** `site/src/demos/forms/forms-password.tsx`

**Problem:** How do you help users create a strong password without errors or lockouts?

### ✕ Don't — Hidden rules, confirm field, paste blocked
'Create account' has 'Password' and 'Confirm password', both masked with no reveal. No rules are shown. After submit, a red banner says 'Password must be 8–16 characters, contain 1 uppercase, 1 number, 1 special character (!@#) and no spaces'. A 24-character password generated by the browser is rejected as too long. Pasting into Confirm shows 'Pasting is not allowed'.
- ✕ Rules revealed only after failure force guess-and-retry; 82% of e-commerce sites have very complex rules (Baymard).
- ✕ Rejecting long generated passwords fights password managers (web.dev).
- ✕ Blocking paste fails WCAG 3.3.8 Accessible Authentication.
- ✕ A confirm field doubles typing while masking hides the typo it is meant to catch.

### ✓ Do — Single field, show/hide, rules up front as a live checklist
One 'Password' field with autocomplete='new-password' so Safari/Chrome offer a strong generated password. A 'Show' text button sits inside the right edge and toggles to 'Hide'. Above the field: 'Use 12 or more characters. Longer passphrases are fine.' A checklist below the hint ticks green as rules are met ('✓ 12+ characters', '✓ Not a commonly used password'). Paste and password managers work.
- ✓ Show/hide lets users catch typos without a confirm field (Adam Silver).
- ✓ Rules before typing prevent errors; positive ticks guide rather than scold.
- ✓ Length over composition matches NIST guidance and accepts generated passwords.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Show/hide toggle, masked by default** | Most sign-up and sign-in forms | Balances privacy and accuracy; the button label must be accessible (aria-pressed or Show/Hide text). |
| **Live rule checklist / strength meter** | Sign-up or reset when there are policy constraints | Clear guidance; strength meters can be misleading if not entropy-based. |
| **Passwordless (magic link / passkey)** | Consumer or low-frequency apps, or as a primary option with password fallback | No rules or resets; depends on email delivery or device support. |

**Sources:** [web.dev – Sign-up form best practices](https://web.dev/articles/sign-up-form-best-practices) · [Baymard – Password requirements and password reset](https://baymard.com/blog/password-requirements-and-password-reset) · [W3C – Understanding SC 3.3.8 Accessible Authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) · [LukeW – Showing Passwords on Log-In Screens](https://www.lukew.com/ff/entry.asp?1653) · [Adam Silver – Form Design Patterns excerpt](https://www.smashingmagazine.com/2018/10/form-design-patterns-excerpt-a-registration-form/)

---

## Toggles vs checkboxes in settings (`forms-toggle-vs-checkbox`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `feedback`, `match-real-world`, `gestalt-proximity` | **Live demo:** `site/src/demos/forms/forms-toggle-vs-checkbox.tsx`

**Problem:** Do settings apply immediately or on Save, and does the control make that obvious?

### ✕ Don't — Toggles that need a Save button
'Notification settings' shows switches: 'Email me when mentioned', 'Weekly digest', 'Desktop notifications', plus a 'Save changes' button at the bottom off-screen. Flipping 'Weekly digest' turns it blue, so the user thinks it's done and navigates away; the change is lost. Another page's identical switch saves instantly, so users never know which kind they're facing.
- ✕ Switches imply immediate effect; mixing them with a Save button misleads (NN/g, Primer 'never mix save patterns').
- ✕ Unsaved state is invisible, so changes are silently lost.
- ✕ Inconsistent behaviour across pages left users unsure whether preferences saved (NN/g Chase example).

### ✓ Do — Switches apply instantly with confirmation; checkboxes in deferred forms
Notification switches save on flip: a small inline 'Saved' with a check appears beside the row for 2 s, and on failure the switch reverts with 'Couldn't save – Retry'. A separate 'Email preferences' form that needs Save uses checkboxes ('☐ Product updates', '☐ Weekly digest') with an 'Update preferences' button directly beneath. Labels describe the ON state.
- ✓ The control's form signals its behaviour: switch = now, checkbox = on submit.
- ✓ Inline save confirmation and revert-on-failure keep system status visible.
- ✓ Grouping deferred controls with their button (proximity) makes the commit point obvious.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Switch with instant apply** | Binary system/preference states that can apply immediately | Fast; needs save feedback and undo for impactful or shared settings. |
| **Checkbox inside a submitted form** | Options committed together with other fields | Clear commit point; needs an unsaved-changes guard. |
| **Two radios** | The two states need distinct labels ('Public' / 'Private') | Unambiguous; more space. |

**Sources:** [NN/g – Toggle-Switch Guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/) · [Primer – Saving](https://primer.style/ui-patterns/saving) · [Apple HIG – Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) · [NN/g – Checkboxes vs. Radio Buttons](https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/)

---

## Protecting unsaved work (`forms-unsaved-changes`)
**Platform:** desktop | **Principles:** `user-control-freedom`, `error-prevention`, `visibility-of-system-status` | **Live demo:** `site/src/demos/forms/forms-unsaved-changes.tsx`

**Problem:** What happens when someone edits a long form and then clicks away?

### ✕ Don't — Silent loss of edits
A 'Project settings' page with Description (textarea), Default assignee and Due-date policy, and a Save button at the bottom. The user rewrites a 300-word description, then clicks 'Members' in the sidebar to check a name. The page navigates immediately; returning shows the old description. Nothing indicated the page had unsaved changes.
- ✕ Lost work is among the most damaging errors; nothing warned or recovered.
- ✕ No 'unsaved' indicator meant users couldn't see the system state.
- ✕ Forces redundant re-entry (WCAG 3.3.7).

### ✓ Do — Dirty-state indicator + guard + draft recovery
After the first edit, a sticky footer appears: 'Unsaved changes' with 'Discard' and 'Save changes'. Clicking 'Members' opens a dialog: 'Leave without saving? Your changes to Description will be lost.' with buttons 'Keep editing' (default), 'Discard changes' and 'Save and leave'. Closing the tab triggers the browser's beforeunload prompt, and drafts are kept in local storage with 'Restore unsaved draft from 10:42 AM?' on return.
- ✓ Users see dirty state at all times and can commit from anywhere.
- ✓ Distinct verb buttons ('Keep editing / Discard changes') beat OK/Cancel, which are easy to misread.
- ✓ Draft recovery covers crashes and accidental closes.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Explicit save + navigation guard** | Forms whose changes affect others or must be reviewed (org settings, shared configs) | Deliberate commit; warnings fatigue users if overused. |
| **Autosave with status ('Saved · 10:42')** | Personal, low-risk content: drafts, notes, docs | No lost work; needs version history/undo and visible failure states. |
| **Local draft recovery** | Long free-text entry such as comments, descriptions, tickets | Safety net without server cost; per-device only. |

**Sources:** [Primer – Saving](https://primer.style/ui-patterns/saving) · [Grafana Saga – Save pattern](https://grafana.com/developers/saga/patterns/save/) · [NN/g – Wizards (save and resume)](https://www.nngroup.com/articles/wizards/) · [SAP – Save changes dialog](https://www.sap.com/design-system/btp/patterns/dialogs-pre-horizon/save-changes-dialog/usage)

---

## Inline editing in a data table (`forms-inline-edit`)
**Platform:** desktop | **Principles:** `user-control-freedom`, `feedback`, `visibility-of-system-status`, `error-recovery` | **Live demo:** `site/src/demos/forms/forms-inline-edit.tsx`

**Problem:** How do users quickly change one value in a table row without opening a full form?

### ✕ Don't — Invisible double-click editing that saves on blur
A 'Tasks' table (Title, Assignee, Status, Due). Nothing signals editability; double-clicking a Due cell turns it into a raw text input, and clicking anywhere else saves whatever is there. Typing 'next fri' saves as blank. The table is sorted by Due, so the edited row jumps to the bottom and disappears from view. A simultaneous change by a teammate silently overwrites it.
- ✕ Hidden affordance: users and assistive tech can't discover the feature.
- ✕ Blur-save with no cancel removes user control; accidental clicks commit errors.
- ✕ Re-sorting moves the row away so users can't confirm their change (Cloudscape).
- ✕ Multi-user conflicts are lost without notice.

### ✓ Do — Hover pencil, explicit confirm/cancel, stable row
Hovering a Due cell shows a pencil icon and a subtle background; the whole cell is the target, also reachable by Tab + Enter. Edit mode shows a date input with ✓ and ✕ buttons; Enter saves and Esc cancels. Invalid input shows 'Enter a date like 19/12/2026' under the cell. On save, the cell shows a green check, the sort indicator clears so the row stays in place, and if a teammate changed it meanwhile a notice reads 'Sam changed this to 22 Dec – Keep yours / Use Sam's'.
- ✓ Visible affordance plus keyboard access (Cloudscape, Aurora).
- ✓ Explicit confirm/cancel preserves user control.
- ✓ Row stability and success feedback let users verify the change.
- ✓ Conflict surfacing protects collaborators' work.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Cell-level inline edit** | Frequent single-field changes in tables (status, owner, date) | Fastest; needs careful focus and keyboard handling; avoid for multi-field dependent edits. |
| **Row edit mode with Save/Cancel** | Several related fields per row (PatternFly) | Edits are batched and validated together; one row at a time. |
| **Side panel / drawer form** | Complex records or mobile (no hover) | Room for validation and help; loses table context and takes more clicks. |

**Sources:** [Cloudscape – Inline edit](https://cloudscape.design/patterns/resource-management/edit/inline-edit/) · [PatternFly – Inline edit](https://www.patternfly.org/components/inline-edit/design-guidelines) · [Iterable Aurora – Inline editing](https://aurora.iterable.com/latest/patterns/inline-editing-EW5rvZvh) · [Primer – Saving (inline save placement)](https://primer.style/ui-patterns/saving)

---

## Uploading attachments (`forms-file-upload`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `error-prevention`, `error-recovery`, `user-control-freedom` | **Live demo:** `site/src/demos/forms/forms-file-upload.tsx`

**Problem:** How do users attach files reliably on desktop and phone?

### ✕ Don't — Drag-only zone with no limits or progress
A dashed box says 'Drop files here'. There's no button; on iPhone, tapping does nothing. Limits aren't stated: dropping a 40 MB PDF spins for 30 s, then shows 'Upload failed'. Multiple files show a single spinner with no per-file status, and a later validation error elsewhere on the form clears the uploaded files.
- ✕ Drag-only fails keyboard users and WCAG 2.5.7, and doesn't exist on touch devices.
- ✕ Unstated limits cause avoidable failures; the generic error gives no fix.
- ✕ No per-file progress hides system status.
- ✕ Re-uploading after unrelated errors is redundant entry (WCAG 3.3.7).

### ✓ Do — Button + visible drop zone + per-file status
A persistent drop zone with a 'Choose files' button and text 'or drag files here'; the hint reads 'PDF, PNG or JPG, up to 10 MB each, up to 5 files'. On mobile the zone shrinks to 'Choose files', which opens the system sheet (Photo Library / Take Photo / Choose File). Each file shows as a row with name, size, progress bar, and ✕ to cancel/remove. A 40 MB file shows 'contract.pdf must be smaller than 10 MB' on its own row. Files persist if other fields error.
- ✓ Button-first works for every input method; drag is an enhancement (GOV.UK).
- ✓ Up-front limits prevent errors; specific per-file errors aid recovery.
- ✓ Per-file progress and cancel keep users informed and in control.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Choose-file button + drop zone** | Desktop web forms and attachments | Universal; drop zone needs clear drag-over states. |
| **Native mobile picker / camera capture** | Phones; ID photos, receipts | Uses OS UI and the camera; no drag; HEIC and file-size conversion needed. |
| **Paste / drop into composer** | Chat, comments, rich text in collaborative apps | Fastest for power users; needs inline previews and a fallback button. |

**Sources:** [GOV.UK – File upload](https://design-system.service.gov.uk/components/file-upload/) · [DWP – File upload research](https://design-system.dwp.gov.uk/research/file-upload/discoverable) · [Visa – File upload accessibility](https://design.visa.com/patterns/file-upload/accessibility/) · [W3C – Understanding SC 3.3.7 Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)

---
