# 19 — Onboarding & the New-User Experience

Research notes for the "onboarding" category: everything between a person's first visit and the moment the product has done its job for them once, plus the guidance that continues afterwards (tips, checklists, announcements). Each section: rules of thumb → evidence → platform differences → anti-patterns. Every claim has an inline link; the full source list is at the end.

Notes on evidence quality:
- **Strong / quantitative:** NN/g tutorial test (n=70), Google's permission-prompt study (40M+ users), Conrad et al. progress-indicator experiments, Kivetz et al. goal-gradient field study, Huang et al. registration field experiment, the default-effect and choice-overload meta-analyses, Grossman & Fitzmaurice ToolClips (CHI 2010).
- **Platform and design-system rules:** Apple HIG and TipKit, Android developer guides, WCAG 2.2, ARIA APG, NIST SP 800-63B, Atlassian, Shopify, Primer, Carbon, Fluent, Cloudscape. Normative, rarely with numbers.
- **Vendor data:** Chameleon, UserGuiding, Userpilot, Appcues, Pendo, RevenueCat, Airship, AppsFlyer. Large samples, but each vendor sells the thing it measures and defines its metrics differently. Use the direction, not the absolute number.
- **Company anecdotes:** Duolingo, Twilio, Canva, Microsoft passkeys, Everlove. One company each, usually no sample size.
- §16 lists popular statistics that did not survive a source check. Do not repeat them.
- Sources compiled 2026-12-07. A few pages could not be fetched; those are marked *unverified* where they appear.

Companion files: [03-forms.md](./03-forms.md) (signup form mechanics) · [04-data.md](./04-data.md) (empty states) · [05-collaboration.md](./05-collaboration.md) (invites) · [06-feedback-overlays.md](./06-feedback-overlays.md) (dialogs, tooltips, permission-denied states).

---

## 0. TL;DR (the 16 rules)

1. **Test with no onboarding first.** A tour is evidence of a UI problem. People who skipped a tutorial did as well as people who read it.
2. **Get to first value, then ask.** Sort every pre-value step: needed now, later, or never. Delay accounts, permissions, invites, profile and payment until the step that needs them.
3. **Help is pulled, not pushed.** Trigger guidance from what the person is doing. Nothing instructional fires on app open or page load.
4. **One guidance surface at a time.** Never stack a welcome modal, a tour, a what's-new card and a chat greeting.
5. **Tours: 1 step by default, 3 at most, started by the user.** Never across pages. Judge by activation, never by tour completion.
6. **Every first-run empty screen says what will appear there and offers one action to fill it,** plus a template, import or sample-data path.
7. **Ask only questions whose answers visibly change the next screen.** Say why you ask. Keep the answers editable.
8. **Preselect the recommended option.** New users are the people most prone to choice overload.
9. **Checklists: 5 items at most, ticked by real product events, dismissible, reopenable.** Credit only steps that are really done.
10. **Permissions: ask when the feature is first used.** One benefit sentence before the system prompt. A denial leaves a working product.
11. **Progress indicators must not discourage.** Easy steps first; no "Step 1 of 12"; save every step and resume where the person left off.
12. **Hints have rules:** eligibility from behaviour, one at a time, a cooldown, a view cap, cancelled once the feature is used, dismissal stored per user across devices.
13. **A tour step with buttons is a dialog, not a tooltip.** It has a name, takes Escape, never auto-advances, and is skipped when its target is missing.
14. **Invited people get their own short path** into the thing they were invited to, not the creator's setup.
15. **Size the announcement to the change:** label, then tip, then banner, then modal. Upsells never use teaching surfaces.
16. **Measure against a holdout.** Activation is an event that predicts retention; keep a group of new users with no tours or tips and compare.

---

## 1. What onboarding is for

### Rules of thumb
1. Onboarding succeeds when the person gets the outcome they came for, not when they have seen the features.
2. Define three moments and design backwards from the last:
   - **Setup:** the minimum the product needs before it can deliver value.
   - **First value ("aha"):** the first time it delivers.
   - **Habit:** first value repeated at the product's natural frequency.
3. Pick one activation event, with a time window, and measure it against completed signups.
4. Assume people act before they read. The default path must produce output immediately.
5. Onboarding does not end on day 1. Later features are onboarded too, on first use.

