# Onboarding, First Run & Feature Discovery — Underlying Principles (36)

- **Accessible by default (bake it into primitives)** (`accessible-by-default`): Focus management, roles, keyboard support, labelling and i18n are built into the base components, so every consumer inherits them and none can forget them.
  *Source:* [React Aria](https://react-aria.adobe.com/)
- **Activation over completion** (`activation-over-completion`): Onboarding is measured by an activation event that predicts retention, compared against a holdout group that sees no tours or tips. Tour and checklist completion are diagnostics: a flow can be finished more often and activate nobody.
  *Source:* [Lenny Rachitsky – What is a good activation rate](https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate)
- **Announce in proportion** (`announce-in-proportion`): Size the announcement to the change: a New label, then a tip at first use, then a banner, then a modal for large changes only. Decide whether you are informing (it moved) or educating (it changed), and keep upgrade prompts out of teaching surfaces.
  *Source:* [GitHub Primer – Feature onboarding](https://primer.style/design/ui-patterns/feature-onboarding)
- **Answers change the product** (`answers-change-the-product`): Every setup question must visibly change the next screen: templates, defaults, path or checklist. Say why you ask, keep the answers editable, and drop any question whose answer is not used. Personalization done wrong is worse than none.
  *Source:* [Twilio – Redesigning the onboarding experience](https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new)
- **Calm technology** (`calm-technology`): Technology should require minimal attention, inform via the periphery and move to the center only when needed (Weiser & Brown; Amber Case). Core to notification design.
  *Source:* [Calm Technology – Principles](https://calmtech.com/)
- **Capability transparency** (`capability-transparency`): For open-ended and AI products, make clear what the system can do and how well: example inputs, example outputs and a plain statement of limits at first use. An empty prompt box is a blank slate, and many people cannot articulate a good request unaided.
  *Source:* [Amershi et al. (CHI 2019) – Guidelines for human-AI interaction](https://www.microsoft.com/en-us/research/uploads/prod/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf)
- **Choice overload** (`choice-overload`): Too many options overwhelm people and can reduce decisions and satisfaction. Curate, compare side by side, and recommend.
  *Source:* [Laws of UX – Choice Overload](https://lawsofux.com/choice-overload/)
- **Deceptive (dark) patterns** (`deceptive-patterns`): Design that tricks users into acting against their interests (sneaking, roach motel, confirmshaming, preselection, fake urgency). Each inverts a real principle; use as anti-examples.
  *Source:* [Deceptive.design – Types of deceptive pattern](https://www.deceptive.design/types)
- **Earned friction** (`earned-friction`): Step count is not the measure. A step earns its place when it produces something the person can see (personalization, a working setup) or is required for the next action; steps that are confusing or whose answers go unused are removed. Judge a step by activation or revenue, not by flow completion.
  *Source:* [RevenueCat – Everlove onboarding experiment](https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment)
- **Endowed progress, honestly** (`endowed-progress`): People persist more toward a goal they have visibly started. Credit steps that are really done (account created, data imported) and show the short remaining distance. Invented progress backfires, and the original evidence comes from loyalty cards, not software.
  *Source:* [Nunes & Drèze (2006) – The endowed progress effect](https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html)
- **Error prevention** (`error-prevention`): Better than good error messages is a design that prevents problems: constraints, good defaults, confirmation for irreversible acts. Nielsen #5, Shneiderman #5.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Goal-gradient effect** (`goal-gradient`): Motivation to complete a task increases with proximity to the goal. Show progress clearly, and credit steps already done.
  *Source:* [Laws of UX – Goal-Gradient Effect](https://lawsofux.com/goal-gradient-effect/)
- **Graceful degradation** (`graceful-degradation`): Technology should work even when it fails: offline modes, read-only fallbacks and visible connection status instead of hard failure.
  *Source:* [Calm Technology – Principles](https://calmtech.com/)
- **Gradual engagement** (`gradual-engagement`): Replace the sign-up form as step one with real use as a guest. Convert the guest to an account at a commit point (save, share, sync, buy): a skippable prompt first, a hard wall only when there is something to lose.
  *Source:* [Luke Wroblewski – Sign up forms must die](https://alistapart.com/article/signupforms/)
- **Guidance fails closed** (`guidance-fails-closed`): A hint that cannot be shown properly is not shown. If a step's target is missing, hidden at this width or cannot fit, skip the step; never float an orphan card, point off screen or render without a reachable close button.
  *Source:* [Microsoft Learn – Teaching tip](https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/teaching-tip)
- **Help users recognize, diagnose, and recover from errors** (`error-recovery`): Error messages in plain language that precisely state the problem and constructively suggest a fix, shown where the error is. Nielsen heuristic #9.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Hints have rules** (`hints-have-rules`): A hint is a record, not a popup: eligibility from behaviour, a cooldown between hints, a cap on views, cancellation once the feature is used or the hint dismissed, an end date, and state stored per person across devices.
  *Source:* [Apple – Make features discoverable with TipKit (WWDC23)](https://developer.apple.com/videos/play/wwdc2023/10229/)
- **Just-in-time permission** (`just-in-time-permission`): Ask for a permission when the person first uses the feature that needs it, after one sentence on what they get. Never fire the system prompt on launch or page load, and never after a no to your own ask: on Android two denials block the prompt for good, and on the web about one in ten desktop prompts is granted.
  *Source:* [Apple HIG – Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)
- **Learn by doing** (`learn-by-doing`): People grasp and retain an interaction by performing it, not by viewing instructions about it. Teach through the person's first real task, with error recovery built in, instead of slides, videos or a reading-first tour.
  *Source:* [Apple HIG – Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding)
- **Locus of attention** (`locus-of-attention`): Attention is a single spotlight; feedback and mode indicators outside it are missed. Put status and errors where the user is looking.
  *Source:* [Raskin Center – Core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)
- **Mental model** (`mental-model`): Users' internal belief about how a system works, built from prior experience with other products. Match it, or teach the new model explicitly through the UI.
  *Source:* [NN/g – Mental Models and User Experience Design](https://www.nngroup.com/articles/mental-models/)
- **No blank slate** (`no-blank-slate`): A first-run screen is never just empty. It says what will appear there and offers one primary action to fill it, plus a template, an import from the tool being left, or clearly labelled sample data.
  *Source:* [NN/g – Designing empty states in complex applications](https://www.nngroup.com/articles/empty-state-interface-design/)
- **One guidance surface at a time** (`one-guidance-at-a-time`): Show one hint, prompt or announcement at a time, attached to one action. Stacked popups get dismissed unread, and nothing instructional belongs before the person has had value or straight after login.
  *Source:* [NN/g – Popups: 10 problematic trends and alternatives](https://www.nngroup.com/articles/popups/)
- **Paradox of the active user** (`active-user-paradox`): Users never read manuals; they start using software immediately and stick with what they know. Put guidance in context, at the moment of need.
  *Source:* [Laws of UX – Paradox of the Active User](https://lawsofux.com/paradox-of-the-active-user/)
- **Preserve state** (`preserve-state`): Remember where users left off (scroll, filters, drafts, open panels) across sessions and devices so they can resume.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Protect users' work** (`protect-users-work`): Users should never lose work to their own errors, network problems or software failures; continuous autosave is the baseline. Raskin: a computer shall not harm your work.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Pull over push** (`pull-over-push`): Help triggered by what the person is doing (pull) is used; help pushed at them out of context, on app open or page load, is skipped and forgotten. Tutorials do not improve task performance: in a 70-user test, people who skipped did as well as people who read.
  *Source:* [NN/g – Onboarding tutorials vs. contextual help](https://www.nngroup.com/articles/onboarding-tutorials/)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Resumption, not memory** (`resumption-not-memory`): People tend to resume a task they left unfinished (the Ovsiankina effect); the claim that they remember it better (Zeigarnik) does not replicate. Design unfinished setup to be easy to pick up again: saved at every step, with one visible way back in.
  *Source:* [Ghibellini & Meier (2025) – Zeigarnik and Ovsiankina effects, a meta-analysis](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html)
- **Role-aware first run** (`role-aware-first-run`): The person who creates a workspace and the person invited into it have different first runs. The invitee skips setup, sees who invited them and lands in the thing they were invited to; admin configuration is a separate path from member adoption.
  *Source:* [Appcues – Onboarding invited users](https://www.appcues.com/blog/user-onboarding-strategies-invited-users)
- **Safe exploration** (`safe-exploration`): People explore and learn when they're confident they can back out without harm. Undo, preview and cancel enable learning by doing.
  *Source:* [Tidwell – Common Ground pattern language](https://www.mit.edu/~jtidwell/common_ground_onefile.html)
- **Smart defaults** (`smart-defaults`): Pre-fill the option most users want when a clear winner exists, and make it easy to change. Abused defaults become the 'preselection' dark pattern.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **User control and freedom** (`user-control-freedom`): Users act by mistake and need a clearly marked 'emergency exit': cancel, back, undo and redo. Nielsen heuristic #3.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **User-started guidance** (`user-started-guidance`): A tour the person starts is completed about twice as often as one fired on a timer. Aim for one step, three at most, on one screen; offer the tour from a checklist item or the Help menu and keep it replayable.
  *Source:* [Atlassian Design System – Spotlight](https://atlassian.design/components/spotlight)
- **Value before the ask** (`value-before-ask`): Let people get something from the product before asking for an account, a permission, a payment, a rating or an invite. Sort every pre-value step into needed now, later or never, and delay everything that is not needed for first value.
  *Source:* [Android – Onboarding pattern](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding)
- **Visibility of system status** (`visibility-of-system-status`): Keep users informed about what is going on through appropriate feedback within a reasonable time. Nielsen heuristic #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
