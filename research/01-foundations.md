# 01 — Foundations: the underlying theory of interaction design

> Scope: the theory that explains *why* a UI is good or bad, written for a site
> that teaches design for **complex multi-user web apps on desktop and mobile
> browsers**. Every concept has: **definition**, **why it matters**, **good / bad
> UI examples**, and **sources**. Principle ids in `[brackets]` match
> `research/principles.json`.
>
> Researched 2026-12-05. Primary sources fetched/verified: NN/g heuristics,
> lawsofux.com index, Shneiderman's golden rules page, Tognazzini's principles,
> Norman's "Signifiers, not affordances", deceptive.design/types, calmtech.com,
> NN/g on information foraging, progressive disclosure, slips.

---

## Contents

1. [The map: how the theories fit together](#0-the-map)
2. [Don Norman: The Design of Everyday Things](#1-don-norman--the-design-of-everyday-things)
3. [Heuristic sets: Nielsen, Shneiderman, Tognazzini](#2-heuristic-sets)
4. [Laws of UX (psychology-backed laws)](#3-laws-of-ux)
5. [Gestalt principles of perception](#4-gestalt-principles)
6. [Cognition: load, memory, mental models, foraging, GOMS/KLM](#5-cognition)
7. [Design methods & pattern thinking: Cooper, Tidwell, Raskin, Alexander](#6-methods-and-pattern-languages)
8. [Calm technology](#7-calm-technology)
9. [Dark / deceptive patterns (anti-examples)](#8-deceptive-patterns-anti-examples)
10. [Applying the theory to multi-user web apps (desktop + mobile)](#9-applying-to-multi-user-web-apps)
11. [Tensions between principles](#10-tensions-between-principles)
12. [Reading list](#reading-list)

---

## 0. The map

```
                PERCEPTION                COGNITION                   ACTION
            (what can I see?)       (what does it mean?)        (what can I do?)
 ┌──────────────────────────┐ ┌───────────────────────────┐ ┌──────────────────────────┐
 │ Gestalt (grouping)       │ │ Mental / conceptual model │ │ Affordance + signifier   │
 │ Figure/ground, contrast  │ │ Recognition > recall      │ │ Mapping, constraints     │
 │ von Restorff (salience)  │ │ Miller / working memory   │ │ Fitts (motor cost)       │
 │ Aesthetic-usability      │ │ Cognitive load (Sweller)  │ │ Hick (decision cost)     │
 │ Selective attention      │ │ Information scent         │ │ Modes / modelessness     │
 └────────────┬─────────────┘ └─────────────┬─────────────┘ └─────────────┬────────────┘
              └──────── Norman's 7 stages: Goal → Plan → Specify → Perform ┘
                         ↑   (gulf of execution)                  │
                         └─ Compare ← Interpret ← Perceive ←── World/System
                              (gulf of evaluation: FEEDBACK, system status)

 Heuristic sets (Nielsen / Shneiderman / Tog) = checklists that operationalize the above.
 Laws of UX = empirically named effects you can design for or against.
 Deceptive patterns = the same science used AGAINST the user.
```

Rule of thumb for the site: **every "bad" example should be explainable as a
failure at one specific stage** (perceive, interpret, decide, act, evaluate), and
every "good" example should name the principle that closes the gap.

---

## 1. Don Norman — The Design of Everyday Things

Source book: Norman, *The Design of Everyday Things* (1988 as *The Psychology
of Everyday Things*; revised & expanded ed. 2013, Basic Books).
https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things

Norman's two core demands of good design: **discoverability** ("is it possible
to figure out what actions are possible and where and how to perform them?")
and **understanding** ("what does it all mean?"). The 2013 edition lists six
fundamental principles of interaction: affordances, signifiers, constraints,
mappings, feedback, conceptual model (plus discoverability as the outcome).

### 1.1 Affordance `[affordance]`

- **Definition.** A *relationship* between properties of an object and the
  capabilities of an agent that determines how the object could be used. Term
  from J.J. Gibson (ecological psychology, 1977/1979). A chair affords sitting
  *for an adult human*. Affordances exist whether or not they are perceived.
- **Norman's correction (2008/2013).** He imported "affordance" in 1988 meaning
  *perceived* affordance; designers then misused it ("I put an affordance on the
  screen"). His fix: "Forget affordances: what people need, and what design must
  provide, are signifiers." — https://jnd.org/signifiers-not-affordances/ .
  "To Gibson, affordances did not have to be perceivable or even knowable — they
  simply existed."
- **On screens.** Almost everything on a screen *affords* clicking (the whole
  surface is clickable). The design question is never "does it afford?", it is
  "does the user *perceive* that it does?" → signifiers.
- **Anti-affordance.** A property that *prevents* an action (a glass wall, a
  disabled control). Used deliberately as a constraint.
- **Good:** a draggable card with a grip handle and lift-shadow on press; a
  text field that looks like a sunken box.
- **Bad:** a list row that opens a detail view only on double-click with no
  indication; swipe-to-reveal actions with no hint they exist.

### 1.2 Signifier `[signifier]`

- **Definition.** Any perceivable cue — deliberate or incidental — that
  communicates *where* and *how* to act. "The perceivable part of an affordance
  is a signifier" (Norman). Includes **social signifiers**: worn paths, a crowd
  at a platform, "3 people are viewing", a colleague's cursor.
- **Why it matters.** Flat design removed signifiers (bevels, underlines,
  shadows) → users hesitate and miss controls. NN/g eye-tracking found flat,
  weak-signifier UIs needed more fixations and time: "Flat UI Elements Attract
  Less Attention and Cause Uncertainty" —
  https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/
- **Web signifiers, strongest → weakest:** button shape + fill + label →
  outlined button → underlined blue link → colored text alone → plain text.
  Hover states and cursor changes are **desktop-only** signifiers; on touch
  there is no hover, so static signifiers must carry the load.
- **Good:** "Edit" pencil icon + label on a field that's editable inline; a
  dashed drop-zone with "Drop files here".
- **Bad:** gray text "Save" with no container in a toolbar of gray text labels;
  a hidden long-press menu on mobile web (browsers often hijack long-press
  for text selection anyway).
- **Multi-user:** presence avatars, live cursors, "Alice is typing…", lock
  icons on a record someone else is editing — all social signifiers.

### 1.3 Mapping `[mapping]`

- **Definition.** The relationship between controls and their effects. **Natural
  mapping** exploits spatial analogy or cultural standard so the relationship is
  obvious (Norman's stove-top: burners in a 2×2 grid, knobs in a line = bad;
  knobs in the same 2×2 layout = good).
- **Types:** spatial (layout mirrors the thing), cultural (up = more, right =
  forward in LTR), perceptual/biological (louder = bigger bar).
- **Good:** column filter control placed *in the column header*; a volume
  slider increasing left→right; a "move up/down" control next to the row it moves.
- **Bad:** a global filter panel far from the table whose fields are in a
  different order than the columns; a pagination "Next" on the left.
- NN/g heuristic #2 example literally uses stovetop knob layout.

### 1.4 Constraints `[constraints]`

- **Definition.** Limits that restrict the possible actions, reducing the
  options a user must consider. Norman's four kinds:
  1. **Physical** — the shape only fits one way (USB-C fixed USB-A's problem).
  2. **Cultural** — conventions (red = stop; the X closes).
  3. **Semantic** — meaning of the situation (the windshield goes in front).
  4. **Logical** — reasoning eliminates options (one leftover part → one slot).
- **Forcing functions** (strong constraints): **interlock** (must do A before B —
  microwave won't run with door open), **lock-in** (prevents leaving — "you have
  unsaved changes"), **lock-out** (prevents entering — stairs to basement gate;
  "type the repo name to delete").
- **Good:** date-range picker that greys out return dates before departure
  (NN/g slips article); disabled "Publish" until required fields valid, *with* an
  explanation on hover/tap.
- **Bad:** free-text date field accepting "13/45/2026" then failing on submit;
  disabled button with no reason given (constraint without signifier).

### 1.5 Feedback `[feedback]`

- **Definition.** Communicating the results of an action — immediately,
  informatively, proportionately. Norman: feedback must be **immediate** (even
  a 0.1 s delay is disconcerting), **informative**, and **not excessive**
  ("too much feedback can be even more annoying than too little").
- **Latency thresholds** (Miller 1968 / Card et al. 1991 / Nielsen 1993) —
  https://www.nngroup.com/articles/response-times-3-important-limits/
  - **0.1 s** — feels instantaneous; direct manipulation must hit this.
  - **1 s** — flow of thought uninterrupted, but user notices delay.
  - **10 s** — limit of attention; show progress + allow cancel beyond this.
  - Tognazzini: "Acknowledge all button clicks by visual or aural feedback
    within 50 milliseconds."
- **Good:** button shows pressed state instantly, then spinner inside the
  button, then a toast "Invoice sent · Undo"; optimistic UI in a comment thread.
- **Bad:** click "Submit" → nothing visible for 3 s → user clicks again →
  duplicate order. Or: every autosave pops a modal "Saved!".

### 1.6 Conceptual model `[conceptual-model]`

- **Definition.** An explanation, usually highly simplified, of how something
  works. Norman's three models:
  - **Design model** — the designer's conception.
  - **User's model** — what the user develops by interacting.
  - **System image** — everything the user can perceive (UI, docs, behavior).
  The designer talks to the user *only through the system image*. If the system
  image is inconsistent or incomplete, the user's model will be wrong.
- **Good:** file-sharing with an explicit "Owner / Editor / Viewer" model,
  visible on every share sheet; a "Draft → In review → Published" status pill.
- **Bad:** "Share" in one place means *copy link*, elsewhere it means
  *invite user*; a thermostat users believe is a valve (turn it to max to heat
  faster) — Norman's classic faulty folk model.

### 1.7 Gulfs of execution and evaluation `[gulf-of-execution]` `[gulf-of-evaluation]`

- Origin: Hutchins, Hollan & Norman, "Direct Manipulation Interfaces" (1985),
  *Human–Computer Interaction* 1(4) — https://doi.org/10.1207/s15327051hci0104_2 ;
  NN/g summary https://www.nngroup.com/articles/two-ux-gulfs-evaluation-execution/
- **Gulf of execution** — the gap between what the user wants to do and what
  the system lets them do / shows they can do. "How do I…?" Bridged by
  signifiers, constraints, mappings, conceptual model.
- **Gulf of evaluation** — the gap between the system's state and the user's
  ability to perceive and interpret it. "Did it work? What happened?" Bridged by
  feedback and visible system status.
- **Bad (execution):** "How do I add a teammate?" — option buried in
  Settings › Organization › Billing seats.
- **Bad (evaluation):** after "Invite", no list update, no toast; user unsure
  whether the email went out.

### 1.8 Seven stages of action `[seven-stages-of-action]`

```
 EXECUTION (bridge the gulf of execution)       EVALUATION (bridge the gulf of evaluation)
 1. Goal  ─────────────────────────────────────────────────────────────────────▲
 2. Plan the action        (what are the alternatives?)      7. Compare  (is this OK? goal met?)
 3. Specify an action seq. (what can I do now?)              6. Interpret (what does it mean?)
 4. Perform the sequence   (how do I do it?)                 5. Perceive  (what happened?)
                     └──────────────► WORLD ─────────────────────┘
```

Each stage yields a design question (Norman, DOET 2013 ch. 2):
1. What do I want to accomplish? 2. What are the alternative action sequences?
3. What action can I do now? 4. How do I do it? 5. What happened?
6. What does it mean? 7. Is this okay? Have I accomplished my goal?

Use as a **review checklist**: walk a flow and answer each question from the
screen alone. Most action is opportunistic (data-driven, starting at
perceive) rather than goal-driven — UIs must support both.

### 1.9 Human error: slips vs. mistakes `[slips-vs-mistakes]`

- **Slip** — right goal, wrong execution; occurs on autopilot; experts suffer
  more. **Mistake** — wrong goal or plan; caused by a wrong mental model.
  (NN/g: https://www.nngroup.com/articles/slips/ ; Reason, *Human Error*, 1990.)
- **Slip subtypes (DOET 2013):**
  1. **Capture** — a frequent sequence hijacks a similar one (typing your
     personal email into the work form; clicking "Reply all" from habit).
  2. **Description-similarity** — acting on the wrong, similar-looking target
     ("Delete" and "Archive" identical icons side by side).
  3. **Mode error** — action correct for one mode, wrong for the current
     (typing in vim normal mode; "Edit" vs "View" mode in a shared doc).
  4. **Memory-lapse** — forgetting a step (leaving the original in the copier;
     forgetting to attach the file mentioned in the email).
- **Mistake subtypes:** rule-based (right rule misapplied), knowledge-based
  (novel problem, wrong model), memory-lapse (forgetting the goal mid-way).
- **Design responses:**
  - Slips → constraints, distinct targets, confirmations only for
    irreversible acts, undo, spacing of destructive actions, "forgot attachment?"
    checks (Gmail).
  - Mistakes → better conceptual model, clearer system image, previews
    ("This will email 4,203 customers").
- Norman's stance: "Don't blame the user" — errors are design problems.
  `[error-prevention]` `[forgiveness]`

### 1.10 Knowledge in the head vs. in the world `[knowledge-in-the-world]`

- Behavior is driven by knowledge **in the world** (signifiers, labels,
  constraints) plus knowledge **in the head** (memory, skill).
- Putting knowledge in the world = recognition over recall; costs screen space
  and aesthetic minimalism. Knowledge in the head = efficient for experts
  (shortcuts), but slow to learn.
- Good UIs put *enough* in the world for novices, and let experts move it into
  the head (keyboard shortcuts shown in menus — the "hint path").

### 1.11 Discoverability `[discoverability]`

Emerges from the five principles above. Tog: "Any attempt to hide complexity
will serve to increase it." Bad: gesture-only features (three-finger swipe to
undo on iOS); icon-only toolbars without tooltips.

---

## 2. Heuristic sets

### 2.1 Nielsen's 10 usability heuristics (1994, rev. 2020/2024)

Source: https://www.nngroup.com/articles/ten-usability-heuristics/ (Nielsen
1994; Nielsen & Molich 1990 originated heuristic evaluation).

| # | Heuristic (id) | Official gist | Good | Bad |
|---|---|---|---|---|
| 1 | Visibility of system status `[visibility-of-system-status]` | "Keep users informed about what is going on, through appropriate feedback within a reasonable amount of time." | Upload progress per file; "Saved 2s ago"; sync indicator in multi-user doc | Silent background job; stale data with no "last updated" |
| 2 | Match between system and real world `[match-real-world]` | "Speak the users' language." Real-world conventions, natural order. | "Teammates" not "Principals"; calendar shaped like a calendar | Error "ERR_EACCES 0x13"; DB column names as labels |
| 3 | User control and freedom `[user-control-freedom]` | "A clearly marked 'emergency exit'"; undo/redo | Undo toast after archive; Esc closes dialog; cancel in wizard | Modal you can't close; multi-step flow with no back |
| 4 | Consistency and standards `[consistency-standards]` | "Users should not have to wonder whether different words, situations, or actions mean the same thing." Internal + external consistency (Jakob's law). | One primary button style; "Remove" means the same everywhere | "Delete" vs "Remove" vs "Trash" for same act; logo not linking home |
| 5 | Error prevention `[error-prevention]` | "The best designs carefully prevent problems from occurring in the first place." Prevent slips + mistakes. | Constraints, good defaults, inline validation, confirm destructive acts | Free text where a picker fits; destructive button next to primary |
| 6 | Recognition rather than recall `[recognition-over-recall]` | "Minimize the user's memory load by making elements, actions, and options visible." | Recently used items; autocomplete @mentions; visible filters as chips | Require typing exact username; hidden active filters |
| 7 | Flexibility and efficiency of use `[flexibility-efficiency]` | "Shortcuts — hidden from novice users — may speed up the interaction for the expert." Accelerators, personalization. | Cmd-K palette; bulk actions; saved views | Only one slow path; no keyboard support in a sovereign app |
| 8 | Aesthetic and minimalist design `[minimalist-design]` | "Interfaces should not contain information that is irrelevant or rarely needed." Signal vs. noise. | Progressive disclosure; content-first | Dashboard with 40 equally weighted widgets |
| 9 | Help users recognize, diagnose, recover from errors `[error-recovery]` | "Plain language (no error codes), precisely indicate the problem, constructively suggest a solution." | "Card expired 08/26 — update card" next to the field | "Something went wrong."; red banner at top, field unmarked |
| 10 | Help and documentation `[help-documentation]` | "Best if the system doesn't need any additional explanation"; when needed, contextual, task-focused. | Inline "?" with concise how-to; empty-state guidance | 60-page PDF manual link; forced product tour |

### 2.2 Shneiderman's Eight Golden Rules

Source: https://www.cs.umd.edu/users/ben/goldenrules.html ; Shneiderman et al.,
*Designing the User Interface*, 6th ed. (2016).

1. **Strive for consistency** — consistent sequences of actions, terminology,
   color, layout. `[consistency-standards]`
2. **Seek universal usability** — "design for plasticity": novices↔experts,
   age, disability, international, technology diversity. `[universal-usability]`
3. **Offer informative feedback** — modest for frequent/minor actions,
   substantial for infrequent/major. `[feedback]`
4. **Design dialogs to yield closure** — beginning, middle, end; confirmation
   at end (checkout confirmation page). `[closure-dialogs]`
5. **Prevent errors** — gray out inappropriate items; on error, specific
   recovery, fix only the faulty part, leave state unchanged. `[error-prevention]`
6. **Permit easy reversal of actions** — "relieves anxiety… encourages
   exploration of unfamiliar options." `[easy-reversal]`
7. **Keep users in control** — experienced users want to be in charge; dislike
   surprises and changes to familiar behavior. `[user-in-control]`
8. **Reduce short-term memory load** — "seven plus or minus two"; don't make
   users carry info between displays. `[recognition-over-recall]` `[millers-law]`

### 2.3 Direct manipulation (Shneiderman 1983) `[direct-manipulation]`

Shneiderman, "Direct Manipulation: A Step Beyond Programming Languages," *IEEE
Computer* 16(8), 1983 — https://doi.org/10.1109/MC.1983.1654471 ;
NN/g: https://www.nngroup.com/articles/direct-manipulation/

Properties: (1) continuous representation of objects of interest; (2) physical
actions (drag, resize) instead of complex syntax; (3) rapid, incremental,
reversible operations whose effect is immediately visible.
Good: drag a Kanban card between columns; resize a calendar event by its edge.
Bad: change a task's status via a form with a dropdown and "Apply" button
when the board is right there. Mobile caveat: drag needs a long-press or handle
to disambiguate from scroll; always offer a non-drag alternative (WCAG 2.2
SC 2.5.7 Dragging Movements —
https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).

### 2.4 Tognazzini's First Principles of Interaction Design

Source: https://asktog.com/atc/principles-of-interaction-design/ (rev. 2014).
Most relevant to complex web apps:

- **Anticipation** — bring needed info/tools to the user. "A tool users can't
  find might as well not exist."
- **Autonomy** — users in control within boundaries: "Users should not be given
  so much rope they hang themselves." Show status so autonomy is informed.
- **Color** — never color alone; add a secondary cue. `[color-not-sole-cue]`
- **Consistency** — "The most important consistency is consistency with user
  expectations." Inconsistency should be *visible* when behavior differs.
- **Defaults** — easy to replace, only when a clear winner exists; "Users
  rarely have any idea of what 'Default,' in a given situation means." `[smart-defaults]`
- **Discoverability** — "Any attempt to hide complexity will serve to increase
  it." `[discoverability]`
- **Efficiency of the user** — "Look at the user's productivity, not the
  computer's."
- **Explorable interfaces** — "Give users well-marked roads and landmarks, then
  let them shift into four-wheel drive." Reversibility makes exploration safe.
- **Fitts's law** — edges and corners are infinite-size targets (desktop).
- **Human-interface objects** — objects behave predictably; new behavior → new
  object (a Trash that deletes immediately breaks the model).
- **Latency reduction** — acknowledge within 50 ms; background work; tell
  users when they must wait. `[latency-reduction]`
- **Learnability** — "Ease of learning automatically coming at the expense of
  ease of use is a myth."
- **Metaphors** — choose ones that convey the conceptual model; drop when
  limiting.
- **Protect users' work** — "Ensure that users never lose their work." Autosave
  is the standard. `[protect-users-work]`
- **Readability** — high contrast, test with the oldest likely users.
- **Simplicity** — "Avoid the 'Illusion of Simplicity.'"
- **State** — remember where the user left off. `[preserve-state]`
- **Visible navigation** — "Make navigation visible." Users shouldn't build
  mental maps.

---

## 3. Laws of UX

Primary catalogue: Jon Yablonski, *Laws of UX* (O'Reilly 2020; 2nd ed. 2024) —
https://lawsofux.com/ (30 laws). Original research cited per law.

### 3.1 Fitts's law `[fitts-law]`

- **Statement.** Time to acquire a target is a function of distance to and size
  of the target. Fitts (1954), "The information capacity of the human motor
  system…", *J. Exp. Psych.* 47(6) — https://doi.org/10.1037/h0055392 .
  Shannon formulation (MacKenzie 1992): **MT = a + b · log₂(D/W + 1)**.
- **Implications.**
  1. Make frequent/primary targets big; put them near the cursor/thumb.
  2. Screen edges/corners are "infinitely deep" on desktop (macOS menu bar);
     irrelevant in a browser window and on touch.
  3. Touch: min target ~44×44 pt (Apple HIG), 48×48 dp (Material); WCAG 2.2
     SC 2.5.8 Target Size (Minimum) 24×24 CSS px —
     https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
  4. Make the whole row/label clickable, not just the checkbox or text.
  5. Fitts *also* argues for **distance** between destructive and frequent
     actions (make the dangerous one hard to hit accidentally).
- **Good:** full-width "Continue" button in the thumb zone on mobile; context
  menu opening at cursor; row-level click targets.
- **Bad:** 12 px "×" close icon in the corner of a mobile modal; checkbox-only
  click target in a long settings list; "Delete" adjacent to "Save".
- Source page: https://lawsofux.com/fittss-law/

### 3.2 Hick's (Hick–Hyman) law `[hicks-law]`

- **Statement.** Decision time increases logarithmically with the number of
  equally likely choices: **RT = a + b · log₂(n + 1)**. Hick (1952)
  https://doi.org/10.1080/17470215208416600 ; Hyman (1953)
  https://doi.org/10.1037/h0056940 .
- **Caveats.** Applies to *choice reaction* among known, equally probable
  options. Doesn't apply cleanly to scanning unfamiliar menus (that's linear
  search) or to well-organized hierarchies. Don't over-apply it to justify
  hiding things.
- **Implications.** Reduce choices at decision points, highlight a recommended
  option, chunk and categorize, use progressive disclosure, search for long lists.
- **Good:** onboarding asks one question per screen with 3 options; "Recommended"
  plan highlighted. **Bad:** a "New…" menu with 24 unsorted item types.
- Related: **choice overload** `[choice-overload]` (Iyengar & Lepper 2000 jam
  study — https://doi.org/10.1037/0022-3514.79.6.995 ).
- https://lawsofux.com/hicks-law/

### 3.3 Miller's law `[millers-law]`, chunking `[chunking]`, working memory `[working-memory]`

- Miller (1956), "The Magical Number Seven, Plus or Minus Two" —
  https://doi.org/10.1037/h0043158 . Modern estimate: ~**4 ± 1 chunks** (Cowan
  2001, https://doi.org/10.1017/S0140525X01003922 ).
- **Misuse warning.** Not a rule for "max 7 nav items" — menus are *visible*
  (recognition), not memorized. The real lesson: **chunk** information and
  don't make users hold things in working memory across screens.
- **Good:** card number formatted `4242 4242 4242 4242`; OTP split into groups;
  comparing plans side-by-side rather than across tabs.
- **Bad:** "Note your 16-char recovery code, you'll need it on the next screen."
- https://lawsofux.com/millers-law/ , https://lawsofux.com/chunking/ ,
  https://lawsofux.com/working-memory/

### 3.4 Jakob's law `[jakobs-law]`

- "Users spend most of their time on *other* sites. This means that users
  prefer your site to work the same way as all the other sites they already
  know." — Jakob Nielsen (2000). https://lawsofux.com/jakobs-law/
- **Implication.** Use established patterns (logo top-left → home, cart
  top-right, search with magnifier, Cmd-K palette, @mention). Innovate only
  where it pays; when you change something, offer a transition path.
- **Bad:** custom scrolljacking; settings gear that opens a share dialog.

### 3.5 Tesler's law (conservation of complexity) `[teslers-law]`

- Larry Tesler (Xerox PARC, mid-1980s): every application has an inherent
  amount of complexity that cannot be removed — only moved between system and
  user. https://lawsofux.com/teslers-law/ ;
  https://en.wikipedia.org/wiki/Law_of_conservation_of_complexity
- **Implication.** The *system* (engineers) should absorb complexity so
  millions of users don't. E.g. auto-detecting time zones, parsing "next Tue 3pm".
- **Bad:** oversimplified UI that pushes complexity to the user — a "simple"
  permissions toggle that hides that it also makes the doc public.

### 3.6 Doherty threshold `[doherty-threshold]`

- Doherty & Thadani, "The Economic Value of Rapid Response Time," IBM (1982):
  productivity soars when system response < **400 ms** (previous standard was 2 s).
  https://lawsofux.com/doherty-threshold/
- **Tactics.** Optimistic UI, skeleton screens, prefetch on hover/intent,
  animations to mask work, progress bars for long tasks. In multi-user apps,
  apply local edits instantly and reconcile with the server (CRDT/OT).
  `[perceived-performance]`

### 3.7 Postel's law (robustness principle) `[postels-law]`

- "Be conservative in what you do, be liberal in what you accept from others."
  Jon Postel, RFC 761 (1980) — https://datatracker.ietf.org/doc/html/rfc761 .
  https://lawsofux.com/postels-law/
- **UI form:** accept phone numbers with spaces/dashes/parens; accept "3pm",
  "15:00"; trim whitespace on emails; output in a consistent canonical format.
- **Bad:** "Phone must not contain spaces." `[forgiving-input]`

### 3.8 Peak-end rule `[peak-end-rule]`

- People judge an experience by its most intense point and its end, not the
  average. Kahneman, Fredrickson, Schreiber & Redelmeier (1993) cold-water
  study — https://doi.org/10.1111/j.1467-9280.1993.tb00589.x ;
  https://www.nngroup.com/articles/peak-end-rule/
- **Implication.** Invest in the high-stakes moments (first successful share,
  payment success) and endings (closure screens, offboarding). Errors at peaks
  are remembered disproportionately. Mailchimp's high-five after sending a
  campaign is the canonical "good peak".

### 3.9 Serial position effect `[serial-position]`

- Items at the beginning (**primacy**) and end (**recency**) of a list are best
  recalled. Ebbinghaus (1885); Murdock (1962). https://lawsofux.com/serial-position-effect/ ;
  https://en.wikipedia.org/wiki/Serial-position_effect
- **Good:** mobile tab bar with Home first and Profile/Account last; most
  important nav items at the ends. **Bad:** the key "Billing" link at position
  6 of 11 in a dense sidebar.

### 3.10 Von Restorff (isolation) effect `[von-restorff]`

- When multiple similar items are present, the one that differs is most likely
  remembered/noticed. Hedwig von Restorff (1933).
  https://lawsofux.com/von-restorff-effect/
- **Implication.** One primary CTA per view, visually distinct. Don't rely on
  color alone (accessibility). Use sparingly: if everything is emphasized,
  nothing is. Beware banner blindness — things that look like ads get ignored.
- **Bad:** five filled, brightly colored buttons in a toolbar.

### 3.11 Zeigarnik effect `[zeigarnik]`

- Uncompleted/interrupted tasks are remembered better than completed ones.
  Bluma Zeigarnik (1927). https://lawsofux.com/zeigarnik-effect/
- **Good:** onboarding checklist "3 of 5 done"; draft indicators; "Resume where
  you left off". **Anti-pattern:** fake incomplete states ("Profile 40%
  complete") used to nag (see deceptive patterns: nagging).

### 3.12 Aesthetic-usability effect `[aesthetic-usability]`

- Users perceive aesthetically pleasing designs as more usable. Kurosu &
  Kashimura (1995, Hitachi ATM layouts) — https://doi.org/10.1145/223355.223680 ;
  https://www.nngroup.com/articles/aesthetic-usability-effect/
- **Double edge.** Beauty buys tolerance for minor issues — and **masks**
  usability problems in testing. Don't confuse polish with usability.

### 3.13 Goal-gradient effect `[goal-gradient]`

- Motivation increases with proximity to a goal. Hull (1932); Kivetz, Urminsky
  & Zheng (2006) coffee-card study — https://doi.org/10.1509/jmkr.43.1.39 (a
  12-stamp card with 2 pre-stamped completed faster than a 10-stamp card).
  https://lawsofux.com/goal-gradient-effect/
- **Good:** stepper "Step 3 of 4"; progress bar that starts with some progress
  for steps already done (account created). **Bad:** an unbounded wizard with
  no indication of length.

### 3.14 Parkinson's law `[parkinsons-law]`

- "Work expands so as to fill the time available for its completion." C.
  Northcote Parkinson (1955, *The Economist*). https://lawsofux.com/parkinsons-law/
- **UI:** shorten expected task duration below expectation — autofill,
  one-click reorder, sensible defaults; show "takes ~2 min" to bound effort.

### 3.15 Occam's razor `[occams-razor]`

- Among competing hypotheses, choose the one with fewest assumptions; in UI:
  remove elements until removing more would hurt function.
  https://lawsofux.com/occams-razor/

### 3.16 Other Laws-of-UX entries

- **Pareto principle** `[pareto-principle]` — ~80% of use comes from ~20% of
  features; optimize those first. https://lawsofux.com/pareto-principle/
- **Paradox of the active user** `[active-user-paradox]` — users never read
  manuals; they start using immediately (Carroll & Rosson 1987). Put guidance in
  context. https://lawsofux.com/paradox-of-the-active-user/
- **Selective attention** `[selective-attention]` — users filter to goal-relevant
  stimuli → banner blindness, change blindness.
  https://lawsofux.com/selective-attention/
- **Flow** `[flow]` — Csikszentmihalyi: deep absorbed focus; requires
  challenge/skill balance, clear goals, immediate feedback, minimal friction.
  https://lawsofux.com/flow/
- **Cognitive bias** `[cognitive-bias]` — systematic errors (anchoring,
  framing, default effect) that design can respect or exploit.
  https://lawsofux.com/cognitive-bias/

---

## 4. Gestalt principles

Origin: Wertheimer (1923), Koffka, Köhler — Berlin school. Common region:
Palmer (1992); uniform connectedness: Palmer & Rock (1994). Overviews:
https://www.interaction-design.org/literature/topics/gestalt-principles ;
https://lawsofux.com/ (common region, proximity, Prägnanz, similarity, uniform
connectedness).

Gestalt is the theory of **grouping**: users perceive structure *before* they
read. Layout is a statement about relationships; if visual grouping disagrees
with logical grouping, users will believe the visual one.

| Principle (id) | Definition | Good UI | Bad UI |
|---|---|---|---|
| Proximity `[gestalt-proximity]` | Near things group. | Label 4 px above its field, 24 px gap to next field | Label equidistant between two fields — which one does it label? |
| Similarity `[gestalt-similarity]` | Things that look alike (color, shape, size) are seen as related. | All links one color; all destructive actions red | Links and non-interactive bold text share the same style |
| Common region `[gestalt-common-region]` | Elements within a shared boundary group (stronger than proximity). | Card containing a user's avatar, name, actions | Actions for row A visually sit inside row B's background |
| Continuity `[gestalt-continuity]` | Eye follows lines/curves; aligned elements read as a sequence. | Left-aligned form fields; horizontal carousel peeking next card | Ragged alignment breaks scan path |
| Closure `[gestalt-closure]` | Mind completes incomplete shapes. | Cut-off card at edge signals "scroll for more" | Content ending exactly at the fold → users think page ends (false floor) |
| Figure/ground `[gestalt-figure-ground]` | We separate an object (figure) from its background. | Modal over dimmed scrim; elevated card | Low-contrast dropdown blending into page; unclear what's on top |
| Uniform connectedness `[gestalt-uniform-connectedness]` | Visually connected elements (lines, shared color fill) are most strongly related — beats proximity and similarity. | Stepper dots joined by a line; connected timeline | Steps scattered without connectors |
| Prägnanz / simplicity `[gestalt-pragnanz]` | Ambiguous forms are perceived in their simplest interpretation. | Simple, recognizable icons | Overly detailed icons that read as noise |
| Common fate `[gestalt-common-fate]` | Elements moving together are grouped. | Selected items animate together during drag | Unrelated elements animating in sync |
| Symmetry & order `[gestalt-symmetry]` | Symmetrical elements perceived as a unit, stable. | Balanced dialog layout | — |
| Focal point `[gestalt-focal-point]` | What stands out captures attention first (≈ von Restorff). | Primary CTA | Competing focal points |

Relative strength (practical): **uniform connectedness > common region >
proximity > similarity**. So a card border (region) overrides spacing; a
connecting line overrides both.

---

## 5. Cognition

### 5.1 Cognitive load `[cognitive-load]`

- **Cognitive Load Theory** — John Sweller (1988), "Cognitive load during
  problem solving," *Cognitive Science* 12(2) —
  https://doi.org/10.1207/s15516709cog1202_4 . NN/g:
  https://www.nngroup.com/articles/minimize-cognitive-load/
- Three types:
  1. **Intrinsic** — inherent complexity of the task (doing taxes). Can't remove
     (Tesler), only sequence and chunk.
  2. **Extraneous** — load caused by the presentation (clutter, inconsistent
     terms, hunting for controls). **Eliminate.**
  3. **Germane** — effort spent building schemas/learning. Support it.
- **NN/g tactics:** avoid visual clutter, build on existing mental models,
  offload tasks (show, prefill, defaults).
- **Bad:** settings page mixing 60 toggles with no grouping; ambiguous jargon.

### 5.2 Recognition over recall `[recognition-over-recall]`

- Recognition = retrieving with cues (more cues → easier). Recall = retrieving
  with no cues. https://www.nngroup.com/articles/recognition-and-recall/
- **Good:** command palette fuzzy search; recently viewed; visible keyboard
  shortcut hints; @mention autocomplete with avatars.
- **Bad:** CLI-style "enter ticket ID"; icon-only nav without labels;
  requiring the user to remember which filter is applied.

### 5.3 Progressive disclosure `[progressive-disclosure]` & staged disclosure `[staged-disclosure]`

- "Defers advanced or rarely used features to a secondary screen" —
  https://www.nngroup.com/articles/progressive-disclosure/ (Nielsen 2006).
  Canonical: print dialog → "More settings".
- **Guidelines:** (1) get the split right via task analysis/usage data; (2)
  make the progression obvious with a clear, labeled control; (3) max ~2
  levels; (4) don't hide frequently needed items.
- **Staged disclosure** = wizards; linear; good when steps are independent,
  bad when users must jump back and forth.
- **Tension** with discoverability (Tog) and visibility — hide *rare* things,
  not *important* things.

### 5.4 Mental models `[mental-model]`

- A user's internal representation of how a system works, built from prior
  experience (Craik 1943; Johnson-Laird 1983).
  https://www.nngroup.com/articles/mental-models/ ;
  https://lawsofux.com/mental-model/
- Users' models come from *other* products (→ Jakob's law). When the system
  model differs, either (a) match the user's model, or (b) teach the new model
  clearly through the system image.
- **Classic mismatch:** "Save" vs autosave; users of cloud docs still hunt for
  Save → show "All changes saved". Multi-user: "If I delete this shared file,
  does it vanish for everyone?" — the UI must say.

### 5.5 Information foraging & information scent `[information-foraging]` `[information-scent]`

- Pirolli & Card (1999), "Information Foraging," *Psychological Review* 106(4)
  — https://doi.org/10.1037/0033-295X.106.4.643 . Users behave like animals
  foraging for food: they maximize information gained per unit effort.
- **Concepts:** *patches* (sites/pages/sections), *between-patch vs within-patch*
  cost, *diet selection* (which sources to bother with), *enrichment*
  (improving the patch), *information scent* — "the user's imperfect estimate
  of the value that the source will deliver" (NN/g:
  https://www.nngroup.com/articles/information-foraging/ ).
- **Scent comes from:** link label (most important), snippet/thumbnail, page
  context, user's prior knowledge, social signals.
- **Good:** "Export invoices (CSV)"; breadcrumbs; search results with
  matched-term highlights. **Bad:** "Click here", "Learn more", "Resources",
  branded feature names ("Go to Nexus") users don't know; clickbait.

### 5.6 GOMS and the Keystroke-Level Model `[goms-klm]`

- Card, Moran & Newell, *The Psychology of Human-Computer Interaction* (1983);
  KLM paper: CACM 23(7), 1980 — https://doi.org/10.1145/358886.358895
- **GOMS** = Goals, Operators, Methods, Selection rules — model expert,
  error-free task performance to predict time.
- **KLM operators (typical values):**
  - K keystroke ≈ 0.2 s (avg skilled typist ~0.12–0.28)
  - P point with mouse ≈ 1.1 s (Fitts can refine)
  - B mouse button press/release ≈ 0.1 s
  - H home hands between keyboard and mouse ≈ 0.4 s
  - M mental preparation ≈ 1.35 s
  - R(t) system response time
- **Use:** compare two designs numerically. E.g. a date via typing "12/05"
  (M + 5K ≈ 2.35 s) vs. a 3-dropdown picker (3×(P+B+P+B) + M ≈ 8 s).
  Shows why keyboard paths and fewer pointer round-trips matter in sovereign apps.

### 5.7 Attention: locus of attention, selective attention, banner blindness

- Raskin: attention is a single spotlight (**locus of attention**); stimuli
  outside it are missed (Raskin, *The Humane Interface*, 2000). `[locus-of-attention]`
- Implication: put feedback **where the user is looking** (inline validation
  beside the field, not a banner at the top); toasts at screen corner are often
  missed on large monitors.
- Change blindness: real-time updates in a multi-user list can shift rows under
  the cursor → animate inserts, highlight changes, avoid moving the target
  being clicked.

---

## 6. Methods and pattern languages

### 6.1 Alan Cooper — *About Face* and goal-directed design

- Cooper, Reimann, Cronin, Noessel, *About Face: The Essentials of Interaction
  Design* (4th ed., Wiley 2014); Cooper, *The Inmates Are Running the Asylum*
  (1999).
- **Goal-directed design** `[goal-directed-design]` — design for users' *goals*
  (end goals, experience goals, life goals), not tasks or features. Research →
  modeling (personas) → requirements (scenarios) → framework → refinement.
- **Personas** `[personas]` — archetypal users synthesized from research,
  with goals and behaviors; design for a specific primary persona, not an
  "elastic user". Multi-user apps need *multiple* primary personas (admin vs.
  contributor vs. viewer) and a decision on whose interface each screen is.
- **Application posture** `[application-posture]` — how much attention a
  product gets and for how long (https://en.wikipedia.org/wiki/Application_posture ;
  Tidwell's adaptation https://www.mit.edu/~jtidwell/language/sovereign_posture.html ):
  - **Sovereign** — used full-screen for hours (IDE, Figma, Jira, email,
    spreadsheets). Optimize for *intermediate* users: dense info, keyboard
    shortcuts, minimal hand-holding, conservative visual style, persistent panes.
  - **Transient** — come and go for one task (calculator, a share sheet, a
    mobile check-in). Big, obvious controls, self-explanatory, remember state.
  - **Daemonic** — runs in background (sync clients, notification services);
    surfaces only when needed.
  - **Parasitic/auxiliary** — persistent small helpers (a timer, status widget).
  - On the web: the *same* product is often sovereign on desktop (the admin
    console) and transient on mobile (approve a request from a push notification).
    Design both postures deliberately.
- **Perpetual intermediates** `[perpetual-intermediates]` — most users quickly
  stop being beginners but rarely become experts; optimize for intermediates
  while providing onramps for beginners and accelerators for experts.
- **Excise** `[excise]` — work the tool demands that doesn't serve the user's
  goal (navigational excise, modal confirmation excise, "Are you sure?"
  dialogs, re-entering data). Eliminate it.
- Cooper's line: "No matter how cool your user interface is, it would be better
  if there were less of it." (*About Face*).

### 6.2 Jenifer Tidwell — *Designing Interfaces* (pattern language)

- Tidwell, Brewer & Valencia, *Designing Interfaces* (3rd ed., O'Reilly 2020);
  origin essay "Common Ground: A Pattern Language for Human-Computer Interface
  Design" (1999) — https://www.mit.edu/~jtidwell/common_ground_onefile.html .
- **Behavioral patterns** (how people actually use software, ch. 1):
  1. **Safe exploration** — users try things if they can undo. `[safe-exploration]`
  2. **Instant gratification** — success in the first seconds.
  3. **Satisficing** — users pick the first "good enough" option, not the best
     (Herbert Simon). Labels must be scannable. `[satisficing]`
  4. **Changes in midstream** — users switch goals mid-task; allow it.
  5. **Deferred choices** — let users skip optional fields and decide later.
  6. **Incremental construction** — build a bit, test, adjust; tight loops.
  7. **Habituation** — repeated gestures become automatic (→ consistency; and
     why "Are you sure?" dialogs fail — users click OK on autopilot).
  8. **Microbreaks** — short sessions on mobile; resume quickly.
  9. **Spatial memory** — users remember *where* things are; don't reshuffle
     menus adaptively. `[spatial-memory]`
  10. **Prospective memory** — users leave reminders for themselves (open tabs,
      starred items); support it.
  11. **Streamlined repetition** — batch/repeat actions (find-replace, bulk edit).
  12. **Keyboard only** — power users and accessibility.
  13. **Social media, social proof, and collaboration** — other people's
      advice/activity guides behavior.
- **Pattern catalogue examples** relevant to web apps: Two-panel selector,
  Overview plus detail, Hub-and-spoke, Fat menus, Sitemap footer, Wizard,
  Input hints/prompts, Good defaults, Forgiving format, Autocompletion, Drop-down
  chooser, Datatips, Sortable table, Jump to item, Multi-level undo, Command
  history, Macros, Spinners/loading indicators, Cancelability, Alternative views.

### 6.3 Jef Raskin — *The Humane Interface* (2000)

- https://en.wikipedia.org/wiki/The_Humane_Interface ;
  https://www.raskincenter.org/rchi/core-principles ; book ch. 3 "Meanings,
  Modes, Monotony, and Myths".
- **Modes** `[modelessness]` — a mode exists when the same gesture produces
  different results depending on a state that isn't the user's locus of
  attention. Raskin: modes are a primary cause of error (mode errors). Fixes:
  (1) eliminate the mode; (2) **quasimodes** `[quasimodes]` — modes held by a
  continuous user action (holding Shift; holding Space to pan in Figma) so they
  can't be forgotten; (3) make the mode highly visible *at the locus of
  attention* (e.g. cursor shape change, colored frame around a doc in "suggesting"
  mode). NN/g: https://www.nngroup.com/articles/modes/
- **Monotony** `[monotony]` — ideally exactly one way to do a given thing, so
  habits form. (Tension with flexibility/efficiency.)
- **Habituation** — any frequently repeated action becomes automatic → confirm
  dialogs become useless; prefer **undo** over confirmation.
  `[undo-over-confirm]`
- **Raskin's first law** (adapted from Asimov): "A computer shall not harm your
  work or, through inaction, allow your work to come to harm." `[protect-users-work]`
- **Second law:** "A computer shall not waste your time or require you to do
  more work than is strictly necessary."
- Against adaptive menus: reordering by frequency destroys spatial memory and habits.

### 6.4 Christopher Alexander — origins of pattern languages

- Alexander, Ishikawa, Silverstein, *A Pattern Language* (1977) and *The
  Timeless Way of Building* (1979) — https://en.wikipedia.org/wiki/A_Pattern_Language ;
  https://www.patternlanguage.com/
- A **pattern** "describes a problem which occurs over and over again in our
  environment, and then describes the core of the solution to that problem, in
  such a way that you can use this solution a million times over, without ever
  doing it the same way twice." 253 patterns from regions to window seats,
  connected into a *language* (larger patterns are completed by smaller ones).
- Influence: software design patterns (Gang of Four, 1994), Tidwell, Van Welie,
  Yahoo! Design Pattern Library, Material/HIG component guidance.
- **Pattern form** (useful for this site's scenario schema): Name → Context →
  Problem (forces) → Solution → Consequences → Related patterns. Our scenarios'
  "problem / bad / good / approaches" is a lightweight Alexandrian form.
  `[pattern-language]`

### 6.5 Universal usability & accessibility as foundations

- Shneiderman rule #2; WCAG 2.2 POUR (Perceivable, Operable, Understandable,
  Robust) — https://www.w3.org/TR/WCAG22/ . Curb-cut effect: accessibility
  features (captions, large targets, keyboard nav) help everyone.
  `[universal-usability]` `[color-not-sole-cue]`

---

## 7. Calm technology `[calm-technology]`

- Mark Weiser & John Seely Brown, "Designing Calm Technology" (Xerox PARC,
  1995) and "The Coming Age of Calm Technology" (1996). Calm tech "engages both
  the center and the periphery of our attention, and in fact moves back and
  forth between the two." https://en.wikipedia.org/wiki/Calm_technology
- Amber Case's 8 principles (https://calmtech.com/ ; *Calm Technology*,
  O'Reilly 2015):
  1. "Technology should require the smallest possible amount of attention"
  2. "Technology should inform and create calm"
  3. "Technology should make use of the periphery"
  4. "Technology should amplify the best of technology and the best of humanity"
  5. "Technology can communicate, but doesn't need to speak"
  6. "Technology should work even when it fails"
  7. "The right amount of technology is the minimum needed to solve the problem"
  8. "Technology should respect social norms"
- **Multi-user web apps:** notification design is the #1 calm-tech problem.
  Good: badge counts and presence dots in the periphery; digest emails;
  per-thread mute; "Do not disturb" respected; status-colored favicon.
  Bad: every comment triggers a push + email + in-app toast + sound; modal
  "X joined the workspace!" interrupting work.
- Graceful degradation (#6): offline mode, read-only fallback when real-time
  sync drops, with visible status. `[graceful-degradation]`

---

## 8. Deceptive patterns (anti-examples)

- Harry Brignull coined "dark patterns" (2010); site now **deceptive.design**.
  Book: Brignull, *Deceptive Patterns* (2023). Types: https://www.deceptive.design/types
- Academic: Mathur et al. (2019), "Dark Patterns at Scale" (11K shopping
  sites) — https://doi.org/10.1145/3359183 ; Gray et al. (2018) "The Dark
  (Patterns) Side of UX Design" — https://doi.org/10.1145/3173574.3174108 .
- Regulation: EU DSA Art. 25; FTC "Bringing Dark Patterns to Light" (2022)
  https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf ; FTC click-to-cancel.
- **Key insight for teaching:** each deceptive pattern is a *real principle
  inverted*. Use them as "bad" examples that show the principle's power.

| Pattern (deceptive.design) | Principle it weaponizes |
|---|---|
| Sneaking (items added to cart) | Inverts visibility of system status |
| Forced action | Inverts user control |
| Hard to cancel (roach motel) | Inverts error recovery/user control; asymmetric friction |
| Preselection | Default effect / smart defaults abused |
| Obstruction | Tesler — complexity deliberately pushed onto user |
| Hidden subscription / hidden costs | Inverts match-real-world, peak-end (surprise at checkout) |
| Trick wording (double negatives) | Exploits satisficing & scanning |
| Visual interference (de-emphasized "decline") | Von Restorff / figure-ground abused |
| Fake social proof | Social signifiers faked |
| Fake urgency / fake scarcity | Exploits loss aversion, Parkinson |
| Nagging | Inverts calm technology; Zeigarnik abused |
| Disguised ads | Similarity / consistency abused |
| Confirmshaming ("No thanks, I hate saving money") | Emotional manipulation in microcopy |
| Comparison prevention | Inverts recognition over recall |
| Addictive design (infinite scroll, variable rewards) | Inverts calm tech / Zeigarnik / goal-gradient |
| Currency confusion | Inverts match-real-world |

`[deceptive-patterns]`

---

## 9. Applying to multi-user web apps

How the theory lands in collaborative, browser-based, desktop+mobile products:

1. **Visibility of system status → presence & sync state.**
   1. Show who else is here (avatars), where (cursors/selection), and what
      (typing, editing locks). Social signifiers.
   2. Connection/sync status: "Saved", "Saving…", "Offline — changes will sync".
   3. Real-time inserts: highlight briefly, don't shift what the user is
      pointing at (locus of attention, Fitts).
2. **Conceptual model → permissions & sharing.** One explicit model (Owner /
   Editor / Commenter / Viewer), shown wherever access is changed. Preview
   consequences ("Anyone with the link can edit"). Mistakes here leak data.
3. **Feedback & Doherty → optimistic UI.** Apply locally in <100 ms; reconcile;
   if the server rejects, roll back *visibly* with reason and retry.
4. **Error prevention + forgiveness → conflicts.** Prefer CRDT/OT merges to
   "someone else changed this, reload" dialogs; when conflict is real, show a
   diff and let the user choose.
5. **Modes → view/edit/suggest.** Collaborative editors have modes (Google
   Docs Editing/Suggesting/Viewing). Make the current mode loud at the locus
   of attention; consider quasimodes.
6. **Undo in shared space.** Per-user undo stack (undo *my* last change, not
   Bob's). Destructive shared actions (delete a channel) need stronger
   forcing functions than personal ones; soft-delete + restore window.
7. **Calm technology → notifications.** Defaults tuned to "mentions & replies
   only"; batch; respect quiet hours and timezones; periphery first.
8. **Posture split → desktop vs mobile.** Desktop = sovereign (density, keyboard,
   multi-pane). Mobile web = transient (one task per screen, thumb-zone
   primary actions, 44–48 px targets, no hover-dependent signifiers, no
   drag-only interactions).
9. **Jakob's law → collaboration idioms.** @mentions, emoji reactions, threaded
   replies, share dialogs with email chips, "Copy link" — users already know
   these from Slack/Google/Notion/Figma.
10. **Information scent → navigation in large workspaces.** Breadcrumbs with
    workspace › project › item; descriptive titles; search with filters by
    person/date; recent and starred (prospective memory).

---

## 10. Tensions between principles

Good design is choosing *which* principle wins in context. Teach these explicitly:

| Tension | Resolution heuristic |
|---|---|
| Minimalism / progressive disclosure ↔ discoverability / visibility | Hide what's *rare*, never what's *important*; label the disclosure control |
| Flexibility (many paths) ↔ Raskin monotony / consistency | One primary path visible; accelerators layered on (hint path, shortcuts shown in menus) |
| Error prevention (confirm) ↔ excise / habituation | Prefer undo over confirm; confirm only irreversible + high-cost actions, and make the confirm require *thought* (type the name) |
| Jakob's law ↔ innovation | Innovate where it's your differentiator; follow conventions elsewhere |
| Hick's law (fewer choices) ↔ efficiency (everything one click) | Frequency-based split; search/command palette for the long tail |
| Aesthetic-usability ↔ honest testing | Test function with low-fi too; don't let polish hide problems |
| Density (sovereign) ↔ touch targets (mobile) | Responsive density: compact desktop, comfortable mobile; same model, different posture |
| Autonomy ↔ protection | Tog: give rope, not enough to hang; guardrails + undo |
| Recognition (show everything) ↔ cognitive load (show less) | Show cues, not content: chips, recents, autocomplete |

---

## Reading list

### Books
1. Don Norman — *The Design of Everyday Things*, revised & expanded (Basic
   Books, 2013). https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things
2. Don Norman — *Emotional Design* (2004); *Living with Complexity* (2010).
3. Alan Cooper et al. — *About Face: The Essentials of Interaction Design*, 4th
   ed. (Wiley, 2014). https://www.wiley.com/en-us/About+Face%3A+The+Essentials+of+Interaction+Design%2C+4th+Edition-p-9781118766576
4. Alan Cooper — *The Inmates Are Running the Asylum* (1999).
5. Jenifer Tidwell, Charles Brewer, Aynne Valencia — *Designing Interfaces*,
   3rd ed. (O'Reilly, 2020). https://www.oreilly.com/library/view/designing-interfaces-3rd/9781492051954/
6. Jef Raskin — *The Humane Interface* (Addison-Wesley, 2000).
   https://en.wikipedia.org/wiki/The_Humane_Interface
7. Christopher Alexander et al. — *A Pattern Language* (1977); *The Timeless
   Way of Building* (1979). https://www.patternlanguage.com/
8. Jon Yablonski — *Laws of UX*, 2nd ed. (O'Reilly, 2024). https://lawsofux.com/
9. Ben Shneiderman et al. — *Designing the User Interface*, 6th ed. (Pearson, 2016).
10. Jakob Nielsen — *Usability Engineering* (1993).
11. Steve Krug — *Don't Make Me Think, Revisited* (2014).
12. Card, Moran, Newell — *The Psychology of Human-Computer Interaction* (1983).
13. Jeff Johnson — *Designing with the Mind in Mind*, 3rd ed. (2020) —
    perception/cognition for designers.
14. Amber Case — *Calm Technology* (O'Reilly, 2015). https://calmtech.com/
15. Harry Brignull — *Deceptive Patterns* (2023). https://www.deceptive.design/
16. Susan Weinschenk — *100 Things Every Designer Needs to Know About People* (2nd ed. 2020).
17. Bill Buxton — *Sketching User Experiences* (2007).
18. Luke Wroblewski — *Web Form Design* (2008); *Mobile First* (2011).

### Articles / primary sources
1. Nielsen — 10 Usability Heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/
2. Shneiderman — Eight Golden Rules: https://www.cs.umd.edu/users/ben/goldenrules.html
3. Tognazzini — First Principles of Interaction Design: https://asktog.com/atc/principles-of-interaction-design/
4. Norman — Signifiers, not affordances: https://jnd.org/signifiers-not-affordances/
5. NN/g — Two UX gulfs: https://www.nngroup.com/articles/two-ux-gulfs-evaluation-execution/
6. NN/g — Response times, 3 limits: https://www.nngroup.com/articles/response-times-3-important-limits/
7. NN/g — Progressive disclosure: https://www.nngroup.com/articles/progressive-disclosure/
8. NN/g — Recognition vs recall: https://www.nngroup.com/articles/recognition-and-recall/
9. NN/g — Minimize cognitive load: https://www.nngroup.com/articles/minimize-cognitive-load/
10. NN/g — Mental models: https://www.nngroup.com/articles/mental-models/
11. NN/g — Information foraging: https://www.nngroup.com/articles/information-foraging/
12. NN/g — Preventing user errors (slips): https://www.nngroup.com/articles/slips/
13. NN/g — Modes: https://www.nngroup.com/articles/modes/
14. NN/g — Direct manipulation: https://www.nngroup.com/articles/direct-manipulation/
15. NN/g — Flat UI & signifiers: https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/
16. NN/g — Aesthetic-usability: https://www.nngroup.com/articles/aesthetic-usability-effect/
17. NN/g — Peak-end rule: https://www.nngroup.com/articles/peak-end-rule/
18. Serial-position effect (Wikipedia, with Ebbinghaus/Murdock refs): https://en.wikipedia.org/wiki/Serial-position_effect
19. Laws of UX index: https://lawsofux.com/
20. IxDF — Gestalt principles: https://www.interaction-design.org/literature/topics/gestalt-principles
21. IxDF — Affordances: https://www.interaction-design.org/literature/topics/affordances
22. Tidwell — Common Ground pattern language: https://www.mit.edu/~jtidwell/common_ground_onefile.html
23. Application posture: https://en.wikipedia.org/wiki/Application_posture
24. Raskin Center — core principles: https://www.raskincenter.org/rchi/core-principles
25. Calm technology: https://calmtech.com/ ; https://en.wikipedia.org/wiki/Calm_technology
26. Deceptive pattern types: https://www.deceptive.design/types
27. FTC — Bringing Dark Patterns to Light (2022): https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf
28. WCAG 2.2: https://www.w3.org/TR/WCAG22/

### Academic papers (primary research behind the laws)
1. Fitts (1954) — https://doi.org/10.1037/h0055392
2. Hick (1952) — https://doi.org/10.1080/17470215208416600 ; Hyman (1953) — https://doi.org/10.1037/h0056940
3. Miller (1956) — https://doi.org/10.1037/h0043158 ; Cowan (2001) — https://doi.org/10.1017/S0140525X01003922
4. Sweller (1988) — https://doi.org/10.1207/s15516709cog1202_4
5. Card, Moran, Newell (1980) KLM — https://doi.org/10.1145/358886.358895
6. Hutchins, Hollan, Norman (1985) Direct manipulation interfaces — https://doi.org/10.1207/s15327051hci0104_2
7. Shneiderman (1983) Direct manipulation — https://doi.org/10.1109/MC.1983.1654471
8. Pirolli & Card (1999) Information foraging — https://doi.org/10.1037/0033-295X.106.4.643
9. Kurosu & Kashimura (1995) Apparent usability — https://doi.org/10.1145/223355.223680
10. Kahneman et al. (1993) Peak-end — https://doi.org/10.1111/j.1467-9280.1993.tb00589.x
11. Kivetz, Urminsky, Zheng (2006) Goal-gradient — https://doi.org/10.1509/jmkr.43.1.39
12. Iyengar & Lepper (2000) Choice overload — https://doi.org/10.1037/0022-3514.79.6.995
13. Postel (1980) RFC 761 — https://datatracker.ietf.org/doc/html/rfc761
14. Mathur et al. (2019) Dark patterns at scale — https://doi.org/10.1145/3359183
15. Gray et al. (2018) Dark side of UX — https://doi.org/10.1145/3173574.3174108