### Evidence
- **People skip instructions and start working** — [NN/g, Paradox of the active user](https://www.nngroup.com/articles/paradox-of-the-active-user/), after Carroll & Rosson 1987: "Users never read manuals but start using the software immediately."
- **Teaching through the first real task beats reading** — Carroll's minimalist instruction replaced a 94-page manual with 25 cards and users finished in roughly half the time ([summary](https://www.instructionaldesign.org/theories/minimalism/); original data second-hand). Principles: start immediately on meaningful tasks, minimize reading, build in error recovery.
- **Activation benchmarks** — [Lenny Rachitsky & Yuriy Timen survey](https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate), 500+ products, self-reported: average **34%**, median **25%** (SaaS 36% / 30%). Activated users should retain at least 2× better than the rest.
- **The metric must be causal** — [same author](https://www.lennysnewsletter.com/p/how-to-determine-your-activation): "A good activation metric is causal for your retention, not just correlative." Find candidates in data, then confirm by experiment.
- **The first week carries the risk** — [Amplitude](https://www.amplitude.com/blog/7-percent-retention-rule), 2,600+ companies: "69% of top day seven performers were also top three-month performers." [Mixpanel 2024](https://mixpanel.com/blog/2024-mixpanel-benchmarks-report), 7,700 customers: average week-one retention fell from 50% to 28%. Both correlational, both from analytics vendors.
- **Practitioner frameworks agree on the shape:**
  - [Samuel Hulick](https://intercom.com/blog/podcast-samuel-hulick-onboarding/): onboarding is "less a question of getting people from A to B in your app and more from A to B in their lives."
  - [Wes Bush, Bowling Alley](https://productled.com/book/playbook/chapter-5-frictionless-onboarding): mark each step green (necessary), yellow (introduce later) or red (remove). In-product "bumpers" are checklists, tooltips and empty states.
  - [Krystal Higgins](https://blog.adobe.com/en/publish/2022/01/06/krystal-higgins-better-user-onboarding): "The best onboarding experiences guide people as they interact, instead of explaining things in narrative form."
  - [Intercom](https://www.intercom.com/blog/trial-users-first-use): focus on the job, show rather than tell, remove non-essential steps.

---

## 2. Friction: which steps to keep

"Fewer steps" is the wrong rule. The evidence supports "no step before value unless it buys the user something they can see".

### Rules of thumb
1. A step earns its place if it produces personalization the person sees, or is required for the next action to work.
2. Remove steps that are confusing or whose answers go unused.
3. Judge a step by downstream activation or revenue, not by flow completion.

### Evidence

| Change | Result | Quality | Source |
|---|---|---|---|
| Moved sign-up "back a few steps" | "about a 20% increase in DAUs"; skippable soft walls before the hard wall added 8.2% | company anecdote | [Duolingo, First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) |
| Added a step that moved people into the product earlier (4 steps instead of 3) | "conversions went up 29%" | company experiment, second-hand | [Twitter, via LukeW](https://www.lukew.com/ff/entry.asp?1128) |
| Asked for registration at the start of a retail journey | 58% more registrations; registrants later bought 11% more often with 13% more revenue | randomized field experiment | [Huang et al. 2021](https://ideas.repec.org/a/inm/orisre/v32y2021i3p914-931.html) |
| Cut onboarding from 28 to 19 steps | completion 78.1% → 86.7%, but trial starts among paywall viewers fell 3.83% → 3.13%; net flat | A/B, n=24,000 | [Everlove, RevenueCat](https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment) |
| Personalized onboarding by design type | "10% increase in activation" | company anecdote | [Canva, Appcues](https://www.appcues.com/blog/canva-growth-process) |
| Added a use-case question | completion 93% → 91%, but "Not sure"/"Other" were 25% of answers | company anecdote | [Rows](https://rows.com/blog/post/experimenting-with-questions-and-hints-in-the-user-onboarding) |
| Form field count, 40,000 landing pages | conversion falls "slightly, but not as steeply as I expected"; textareas and dropdowns hurt most | observational | [HubSpot](https://blog.hubspot.com/blog/tabid/6307/bid/6746/which-types-of-form-fields-lower-landing-page-conversions.aspx) |

---

## 3. Accounts and sign-in

Form mechanics (labels, validation, autofill) are in [03-forms.md](./03-forms.md). This section covers when and how the account is asked for.

### Rules of thumb
1. **Try before signing up** wherever the product allows it. Convert the guest to an account at a commit point: save, share, sync, buy.
2. Soft prompt first ("Save your progress?" with "Later"), hard wall only when there is something to lose.
3. Offer federated sign-in and email side by side. Offer a passkey right after first sign-in, not only in settings.
4. Passwords: length and a breached-password check. No composition rules, no confirm fields, show/hide toggle, paste allowed.
5. Email codes beat email links: a code works across devices and keeps the original tab alive. Add "Open Gmail / Outlook" buttons, resend, and "wrong email?".
6. Block on verification only where identity matters (joining a team, payments). Otherwise let people start and remind them with a non-modal banner.

### Evidence
- **Login walls** — [NN/g](https://www.nngroup.com/articles/login-walls/): "we rarely have seen users more annoyed than when they come across a login wall." Acceptable for highly personal apps (banking, email).
- **App Store rule 5.1.1(v)** — [Apple](https://developer.apple.com/app-store/review/guidelines/): "If your app doesn't include significant account-based features, let people use it without a login." Rule 4.8 requires a privacy-preserving equivalent beside third-party login.
- **Gradual engagement** — [Wroblewski, Sign Up Forms Must Die](https://alistapart.com/article/signupforms/).
- **Sign-up form guidance** — [web.dev](https://web.dev/articles/sign-up-form-best-practices): "The best sign-up form is no sign-up form!" and "Don't double up your inputs."
- **Passwords** — [NIST SP 800-63B rev 4](https://pages.nist.gov/800-63-4/sp800-63b.html): "SHALL NOT impose other composition rules"; "SHALL NOT require subscribers to change passwords periodically"; check against compromised-password lists; allow password managers; minimum 15 characters single-factor, 8 with MFA.
- **Passkeys** — [Microsoft](https://www.microsoft.com/en-us/security/blog/2024/12/12/convincing-a-billion-users-to-love-passkeys-ux-design-insights-from-microsoft-to-boost-adoption-and-security/): sign-in success 98% with passkeys vs 32% with passwords; enrollment from settings "accounted for fewer than 1% of total enrollments"; decline button "Skip for now". [pixiv](https://web.dev/case-studies/pixiv-passkeys): 99% vs about 70%.
- **Magic links cost an app switch** — [NN/g](https://www.nngroup.com/articles/passwordless-accounts/); the "check your inbox" dead end and the inbox deep link — [Growth.design](https://growth.design/case-studies/sniper-link).
- **Deferred vs blocking verification:** no controlled public study found. Treat rule 6 as a default to test.

---

## 4. Welcome screens, carousels and tutorials

### Rules of thumb
1. Default: no carousel, no tutorial. Land on real content with one clear next action.
2. If the product is a new interaction paradigm, teach it by letting the person do the action safely, not by showing slides.
3. If a deck is unavoidable: 3 cards at most, one idea each, Skip visible from the first card.
4. Skip is permanent. The tutorial stays findable under Help.
5. No licence text, no colour-scheme pickers, no splash delay in the first run.

### Evidence
- **Tutorials do not improve performance** — [NN/g](https://www.nngroup.com/articles/mobile-tutorials/), 70 users, 4 apps: task success 91% for readers vs 94% for skippers (p=0.443); readers rated tasks *harder* (4.92 vs 5.49 of 7, p=0.047).
- **Skipped and forgotten** — [NN/g](https://www.nngroup.com/articles/onboarding-tutorials/): "Tutorials interrupt users, don't necessarily improve task performance, and are quickly forgotten." Exception: "a novel interaction paradigm like AR."
- **Deck-of-cards** — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/): "we don't recommend deck-of-cards onboarding"; "Instructional onboarding should not be used to supplement poor design"; "test the app with no onboarding before investing money into adding extra screens."
- **Apple HIG** — [Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding): "design a flow that's fast, fun, and optional"; "Teach through interactivity"; "Consider providing a collection of context-specific tips instead of a single onboarding flow"; "Postpone nonessential setup flows or customization steps." [Launching](https://developer.apple.com/design/human-interface-guidelines/launching): "The launch screen isn't a branding opportunity."
- **Android** — [Onboarding pattern](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding): show value before asking for permissions or an account; "a clear and persistent option to skip"; "Provide a way to skip and resume later"; don't use one input per screen.
- **Material (legacy M1)** — [Onboarding](https://m1.material.io/growth-communications/onboarding.html): three models (Quickstart, Self-Select, Top User Benefits); a benefits carousel shows at most three; "Don't force education upfront."

---

## 5. Permissions

Recovery after a denial is in [06-feedback-overlays.md](./06-feedback-overlays.md) (`feedback-permission-denied`). This section covers the first ask.

### Rules of thumb
1. Ask when the person first uses the feature that needs the permission. At launch only if the product cannot work without it (a navigation app and location).
2. Before the system prompt, one sentence saying what they get. After a "no" to your own ask, do not fire the system prompt.
3. A denial leaves a working product with an inline "off" state and a way to turn it on later. No nagging.
4. Good trigger moments for notifications: after scheduling a first task, following something, placing an order, tapping a bell.

### Platform differences

| | iOS | Android 13+ | Web |
|---|---|---|---|
| Default | No notifications until granted | "notifications are off by default" | Blocked until granted |
| Your own screen before the prompt | One button ("Continue"), **no cancel**, must lead to the system alert | Explanation **must be cancellable** | Site-owned soft ask; real prompt only on a positive signal |
| Cost of a bad ask | One system prompt, then Settings | **Two denials = never asked again** | Origin blocked; low accept rates get the quiet prompt |
| Softer option | Provisional authorization: quiet delivery, no prompt | Wait until the third or fourth launch | Inline toggle next to the feature |
| Extra rules | Tracking (ATT): no incentives, no fake alert, no arrow at Allow | Target API 33+ or the prompt fires at startup | — |

Sources: [Apple HIG Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy), [Apple, Asking permission to use notifications](https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications), [Android, Request runtime permissions](https://developer.android.com/training/permissions/requesting), [Android notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission), [web.dev, Permission UX](https://web.dev/articles/push-notifications-permissions-ux).

### Evidence
- **Web notification prompts are rarely granted** — [Google, USENIX Security 2021](https://research.google/pubs/pub49767/), 40M+ users: notifications are 74% of all permission prompts, with "only a 10% grant rate on desktop" and 21% on Android.
- **Tracking prompt** — [AppsFlyer 2025](https://www.appsflyer.com/company/newsroom/pr/post-att-growth/): about 50% consent globally (denominator not stated).
- **Push opt-in** — [Airship 2026](https://www.airship.com/blog/your-guide-to-airships-mobile-app-push-notification-benchmarks-for-2026/): Android and iOS opt-in now near parity. Airship and [OneSignal](https://onesignal.com/mobile-app-benchmarks-2024) both report that a soft prompt before the system prompt raises opt-in (vendor data, no audited figure).

---

## 6. Setup questions, wizards and progress

### Rules of thumb
1. Each question changes the next screen: templates, defaults, path, checklist order. Show the change happen.
2. Start with the goal ("What do you want to do first?"), not demographics. One line of "why we ask". Fewer than ten choices on a screen.
3. Preselect the recommended option. A default reads as a recommendation, so it must be the one that serves the person.
4. Answers stay editable in settings. "Not sure" must lead somewhere sensible.
5. A setup wizard is fine for infrequent configuration, if it can be left and resumed.
6. Progress: easy steps first; name at most about five steps; no bar is better than a bar that starts slow.
7. Long quizzes are for products where the answers build the plan (fitness, diet, finance). Measure lifetime value, not trial starts.

### Evidence
- **Questions that drive the product** — [Twilio](https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new): a role and use-case survey feeds a personalized page and an auto-assigned trial number; "62% improvement in first message activation."
- **Unused questions cost motivation** — [Growth.design, Blinkist](https://growth.design/case-studies/blinkist-user-onboarding): "personalization done wrong is worse than no personalization at all." Survey rules — [Growth.design, Grammarly](https://growth.design/case-studies/grammarly-onboarding-survey).
- **Defaults** — [Jachimowicz et al. 2019](https://ideas.repec.org/a/cup/bpubpo/v3y2019i02p159-186_00.html), meta-analysis of 58 studies, n=73,675: d = 0.68. Stronger when the default signals endorsement.
- **Choice overload** — averages to about zero ([Scheibehenne et al. 2010](https://ideas.repec.org/a/oup/jconrs/v37y2010i3p409-425.html)), but is significant under preference uncertainty and task difficulty ([Chernev et al. 2015](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)). New users are that case.
- **Progress indicators can raise abandonment** — [Conrad et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2910434): breakoff was 21.8% with a slow-then-fast bar, 14.4% constant, **12.7% with no bar**, 11.3% fast-then-slow.
- **Wizards** — [NN/g](https://www.nngroup.com/articles/wizards/): for novice users or infrequent processes; "Allow users to exit the wizard midway and save state."
- **Long quizzes** — [RevenueCat, Lose It!](https://www.revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short): trial starts rose with length up to diminishing returns; the same source says brief onboarding is "probably true for the majority of apps."
- **Effort raises value only on success** — [Norton, Mochon & Ariely 2012](https://dash.harvard.edu/server/api/core/bitstreams/7312037d-2473-6bd4-e053-0100007fdf3b/content): builders valued their work 63% higher; the effect "dissipated" when the build failed. Make the first build impossible to fail.

---

## 7. The blank slate

General empty-state mechanics (loading vs empty vs filtered-empty) are in [04-data.md](./04-data.md) (`data-empty-states`). This section covers the first-run case.

### Rules of thumb
1. A first-run screen is never just empty. It says what will appear and gives one primary action to fill it.
2. Offer up to three ways in: a template matched to the stated goal, import from the tool they are leaving, and sample data or a generated first draft.
3. Sample content is labelled as sample, removable in one action, and kept out of real reports and billing.
4. Pre-fill the first object (name, columns, defaults) and let the person edit it.
5. A dashboard with many empty widgets demotes their buttons so six primaries do not compete.
6. First-use copy welcomes and explains. No-results copy is different.

### Evidence
- [NN/g, Empty states](https://www.nngroup.com/articles/empty-state-interface-design/): "Do not default to totally empty states"; "Provide direct pathways (i.e., links) to getting started with key tasks."
- [Shopify, Empty state](https://shopify.dev/docs/api/app-home/patterns/compositions/empty-state): "Name the cause in the heading and put the next step in the action"; up to two actions; "An empty resource and a filter that matched nothing need different wording."
- [Carbon](https://carbondesignsystem.com/patterns/empty-states-pattern/): "Don't cover multiple options in one empty state"; "Don't use product-specific terms that the user may not yet understand."
- [Primer](https://primer.style/product/ui-patterns/empty-states/): one primary action that starts creation.
- Import as a first-class path — [Linear importers](https://linear.app/docs/import-issues).
- Sample data lifting activation by a stated percentage: **no sourced figure exists.** It is reasonable practice, not a proven lever.

---

## 8. In-product guidance: which component

| Component | Use it for | Limits |
|---|---|---|
| Empty state | The first action in a space | 1 primary, at most 1 secondary action |
| Inline hint | Explaining a control while the surrounding UI must stay visible | 1–2 sentences |
| Tip / teaching bubble | One non-obvious feature the person has not found | ≤ 2 sentences; feature takes ≤ 3 actions; one at a time |
| Beacon + bubble | Low-interrupt pointer the person opens themselves | Target ≥ 24px; no pulse under reduced motion |
| Spotlight / tour | A moved feature, or a short sequence on one screen | Aim for 1 step; 3 at most; never across pages |
| Checklist / setup guide | Several independent setup tasks | ≤ 5 items; auto-completes; dismissible |
| Embedded video | Long, unfamiliar, multistep tasks | Opt-in, duration shown, captions, chapters |
| Sample-data sandbox | Products that need data before they show value | Clearly labelled |
| Help panel | Complex consoles | Opened by the user |
| Modal | Critical, or a large change | Rare; never on first paint |

### Evidence
- **Tour size** — [Atlassian Spotlight](https://atlassian.design/components/spotlight) (read from the [package docs](https://app.unpkg.com/@atlaskit/spotlight@4.2.10/files/constellation/index/usage.mdx)): "Aim for a single step"; tours have at most three steps on one screen; headline 27 characters, body 75, button 24 (15 in a tour); "If your UI needs frequent spotlights, simplify the core experience first"; "Don't use spotlights for upsells."
- **User-started beats automatic** — [Chameleon](https://www.chameleon.io/blog/mastering-product-tours): click-triggered tours complete at 67% vs 31% for timed ones. [Chameleon 2024](https://www.chameleon.io/benchmark-report-24): 64% when launched from a checklist vs a 33.5% average; five-step tours 21.6%.
- **Length** — [UserGuiding](https://www.userguiding.com/blog/user-onboarding-stats/), 974 tours: 2–3 steps 28.0%, 4–6 steps 22.5%, 7+ steps 13.7%; the vendor notes "correlation, not causation". Absolute completion differs by vendor (19.5%, 33.5%, 61%) because definitions differ. None ties completion to retention.
- **One hint at a time** — [NN/g, Instructional overlays](https://www.nngroup.com/articles/mobile-instructional-overlay/): users "dismiss them quickly and do not read thoroughly"; some "expected to be able to interact with it." [Fluent](https://cdn.jsdelivr.net/npm/@fluentui/react-examples@8.34.4/src/react/Coachmark/docs/CoachmarkBestPractices.md), [Primer](https://primer.style/design/ui-patterns/feature-onboarding) ("one teaching bubble at a time", about 160 characters), [Salesforce Lightning](https://v1.lightningdesignsystem.com/guidelines/user-engagement/patterns/) ("Don't display multiple prompts on the screen at the same time").
- **Tips are not tours** — [Apple TipKit](https://developer.apple.com/documentation/tipkit): "Don't use tips to guide people through your app, or for advertising and promotion purposes." [HIG, Offering help](https://developer.apple.com/design/human-interface-guidelines/offering-help): "If a feature requires more than three actions, it's probably too complicated for a tip."
- **No unprompted guidance in complex tools** — [Cloudscape](https://cloudscape.design/patterns/general/onboarding/): "Don't surface unprompted guidance."
- **Tooltips are not for essentials** — [NN/g](https://www.nngroup.com/articles/tooltip-guidelines/): "Don't use tooltips for information that is vital to task completion."
- **Video in context** — [Grossman & Fitzmaurice, CHI 2010](https://research.autodesk.com/app/uploads/2023/03/toolclips-an-investigation-of.pdf_recbnW20cbxDanglq.pdf): short clips in tooltips let users complete 7 times as many unfamiliar tasks as a help site. [NN/g, Instructional video](https://www.nngroup.com/articles/instructional-video-guidelines/): show duration, captions, chapters.

---

## 9. Checklists

### Rules of thumb
1. Five items at most, ordered by value to the person, not by your setup order.
2. Items tick from real product events, never from clicking the checklist.
3. Credit steps already done ("Account created"). Never invent progress.
4. Show how much is left ("2 of 5"). Each item can launch its own short guide.
5. It collapses, can be hidden, can be reopened from Help, and never covers the control in focus.
6. Most people will not finish it. The first two items must be the ones that matter.

### Evidence
- [Shopify, Onboarding](https://shopify.dev/docs/apps/design/user-experience/onboarding): "Avoid more than five steps"; "discrete steps that are automatically marked as complete"; dismissible; finish later.
- **Completion is low** — [Userpilot](https://userpilot.com/blog/product-metrics-benchmark/), 547 companies: average 19.2%. [Appcues survey](https://www.appcues.com/blog/product-adoption-benchmarks), n=194: 3.7 steps and 62% (self-reported).
- **Visible, short remaining distance motivates** — [Kivetz, Urminsky & Zheng 2006](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf): a 12-stamp card with 2 bonus stamps was completed 20% faster than a 10-stamp card.
- **Endowed progress** — [Nunes & Drèze 2006](https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html): artificial advancement raises persistence. The study used loyalty cards; applying it to software checklists is an extrapolation, and [faked progress can backfire](https://growth.design/case-studies/zeigarnik-effect).
- **Not Zeigarnik** — [Ghibellini & Meier 2025](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html), meta-analysis: "no memory advantage for unfinished tasks but … a general tendency to resume tasks." An unfinished checklist prompts resuming; it does not make people remember the product.

---

## 10. Timing and frequency

### Rules of thumb
1. Nothing instructional on app open, page load or straight after login.
2. Trigger on context: the second or third visit to a view, or right after a related action.
3. Never interrupt a task. Non-modal by default.
4. Every hint is a record with rules:

```
eligible  = rules(events, params)        // e.g. opened the view ≥ 3 times AND never used the feature
show when   eligible && !invalidated && cooldownElapsed && nothingElseShowing
invalidate  on feature use, on dismiss, or after maxImpressions
cooldown    ≥ 24h between any two hints; longer after a dismissal
campaign    startAt, endAt
state       stored per user on the server, synced across devices
```

5. A skipped tutorial never returns unprompted. A Help menu holds "Restart tour", "What's new" and the checklist.

### Evidence
- [Apple, WWDC23 TipKit](https://developer.apple.com/videos/play/wwdc2023/10229/): event-based eligibility rules; display frequency (".daily if I want to have one tip show every 24 hours"); `.maxDisplayCount(5)`; invalidate when the person performs the action.
- [Apple, WWDC24 TipKit](https://developer.apple.com/videos/play/wwdc2024/10070/): tip groups "present them one at a time"; a weekly frequency "allows … time to discover … features on their own"; display state syncs so "someone doesn't need to dismiss the same tip on more than one of their devices."
- [Material M1, Feature discovery](https://m1.material.io/growth-communications/feature-discovery.html): not on app open; "don't display more than one per session"; after a dismissal wait "a more substantial period of time"; "Show feature prompts to users who have not tried those features."
- [NN/g, Popups](https://www.nngroup.com/articles/popups/): "never show a popup before users can glean value"; "don't show popups right away" after login.
- [NN/g, Modal & nonmodal](https://www.nngroup.com/articles/modal-nonmodal-dialog/): "Do not use modal dialogs for nonessential information that is not related to the current user flow."
- [Primer](https://primer.style/design/ui-patterns/feature-onboarding): timebox campaigns, cap views, respect dismissals; "Avoid showing more than two alerts at once."
- [Microsoft TeachingTip](https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/teaching-tip): tips "should not contain information or options that are critical"; stagger them across sessions.

---

## 11. Announcing changes to existing users

### Rules of thumb
1. Decide first: is the feature **moved** (inform, one spotlight at its new place) or **changed** (educate, a tip at first use)?
2. Size the surface to the change: "New" label → tip → banner → modal. Modals only for large, impactful updates.
3. What's new lives in a pull surface (bell or Help menu with an unread dot), not a deck at login.
4. Show a hint only to people who have not used the feature.
5. Redesigns: advance notice, opt-in preview, temporary switch back, feedback link, then "what we improved".
6. Upgrade prompts belong at the limit the person just hit, with a neutral "Not now". Never in a tip or spotlight.

### Evidence
- [Atlassian, Feature discovery](https://atlassian.design/foundations/content/designing-messages/feature-discovery): "Determine if you need to inform (a feature has moved) or educate"; "Find your work faster" rather than "New search".
- [Primer](https://primer.style/design/ui-patterns/feature-onboarding): "Don't use a page banner to spotlight a small feature change"; labels are "a softer way to highlight new features."
- [NN/g](https://www.nngroup.com/articles/onboarding-tutorials/): a what's-new walkthrough at login interrupted the task and failed to explain the changes.
- [Sedley & Müller, CHI 2013](https://research.google.com/pubs/archive/41221.pdf): the change-aversion framework used for the Google Drive launch (case study, not a controlled experiment).
- [Amershi et al., CHI 2019](https://www.microsoft.com/en-us/research/uploads/prod/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf), G18: "Notify users about changes."

---

## 12. Accessibility of guidance UI

### Rules of thumb
1. **Roles.** A tour step with buttons is a non-modal dialog whose headline is its accessible name and includes the step count. `role="tooltip"` never receives focus and never holds buttons.
2. **Focus.** First step: focus stays near the target. Later steps take focus, then return it to the target. The close button is first in tab order. Escape exits. Focus goes somewhere sensible when the step closes.
3. **No timing.** No auto-advance, no hint that disappears on a timer.
4. **Hover content** can be dismissed without moving the pointer, can be hovered, and stays until dismissed.
5. **Nothing covers the focused control.** Docked checklists and launchers collapse on Escape; add `scroll-padding`.
6. **Targets** are at least 24×24 CSS px (44 on touch, per [08-mobile-web.md](./08-mobile-web.md)).
7. **Motion.** Beacon pulses, spotlight zooms and auto-scroll stop under `prefers-reduced-motion`.
8. **Missing target.** If a step's target is absent or hidden at this width, skip the step. If it is off-screen, scroll it in. If the card cannot fit, do not render it.

### Building blocks

| Need | Use | Status |
|---|---|---|
| Welcome or benefits modal | `<dialog>.showModal()` | Baseline widely available |
| Tour step that survives clicks on the target | `popover="manual"` + your own Escape handler | Baseline widely available |
| Bubble opened from a beacon | `popover="auto"` (light dismiss, Escape) | Baseline widely available |
| Hover hint | `popover="hint"` | Check support |
| Placement next to the target | CSS anchor positioning with `position-try-fallbacks`, `position-visibility: anchors-visible` | Baseline **newly** available (January 2026); keep a JavaScript fallback |

### Evidence
- WCAG 2.2: [1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html), [2.4.11 Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [2.5.8 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- ARIA APG: [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) ("Tooltip widgets do not receive focus"), [Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- [Atlassian Spotlight accessibility](https://app.unpkg.com/@atlaskit/spotlight@4.2.10/files/constellation/index/usage.mdx): "The headline serves as the accessible name"; focus order as in rule 2; "Make sure the arrow and spotlight aren't cut off by the browser edges"; "Don't reference things the user can't see at that moment."
- MDN: [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using), [anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/anchor-name).
- Missing targets: [Shepherd.js](https://docs.shepherdjs.dev/guides/usage/) (`skipMissingElement`, `showOn`); [Microsoft TeachingTip](https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/teaching-tip) closes rather than render without a reachable close button.

---

## 13. Words

1. **Headline = the outcome**, starting with a verb. "Find your work faster", not "New search".
2. **Budgets** (Atlassian, the strictest published): headline 27 characters, body 75, button 24. Primer allows about 160 characters per bubble; Apple 1–2 sentences.
3. **Buttons say what happens.** "Create first project" over "Get started" over "OK". In tours: "Next", then "Done". For one tip: "Got it".
4. **Declining is neutral and equal in weight.** "Start tour" / "Not now". No guilt in the decline label.
5. **Skip** skips a flow. **Not now** defers one offer, which means you re-offer later, with a cap. No published source sets this rule; it is convention.
6. **Tone:** conversational, no jargon the person has not met yet, no jokes at their expense.

Sources: [Atlassian](https://atlassian.design/foundations/content/designing-messages/feature-discovery), [NN/g, UI copy](https://www.nngroup.com/articles/ui-copy/), [Primer](https://primer.style/design/ui-patterns/feature-onboarding), [PatternFly, Guided tours](https://v5-archive.patternfly.org/ux-writing/guided-tours), [Carbon](https://carbondesignsystem.com/patterns/empty-states-pattern/), [deceptive.design, Confirmshaming](https://www.deceptive.design/types/confirmshaming).

---

## 14. Special cases

### 14.1 Teams and B2B
1. The creator's path and the invited person's path are different flows.
2. The invited person sees who invited them, signs in once, and lands in the thing they were invited to, with their own short checklist. No workspace questions.
3. A matching email domain offers "Join your team's workspace" before "Create new".
4. Inviting teammates is skippable; "Copy invite link" is the low-effort option; re-offer it when the person first shares or assigns something. There is no published data on invite timing.
5. Admin setup (sign-on, domain, billing) is a separate checklist from the member first run.

Sources: [Appcues, Invited users](https://www.appcues.com/blog/user-onboarding-strategies-invited-users), [WorkOS](https://workos.com/blog/b2b-saas-onboarding-organizations-users.md), [Slack, Manage how people join](https://slack.com/help/articles/115004856503-Manage-how-people-join-your-workspace). Invite mechanics: [05-collaboration.md](./05-collaboration.md).

### 14.2 Developer tools
1. A working test key on the first screen, already inlined in a copy-paste snippet.
2. The first success is visible in the product (the request in a log, the message on a test phone).
3. Company details, compliance and billing wait until go-live.

Sources: [Stripe](https://docs.stripe.com/get-started) (a sandbox with working keys, no registration needed from the CLI), [Twilio](https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new) (trial number assigned automatically).

### 14.3 AI and blank-canvas products
1. An empty prompt box is a blank slate. Show 4–6 broad examples of what to ask, not novelty ones.
2. State limits once, plainly, at first use. No "magic".
3. After each answer, offer 2–3 follow-ups.
4. "What can you do?" returns an accurate answer.
5. Offer templates, galleries and pickers beside the text box; many people cannot articulate a good prompt.

Sources: [Amershi et al., CHI 2019](https://www.microsoft.com/en-us/research/uploads/prod/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf) (G1 "Make clear what the system can do", G2 "how well"), [Google PAIR, Mental models](https://pair.withgoogle.com/chapter/mental-models/) ("Be up-front about what your product can and can't do"), [NN/g, New AI users](https://www.nngroup.com/articles/new-AI-users-onboarding/) (n=6: "Broad examples invite exploration"), [NN/g, Prompt suggestions](https://www.nngroup.com/articles/prompt-suggestions/). Nielsen's "[articulation barrier](https://jakobnielsenphd.substack.com/p/prompt-driven-ai-ux-hurts-usability)" percentages are an estimate, not a measurement.

### 14.4 Paywalls and trials
1. Show the paywall after the first session has produced something personal (a result, a plan, a first lesson). This satisfies both Apple's guidance and the mobile data below.
2. An honest trial explanation, an obvious close, no countdown.
3. Where value needs paid features to show, consider a reverse trial; the downgrade keeps the person's data.
4. Measure lifetime value and refunds, not day-0 conversion.

Evidence, with caveats:
- [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/onboarding): "Prefer letting people experience your app or game before prompting them for ratings or purchases."
- [RevenueCat 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/): "82% of trial starts occur the same day a user installs an app." [2026](https://www.revenuecat.com/state-of-subscription-apps-2026/): hard paywalls convert 10.7% vs 2.1% for freemium. Correlational: apps that choose hard paywalls differ in category and intent.
- [Totango 2012](https://www.slideshare.net/slideshow/2012-saa-s-conversions-benchmark/14325732): trials without a card produced more customers end to end (1.2% vs 0.6%). Old, thin method.
- [Kyle Poyar, Reverse trials](https://kylepoyar.substack.com/p/your-guide-to-reverse-trials).

---

## 15. Measuring

1. **Activation** = the early action (or combination) that best predicts retention, inside a fixed window, divided by completed signups. Confirm it by experiment.
2. **Holdout:** 5–10% of new users see no tours or tips (empty states stay) for at least four weeks. Compare activation, day-7 and day-30 retention, and support contacts.
3. **Tour and checklist completion are diagnostics.** A team can raise completion and leave activation flat (§2, Everlove).
4. **First-run usability test:** five people, fresh accounts, no help. Time to first value, where they stall, whether they read any tip. Run it with and without the onboarding.
5. **Redesigns:** repeated in-product satisfaction sampling alongside behaviour.

Sources: [Lenny Rachitsky](https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate), [Spotify Confidence, Holdout group](https://confidence.spotify.com/glossary/holdout-group), [Statsig, Holdout testing](https://statsig.com/perspectives/holdout-testing-the-key-to-validating-product-changes), [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/), [Sedley & Müller 2013](https://research.google.com/pubs/archive/41221.pdf).

---

## 16. Statistics that failed a source check

| Claim | What the source actually is |
|---|---|
| "40–60% of trial users use the product once and never return" | An uncited rule of thumb in a [2017 Intercom post](https://www.intercom.com/blog/learn-nurture-new-signups-beyond-free-trial) |
| "77% of users stop using an app within 3 days" | [2015 Android data](https://andrewchen.com/new-data-shows-why-losing-80-of-your-mobile-users-is-normal-and-that-the-best-apps-do-much-better/) about daily active users lost, not people who quit |
| "Structured onboarding gives 50% better retention" / "only 12% think onboarding is done well" | Gallup and Aberdeen figures about **employee** onboarding |
| Zeigarnik: "people remember unfinished tasks" | Does not replicate (§9) |
| Car-wash cards "34% vs 19%" | The paper is real; the figures were found only on secondary sites (original PDF *unverified*) |
| "Expedia made $12M by removing one field" | A 2010 conference talk; the field was confusing, so it says nothing about field count |
| "11 fields to 4 gave +120%" | No primary source found |
| "3–5 checklist items is optimal" | Vendor blogs only; use Shopify's five-step ceiling |
| "Users read 3–5 words of a tip" | Stated by Microsoft with no citation |
| "Sample data raises activation 15–50%" | Unsourced estimates |
| Slack "2,000 messages", Facebook "7 friends in 10 days" | Primary sources not located; illustrations of the method, not benchmarks |
| Salesforce in-app guidance limits (10 steps, 240 characters) | Official page could not be fetched (*unverified*); platform ceilings, not targets |
| "Soft prompts raise tracking opt-in 20–40 points" | Unsourced |

---

## 17. Anti-patterns

1. A swipe-through deck before the product.
2. A login wall in front of something that needs no account.
3. Notification, location and tracking prompts in a row at first launch.
4. A browser notification prompt on page load.
5. Setup questions followed by the same generic screen for everyone.
6. "Step 1 of 12."
7. "No data yet." and nothing else.
8. A seven-step tour that starts by itself and dims the page.
9. Welcome modal + cookie banner + what's new + chat greeting.
10. A checklist that ticks when clicked, cannot be hidden, and covers the Submit button.
11. A tip for a feature the person already uses; a tip that comes back on another device.
12. A tour card marked as a tooltip; a spotlight pointing at something that is not on screen.
13. The invited teammate asked to name a workspace.
14. An API key buried in settings behind company details.
15. "Ask me anything" over an empty box.
16. A modal for a minor feature; a redesign with no way back.
17. "No thanks, I'll figure it out myself."
18. A paywall with a countdown before anything has happened.
19. Celebrating tour completion.

---

## 18. Scenarios (Bad vs Good)

Defined in [scenarios/onboarding.json](./scenarios/onboarding.json), principles in [principles-onboarding.json](./principles-onboarding.json). Related patterns in other topics: `data-empty-states`, `collab-invite-flow`, `feedback-permission-denied`, `feedback-tooltip-touch`, `craft-tooltip-warmup`.

| # | Id | Platform | ✕ Don't | ✓ Do | § |
|---|---|---|---|---|---|
| 1 | `onboard-intro-carousel` | ios | Five-slide feature deck before the app | Straight into a first task with one hint in context | 4 |
| 2 | `onboard-login-wall` | mobile-web | Sign up before seeing anything | Use as a guest; "Save your progress?" with Later; wall at save | 3 |
| 3 | `onboard-permission-timing` | ios | Three system prompts at launch | Ask when the feature is first used, one benefit line first | 5 |
| 4 | `onboard-web-push-prompt` | desktop | Browser prompt on page load | Inline "Notify me" after a real action, then the prompt | 5 |
| 5 | `onboard-setup-questions` | all | Four questions, then the same empty dashboard | Each answer changes the next screen; recommended option preselected | 6 |
| 6 | `onboard-progress` | all | "Step 1 of 12" at 8% | Easy steps first, done steps credited, leave and resume | 6 |
| 7 | `onboard-first-project` | desktop | Blank canvas, "No items yet" | Template, import, or labelled sample data | 7 |
| 8 | `onboard-auto-tour` | desktop | Seven-step tour on first load | No tour; empty state leads; "Take the tour" in Help | 8 |
| 9 | `onboard-first-load-stack` | desktop | Welcome modal, cookie banner, what's new, chat bubble | One surface; the rest wait in a menu | 10 |
| 10 | `onboard-checklist` | desktop | Nine items ticked by clicking, cannot be hidden | Five items ticked by real events, collapsible, reopenable | 9 |
| 11 | `onboard-tip-rules` | all | Same tip every session, on every device | Eligibility, cooldown, view cap, cancelled on use, synced dismissal | 10 |
| 12 | `onboard-tour-step-dialog` | desktop | Tour card as a tooltip, auto-advancing | Named dialog with step count, focus handled, Escape, no timer | 12 |
| 13 | `onboard-tour-target-missing` | mobile-web | Spotlight points at a control hidden in the menu | Skip or swap the step; fail closed when it cannot fit | 12 |
| 14 | `onboard-invited-user` | desktop | Invitee gets the workspace wizard | "Maya invited you", straight into the shared item | 14.1 |
| 15 | `onboard-dev-first-call` | desktop | Company details before an API key | Test key inlined in a snippet; first request visible | 14.2 |
| 16 | `onboard-ai-first-prompt` | all | Empty box, "Ask me anything" | Broad examples, a limits line, follow-ups | 14.3 |
| 17 | `onboard-feature-announcement` | desktop | Modal for a small feature | "New" label, one tip at first use | 11 |
| 18 | `onboard-check-inbox` | all | "We sent you a link" dead end | Code field on the same screen, open-inbox buttons, resend | 3 |

Covered in prose only, not yet patterns: passkey offer after sign-in, paywall timing, redesign switch-back, decline-button wording.

---

## Sources

**Research and studies**
- NN/g — Mobile-app onboarding: an analysis of components and techniques https://www.nngroup.com/articles/mobile-app-onboarding/
- NN/g — Mobile tutorials: wasted effort or efficiency boost? https://www.nngroup.com/articles/mobile-tutorials/
- NN/g — Onboarding tutorials vs. contextual help https://www.nngroup.com/articles/onboarding-tutorials/
- NN/g — Instructional overlays and coach marks https://www.nngroup.com/articles/mobile-instructional-overlay/
- NN/g — Progressive disclosure https://www.nngroup.com/articles/progressive-disclosure/
- NN/g — Paradox of the active user https://www.nngroup.com/articles/paradox-of-the-active-user/
- NN/g — Designing empty states https://www.nngroup.com/articles/empty-state-interface-design/
- NN/g — Login walls https://www.nngroup.com/articles/login-walls/
- NN/g — Passwordless accounts https://www.nngroup.com/articles/passwordless-accounts/
- NN/g — Wizards https://www.nngroup.com/articles/wizards/
- NN/g — Popups https://www.nngroup.com/articles/popups/
- NN/g — Modal & nonmodal dialogs https://www.nngroup.com/articles/modal-nonmodal-dialog/
- NN/g — Tooltip guidelines https://www.nngroup.com/articles/tooltip-guidelines/
- NN/g — Instructional video guidelines https://www.nngroup.com/articles/instructional-video-guidelines/
- NN/g — UI copy https://www.nngroup.com/articles/ui-copy/
- NN/g — New AI users need support https://www.nngroup.com/articles/new-AI-users-onboarding/
- NN/g — Prompt suggestions https://www.nngroup.com/articles/prompt-suggestions/
- Bravo et al. — A study of web permission prompts (USENIX Security 2021) https://research.google/pubs/pub49767/
- Conrad, Couper, Tourangeau & Peytchev (2010) — Impact of progress indicators on task completion https://pmc.ncbi.nlm.nih.gov/articles/PMC2910434
- Kivetz, Urminsky & Zheng (2006) — The goal-gradient hypothesis resurrected https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf
- Nunes & Drèze (2006) — The endowed progress effect https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html
- Ghibellini & Meier (2025) — Zeigarnik and Ovsiankina effects, meta-analysis https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html
- Norton, Mochon & Ariely (2012) — The IKEA effect https://dash.harvard.edu/server/api/core/bitstreams/7312037d-2473-6bd4-e053-0100007fdf3b/content
- Jachimowicz, Duncan, Weber & Johnson (2019) — When and why defaults influence decisions https://ideas.repec.org/a/cup/bpubpo/v3y2019i02p159-186_00.html
- Scheibehenne, Greifeneder & Todd (2010) — Can there ever be too many options? https://ideas.repec.org/a/oup/jconrs/v37y2010i3p409-425.html
- Chernev, Böckenholt & Goodman (2015) — Choice overload https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual
- Huang et al. (2021) — Registration timing field experiment https://ideas.repec.org/a/inm/orisre/v32y2021i3p914-931.html
- Grossman & Fitzmaurice (CHI 2010) — ToolClips https://research.autodesk.com/app/uploads/2023/03/toolclips-an-investigation-of.pdf_recbnW20cbxDanglq.pdf
- Sedley & Müller (CHI 2013) — Minimizing change aversion for the Google Drive launch https://research.google.com/pubs/archive/41221.pdf
- Amershi et al. (CHI 2019) — Guidelines for human-AI interaction https://www.microsoft.com/en-us/research/uploads/prod/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf
- Carroll — Minimalism (summary) https://www.instructionaldesign.org/theories/minimalism/

**Platform guidance and standards**
- Apple HIG — Onboarding https://developer.apple.com/design/human-interface-guidelines/onboarding
- Apple HIG — Launching https://developer.apple.com/design/human-interface-guidelines/launching
- Apple HIG — Privacy https://developer.apple.com/design/human-interface-guidelines/privacy
- Apple HIG — Offering help https://developer.apple.com/design/human-interface-guidelines/offering-help
- Apple HIG — Managing notifications https://developer.apple.com/design/human-interface-guidelines/managing-notifications
- Apple — Asking permission to use notifications https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications
- Apple — TipKit https://developer.apple.com/documentation/tipkit ; WWDC23 https://developer.apple.com/videos/play/wwdc2023/10229/ ; WWDC24 https://developer.apple.com/videos/play/wwdc2024/10070/
- Apple — App Store Review Guidelines https://developer.apple.com/app-store/review/guidelines/
- Android — Onboarding pattern https://developer.android.com/design/ui/mobile/guides/patterns/onboarding
- Android — Request runtime permissions https://developer.android.com/training/permissions/requesting
- Android — Notification runtime permission https://developer.android.com/develop/ui/views/notifications/notification-permission
- Material Design 1 — Onboarding https://m1.material.io/growth-communications/onboarding.html ; Feature discovery https://m1.material.io/growth-communications/feature-discovery.html
- web.dev — Permission UX https://web.dev/articles/push-notifications-permissions-ux
- web.dev — Sign-up form best practices https://web.dev/articles/sign-up-form-best-practices
- web.dev — pixiv passkeys case study https://web.dev/case-studies/pixiv-passkeys
- Google — Passkeys user interface design https://developers.google.com/identity/passkeys/ux/user-interface-design
- Microsoft — Passkey UX insights https://www.microsoft.com/en-us/security/blog/2024/12/12/convincing-a-billion-users-to-love-passkeys-ux-design-insights-from-microsoft-to-boost-adoption-and-security/
- Microsoft Learn — Teaching tip https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/teaching-tip
- Google PAIR — People + AI Guidebook, Mental models https://pair.withgoogle.com/chapter/mental-models/
- NIST SP 800-63B rev 4 https://pages.nist.gov/800-63-4/sp800-63b.html
- W3C — WCAG 2.2 Understanding documents https://www.w3.org/WAI/WCAG22/Understanding/
- W3C — ARIA APG: Tooltip https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/ ; Modal dialog https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN — `<dialog>` https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog ; Popover API https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using ; anchor-name https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/anchor-name

**Design systems**
- Atlassian — Spotlight https://atlassian.design/components/spotlight (usage docs https://app.unpkg.com/@atlaskit/spotlight@4.2.10/files/constellation/index/usage.mdx) ; Feature discovery messages https://atlassian.design/foundations/content/designing-messages/feature-discovery
- Shopify — App onboarding https://shopify.dev/docs/apps/design/user-experience/onboarding ; Empty state https://shopify.dev/docs/api/app-home/patterns/compositions/empty-state
- GitHub Primer — Feature onboarding https://primer.style/design/ui-patterns/feature-onboarding ; Empty states https://primer.style/product/ui-patterns/empty-states/
- IBM Carbon — Empty states https://carbondesignsystem.com/patterns/empty-states-pattern/
- Microsoft Fluent — Coachmark best practices https://cdn.jsdelivr.net/npm/@fluentui/react-examples@8.34.4/src/react/Coachmark/docs/CoachmarkBestPractices.md
- Salesforce Lightning — User engagement https://v1.lightningdesignsystem.com/guidelines/user-engagement/patterns/
- AWS Cloudscape — Onboarding https://cloudscape.design/patterns/general/onboarding/
- PatternFly — Guided tours writing https://v5-archive.patternfly.org/ux-writing/guided-tours
- Shepherd.js — Usage https://docs.shepherdjs.dev/guides/usage/

**Benchmarks and company results (vendor data)**
- Lenny Rachitsky — What is a good activation rate https://www.lennysnewsletter.com/p/what-is-a-good-activation-rate ; How to determine your activation metric https://www.lennysnewsletter.com/p/how-to-determine-your-activation
- Amplitude — The 7% retention rule https://www.amplitude.com/blog/7-percent-retention-rule
- Mixpanel — 2024 benchmarks https://mixpanel.com/blog/2024-mixpanel-benchmarks-report
- Chameleon — Benchmark report 2024 https://www.chameleon.io/benchmark-report-24 ; Mastering product tours https://www.chameleon.io/blog/mastering-product-tours
- UserGuiding — User onboarding statistics https://www.userguiding.com/blog/user-onboarding-stats/
- Userpilot — Product metrics benchmark https://userpilot.com/blog/product-metrics-benchmark/
- Appcues — Product adoption benchmarks https://www.appcues.com/blog/product-adoption-benchmarks ; Canva https://www.appcues.com/blog/canva-growth-process ; Invited users https://www.appcues.com/blog/user-onboarding-strategies-invited-users
- RevenueCat — State of subscription apps 2025 https://www.revenuecat.com/state-of-subscription-apps-2025/ ; 2026 https://www.revenuecat.com/state-of-subscription-apps-2026/ ; Everlove experiment https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment ; Onboarding length https://www.revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short
- Airship — Push benchmarks 2026 https://www.airship.com/blog/your-guide-to-airships-mobile-app-push-notification-benchmarks-for-2026/
- OneSignal — Mobile app benchmarks 2024 https://onesignal.com/mobile-app-benchmarks-2024
- AppsFlyer — ATT opt-in 2025 https://www.appsflyer.com/company/newsroom/pr/post-att-growth/
- HubSpot — Form fields and conversion https://blog.hubspot.com/blog/tabid/6307/bid/6746/which-types-of-form-fields-lower-landing-page-conversions.aspx
- Totango — 2012 SaaS conversions benchmark https://www.slideshare.net/slideshow/2012-saa-s-conversions-benchmark/14325732
- First Round — Duolingo A/B testing https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker
- Twilio — Redesigned onboarding https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new
- Rows — Onboarding questions experiment https://rows.com/blog/post/experimenting-with-questions-and-hints-in-the-user-onboarding
- Stripe — Get started https://docs.stripe.com/get-started
- Linear — Importers https://linear.app/docs/import-issues
- Slack — Manage how people join https://slack.com/help/articles/115004856503-Manage-how-people-join-your-workspace
- WorkOS — B2B onboarding https://workos.com/blog/b2b-saas-onboarding-organizations-users.md
- Spotify Confidence — Holdout group https://confidence.spotify.com/glossary/holdout-group
- Statsig — Holdout testing https://statsig.com/perspectives/holdout-testing-the-key-to-validating-product-changes

**Practitioners**
- Samuel Hulick — UserOnboard https://www.useronboard.com/ ; Intercom interview https://intercom.com/blog/podcast-samuel-hulick-onboarding/
- Krystal Higgins — interview on *Better Onboarding* https://blog.adobe.com/en/publish/2022/01/06/krystal-higgins-better-user-onboarding
- Wes Bush — Bowling Alley framework https://productled.com/book/playbook/chapter-5-frictionless-onboarding
- Ramli John — EUREKA framework https://productled.com/blog/the-eureka-framework-to-improve-user-onboarding
- Intercom — First use https://www.intercom.com/blog/trial-users-first-use
- Luke Wroblewski — Sign up forms must die https://alistapart.com/article/signupforms/ ; Twitter's new sign-up https://www.lukew.com/ff/entry.asp?1128
- Growth.design — Blinkist https://growth.design/case-studies/blinkist-user-onboarding ; Grammarly survey https://growth.design/case-studies/grammarly-onboarding-survey ; Sniper link https://growth.design/case-studies/sniper-link ; Zeigarnik https://growth.design/case-studies/zeigarnik-effect
- Kyle Poyar — Reverse trials https://kylepoyar.substack.com/p/your-guide-to-reverse-trials
- Jakob Nielsen — The articulation barrier https://jakobnielsenphd.substack.com/p/prompt-driven-ai-ux-hurts-usability
- deceptive.design — Confirmshaming https://www.deceptive.design/types/confirmshaming
