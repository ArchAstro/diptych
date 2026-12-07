# Onboarding, First Run & Feature Discovery — Worked Scenarios (18)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## First launch of a mobile app (`onboard-intro-carousel`)
**Platform:** ios | **Principles:** `pull-over-push`, `learn-by-doing`, `active-user-paradox`, `value-before-ask` | **Live demo:** `site/src/demos/onboarding/onboard-intro-carousel.tsx`

**Problem:** Someone has just installed Relay on their phone. What is the first thing they see?

### ✕ Don't — Five-slide feature tour before the app
The app opens on a full-screen carousel: an illustration, a headline ('Plan smarter', 'Collaborate in real time', 'Stay in the loop', 'Powerful reports', 'Ready?') and page dots. Skip is small grey text that appears only on the last slide; every other slide needs a swipe or a tap on Next. After the fifth slide the person lands on an empty Issues tab with no idea which of the five features to start with.
- ✕ In NN/g's 70-user test, people who skipped the tutorial succeeded as often as readers (94% vs 91%) and rated the tasks easier.
- ✕ Five taps stand between the person and the product, and what the slides said is forgotten by the time it is needed.
- ✕ A deck makes the interface look more complicated than it is, and still leaves an empty screen at the end.

### ✓ Do — Straight into a first task, with one hint in context
The app opens on the Issues tab holding one starter issue ('Welcome to Relay: swipe me to mark done') and an inline composer, 'Add your first issue', already focused. Completing the starter issue shows a short success state ('That's the whole loop'). The first time the person opens the Board tab, one inline tip explains drag to change status; it never returns after 'Got it'. A 'How Relay works' entry sits under Settings › Help.
- ✓ Apple HIG: 'Teach through interactivity' and prefer 'a collection of context-specific tips instead of a single onboarding flow'.
- ✓ The first minute produces real output, which is what people open the app for.
- ✓ Help appears where and when it applies, and stays findable afterwards.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Quickstart into a first task** | The product is understandable by using it (most apps) | Fastest to value. The first screen must carry a clear next action. |
| **Interactive practice** | A new interaction paradigm (gestures, AR, a novel editor) | People retain what they do. Costs design effort and must be skippable. |
| **Benefit cards** | The app needs information or context before it can start | At most three cards, one idea each, Skip visible from the first card. |

**Sources:** [NN/g – Mobile tutorials: wasted effort or efficiency boost?](https://www.nngroup.com/articles/mobile-tutorials/) · [NN/g – Mobile-app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/) · [Apple HIG – Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding)

---

## When to ask for an account (`onboard-login-wall`)
**Platform:** mobile-web | **Principles:** `gradual-engagement`, `value-before-ask`, `earned-friction`, `preserve-state` | **Live demo:** `site/src/demos/onboarding/onboard-login-wall.tsx`

**Problem:** A visitor follows a link to Relay's public roadmap board and wants to look around and add an idea. When do you ask them to sign up?

### ✕ Don't — Sign-up wall before anything is visible
The page loads as a blurred board behind a full-height card: 'Create your account to continue', with name, work email, password and confirm-password fields and a 'Sign up' button. There is no way to close the card or see the board. Submitting shows 'Check your email to verify your account' and nothing else.
- ✕ NN/g: 'we rarely have seen users more annoyed than when they come across a login wall.'
- ✕ The visitor is asked to pay (four fields and an email round trip) before learning what they are paying for.
- ✕ Apple's App Store rule 5.1.1(v) rejects apps that demand a login without account-based features.

### ✓ Do — Use it as a guest; save prompt after the first contribution
The board is readable at once. The visitor can upvote and write an idea as a guest; the draft is kept on the device. After they post the first idea, a sheet slides up: 'Save your idea to get replies', with 'Continue with Google', 'Continue with email' and a plain 'Later'. Choosing Later keeps the idea with a small 'Not saved to an account' label and a 'Save' link. Posting a second idea shows the sheet again, once; only syncing across devices requires the account.
- ✓ The ask arrives when there is something to lose, so it reads as a benefit, not a toll.
- ✓ Duolingo reported about 20% more daily users from moving sign-up later, and more again from skippable prompts before the hard wall.
- ✓ The guest's work is kept either way, so declining costs nothing.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Guest first, save prompt at a commit point** | The product has value before identity (browse, try, draft) | Best first impression. Needs guest state and a merge when the account is created. |
| **Soft wall, then hard wall** | An account is needed eventually | A skippable 'Later' prompt primes the hard wall. Cap how often it is shown. |
| **Login first** | Highly personal products: banking, email, medical records | Expected there. Offer federated sign-in and a passkey to shorten it. |

**Sources:** [NN/g – Login walls](https://www.nngroup.com/articles/login-walls/) · [First Round – Duolingo's A/B testing](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) · [Luke Wroblewski – Sign up forms must die](https://alistapart.com/article/signupforms/)

---

## Asking for notification permission (`onboard-permission-timing`)
**Platform:** ios | **Principles:** `just-in-time-permission`, `value-before-ask`, `user-control-freedom`, `graceful-degradation` | **Live demo:** `site/src/demos/onboarding/onboard-permission-timing.tsx`

**Problem:** Relay wants to send reminders. When does the app ask for notification permission?

### ✕ Don't — System prompts in a row at first launch
On first open, before any content, the system alert appears: '"Relay" Would Like to Send You Notifications'. Whatever the answer, a second alert follows for location ('Allow "Relay" to use your location?') and a third for tracking. Tapping 'Don't Allow' on notifications lands on the Inbox, where a red full-width banner says 'Notifications are off. You will miss updates.' with no way to turn them on from the app.
- ✕ The person cannot yet know what the notifications would be for, so the safe answer is no.
- ✕ iOS shows the prompt once; a no at launch means a trip to Settings forever after. On Android two denials block the prompt for good.
- ✕ Apple HIG: 'Avoid requesting permission at launch unless the data or resource is required for your app to function.'

### ✓ Do — Ask when a reminder is first set, after one benefit line
The app opens with no prompts. When the person sets a due date on an issue, a card appears under the date: 'Get a reminder the morning it is due?' with one button, 'Continue', which opens the system alert. If they allow, the row shows 'Reminder on'. If they decline, the row shows 'Reminder off' with a quiet 'Turn on in Settings' link and nothing else changes. Location and tracking are never asked because nothing in this flow needs them.
- ✓ The request follows the action that makes it useful, which is the trigger Apple and Android both recommend.
- ✓ Apple's pre-alert rule: one button that leads to the system alert, not a fake Allow.
- ✓ A denial leaves a working app and an honest, quiet way back.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Ask at first use of the feature** | Default for every permission | Highest relevance. People who never use the feature are never asked. |
| **Provisional or quiet delivery** | iOS notifications where a trial makes sense | No prompt at all; notifications arrive silently until the person keeps or turns them off. |
| **Ask during onboarding** | The app cannot function without the permission (navigation and location) | Acceptable only then. Explain the need in one sentence first. |

**Sources:** [Apple HIG – Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) · [Apple – Asking permission to use notifications](https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications) · [Android – Request runtime permissions](https://developer.android.com/training/permissions/requesting)

---

## Asking for browser notifications (`onboard-web-push-prompt`)
**Platform:** desktop | **Principles:** `just-in-time-permission`, `value-before-ask`, `one-guidance-at-a-time`, `graceful-degradation` | **Live demo:** `site/src/demos/onboarding/onboard-web-push-prompt.tsx`

**Problem:** Relay on the web can notify people when an issue they care about changes. When does the browser's permission prompt appear?

### ✕ Don't — Browser prompt on page load
As the issue list loads, the browser's permission bubble drops from the address bar: 'relay.app wants to: Show notifications', with Block and Allow. It covers the top-left of the page before the visitor has read a line. Choosing Block removes it; a later click on the bell icon in the header shows a tooltip, 'Notifications are blocked in your browser settings', with no path to fix it.
- ✕ Google's study of over 40 million users: notification prompts are granted about 10% of the time on desktop.
- ✕ web.dev: 'The worst thing you can do is to show the permission dialog to users as soon as they land on your site.'
- ✕ A Block is permanent for the site, and browsers quieten prompts from sites that are mostly refused.

### ✓ Do — Site's own ask after a real action, then the browser prompt
Nothing appears on load. When the visitor clicks 'Watch' on an issue, an inline card opens under the button: 'Notify me in this browser when REL-142 changes' with 'Turn on' and 'Not now'. Only 'Turn on' opens the browser prompt. 'Not now' closes the card, keeps the issue watched by email, and leaves a 'Browser notifications: off' row in the Watch menu. If the browser permission is already blocked, the card says so and shows the two steps to unblock it.
- ✓ The browser prompt is spent only on people who have said yes, so the site is rarely blocked.
- ✓ The ask names the exact thing that will notify, at the moment the person asked to follow it.
- ✓ Declining still delivers the feature another way.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Site-owned ask, then the browser prompt** | Any web push request | Two steps, but the second is almost always accepted and the origin stays unblocked. |
| **Inline toggle in settings or a menu** | Notifications are secondary | Zero interruption. Lower reach; pair with a contextual mention. |
| **Email or in-app inbox fallback** | The person declines or the browser blocks | Always available. Slower than push. |

**Sources:** [web.dev – Permission UX](https://web.dev/articles/push-notifications-permissions-ux) · [Bravo et al. (USENIX Security 2021) – A study of web permission prompts](https://research.google/pubs/pub49767/) · [NN/g – Popups: 10 problematic trends](https://www.nngroup.com/articles/popups/)

---

## Setup questions at sign-up (`onboard-setup-questions`)
**Platform:** all | **Principles:** `answers-change-the-product`, `earned-friction`, `smart-defaults`, `choice-overload` | **Live demo:** `site/src/demos/onboarding/onboard-setup-questions.tsx`

**Problem:** After sign-up Relay asks a few questions about the new customer. What should those questions do?

### ✕ Don't — Four questions, then the same empty dashboard for everyone
A centered card asks, one screen each: 'What is your role?' (a dropdown of 14 roles), 'Company size?' (6 radio buttons), 'How did you hear about us?' (a dropdown) and 'What will you use Relay for?' (12 unselected checkboxes). Each needs Next. After the last one, everyone lands on the same dashboard with empty Projects, Issues and Reports widgets. Nothing shown reflects any answer.
- ✕ The questions serve the company's records, not the person: nothing changes on screen.
- ✕ Unused personalization is worse than none (Growth.design, Blinkist); in one test 25% of answers were 'Not sure' or 'Other'.
- ✕ Twelve equal options with no default is the choice-overload condition: a newcomer who does not yet know what they want.

### ✓ Do — One goal question that visibly builds the first project
One screen: 'What do you want to track first?' with four cards (Bugs, a product launch, a sprint, client requests), 'Bugs' preselected and labelled Recommended, and a line beneath: 'We use this to set up your first project. You can change it later.' Selecting a card updates a live preview beside it: the project name, its columns and three sample issues change to match. 'Create project' opens that project. A 'Skip, start blank' link sits under the button, and the choice is editable in Project settings.
- ✓ The answer changes what the person sees immediately, so the question earns its step.
- ✓ Twilio reported 62% better first-message activation after its survey began driving a personalized start.
- ✓ A recommended default settles the choice for people who are unsure, and they can still change it.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Goal question with a live result** | A few distinct starting points exist | One step that pays for itself. Needs real templates behind each answer. |
| **Infer, do not ask** | The answer is available from the invite, the email domain or the plan | No step at all. Must be correctable. |
| **Ask later, in context** | The information is needed only for a later feature | Keeps the first run short. The question arrives when its purpose is obvious. |

**Sources:** [Twilio – Redesigning the onboarding experience](https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new) · [Growth.design – Blinkist onboarding](https://growth.design/case-studies/blinkist-user-onboarding) · [Chernev, Böckenholt & Goodman (2015) – Choice overload](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)

---

## Showing progress through setup (`onboard-progress`)
**Platform:** all | **Principles:** `goal-gradient`, `endowed-progress`, `resumption-not-memory`, `preserve-state` | **Live demo:** `site/src/demos/onboarding/onboard-progress.tsx`

**Problem:** Workspace setup has several parts: profile, workspace, import, integrations, invites, billing. How do you show where the person is?

### ✕ Don't — 'Step 1 of 12' and a bar at 8%
A wizard opens on 'Step 1 of 12: Company details' with a thin bar filled to 8% and six required fields. Next is disabled until every field is filled. There is no way to leave except the browser's Back button; returning starts again at step 1 with the fields empty. Steps the person has effectively done (their name and email from sign-up) are asked for again at step 2.
- ✕ Conrad et al.: a bar that starts slow raised abandonment to 21.8%, against 12.7% with no bar at all.
- ✕ The hardest step comes first and the count announces eleven more.
- ✕ Leaving loses everything, so a person who is interrupted has to choose between finishing now and starting over.

### ✓ Do — Short named steps, done ones credited, leave and resume
A four-item list sits beside the form: 'Account created' and 'Email verified' are already ticked, 'Name your workspace' is current (one field, prefilled 'Halcyon Labs' from the email domain), and 'Bring your work in' is next. The header reads '2 of 4 done'. Import, integrations, invites and billing are not steps: they appear later as optional cards inside the product. 'Finish later' saves and exits; reopening shows 'Welcome back: pick up at' followed by the step the person left on.
- ✓ Easy steps first and real credit for what is done make the remaining distance short and visible.
- ✓ Goal-gradient: people speed up as the end comes into view (Kivetz et al., 20% faster with visible head-start progress).
- ✓ State is saved at every step, so stopping is safe. NN/g on wizards: 'Allow users to exit the wizard midway and save state.'

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Named checklist with credited steps** | Up to about five steps | Clear and motivating. Only credit what is really done. |
| **No progress indicator** | Long flows whose length would discourage | Beats a slow-starting bar. Add 'Finish later' so people are not trapped. |
| **Defer steps into the product** | Steps not needed for first value (invites, billing, integrations) | Shortest first run. Needs contextual prompts later. |

**Sources:** [Conrad et al. (2010) – Impact of progress indicators on task completion](https://pmc.ncbi.nlm.nih.gov/articles/PMC2910434) · [Kivetz, Urminsky & Zheng (2006) – The goal-gradient hypothesis resurrected](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf) · [NN/g – Wizards](https://www.nngroup.com/articles/wizards/)

---

## The first project is empty (`onboard-first-project`)
**Platform:** desktop | **Principles:** `no-blank-slate`, `safe-exploration`, `learn-by-doing`, `recognition-over-recall` | **Live demo:** `site/src/demos/onboarding/onboard-first-project.tsx`

**Problem:** A new customer opens their first Relay project. It has no issues. What is on the screen?

### ✕ Don't — Blank table with 'No issues yet'
The project shows a table header (Key, Title, Status, Assignee), an empty body, and centered grey text: 'No issues yet.' with a faded illustration. The only way to add anything is a small '+' icon in the top-right toolbar with no label. The board, timeline and reports tabs each show their own 'Nothing to show' message.
- ✕ NN/g: 'Do not default to totally empty states.' The screen explains nothing and offers no path.
- ✕ A product whose value depends on data shows no value until the person has typed it all in.
- ✕ People switching from another tool have their data already; nothing invites them to bring it.

### ✓ Do — Three ways to start: template, import, sample data
The empty project says 'Issues you track will appear here' and offers one primary button, 'Create your first issue', which opens an inline row with the title focused. Below it are two quieter options: 'Import from Jira, Linear or CSV' and 'Explore with sample issues'. Choosing sample data fills the table with six issues, each with a 'Sample' badge, and a bar above the table: 'These are sample issues. Remove all'. Creating a real issue keeps the bar until samples are removed; one click clears them.
- ✓ The heading says what will live here and the primary action starts it, as Shopify and Primer both specify.
- ✓ Import serves people leaving another tool; sample data lets everyone see the product working before investing.
- ✓ Sample content is labelled and removable in one action, so it never pollutes real work.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Primary create action with an inline first row** | Always | Shortest route to a real object. One primary only. |
| **Import from the previous tool** | Most new customers are switching | Brings real data on day one. Importers cost engineering and need a mapping preview. |
| **Labelled sample data or a template** | The product needs data to show its value | Immediate picture of the product. Must be badged, removable and kept out of reports. |

**Sources:** [NN/g – Designing empty states in complex applications](https://www.nngroup.com/articles/empty-state-interface-design/) · [Shopify – Empty state](https://shopify.dev/docs/api/app-home/patterns/compositions/empty-state) · [GitHub Primer – Empty states](https://primer.style/product/ui-patterns/empty-states/)

---

## Product tour on first login (`onboard-auto-tour`)
**Platform:** desktop | **Principles:** `user-started-guidance`, `pull-over-push`, `one-guidance-at-a-time`, `user-control-freedom` | **Live demo:** `site/src/demos/onboarding/onboard-auto-tour.tsx`

**Problem:** A new member opens Relay for the first time. Should a tour start?

### ✕ Don't — Seven-step tour that starts by itself
Two seconds after the dashboard loads, the page dims and a tooltip points at the sidebar: 'This is your sidebar (1/7)'. Next moves through Projects, Inbox, Search, Filters, Reports and Settings. There is no Skip; the only exit is a small × that also marks the tour as done for good. Clicking the highlighted item does nothing while the tour is active. After step 7 the dim lifts and the person is back on the same dashboard.
- ✕ Timed tours complete at about half the rate of ones the person starts (Chameleon: 31% vs 67%), and completion falls sharply past four or five steps.
- ✕ It interrupts whatever the person came to do and blocks the very controls it describes.
- ✕ Atlassian: 'If your UI needs frequent spotlights, simplify the core experience first.'

### ✓ Do — No automatic tour; the page leads, the tour is one click away
The dashboard loads fully interactive. Its main panel is a first-run state: 'Start by creating a project' with one button. In the Help menu (the ? in the header) sits 'Take the 3-step tour', and the same link appears as the last item of the setup checklist. Started from there, the tour has three steps on this one screen, shows '1 of 3', lets the person click the highlighted control, has Back, Next and 'End tour', and can be replayed from Help at any time.
- ✓ The page itself says what to do next, which is the job the tour was compensating for.
- ✓ A tour the person asks for arrives when they want it; three steps on one screen is Atlassian's ceiling.
- ✓ Ending the tour early is not final: it stays in Help.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **No tour; first-run states carry the guidance** | Default | Least interruption. Forces the UI to explain itself. |
| **Tour on request** | The layout is unfamiliar or dense | High completion among those who want it. Keep it to three steps on one screen. |
| **Single spotlight at first use** | One non-obvious control matters | One step, in context. Needs the eligibility rules of any hint. |

**Sources:** [NN/g – Onboarding tutorials vs. contextual help](https://www.nngroup.com/articles/onboarding-tutorials/) · [Atlassian Design System – Spotlight](https://atlassian.design/components/spotlight) · [Chameleon – Mastering product tours (vendor data)](https://www.chameleon.io/blog/mastering-product-tours)

---

## Everything that wants attention on first load (`onboard-first-load-stack`)
**Platform:** desktop | **Principles:** `one-guidance-at-a-time`, `calm-technology`, `pull-over-push`, `locus-of-attention` | **Live demo:** `site/src/demos/onboarding/onboard-first-load-stack.tsx`

**Problem:** Legal needs cookie consent, marketing wants a welcome, product wants to announce a release, support wants to say hello. What appears when a new person first opens Relay?

### ✕ Don't — Welcome modal, cookie banner, what's new and chat greeting together
Within two seconds of load: a cookie banner covers the bottom of the page, a centered 'Welcome to Relay!' modal with a video thumbnail dims everything, a 'What's new in 4.2' card slides in at top-right, and the chat launcher at bottom-right opens a bubble, 'Hi! Need help getting started?'. Closing the modal reveals the others. Each has its own × in a different corner; the page underneath is an untouched empty dashboard.
- ✕ NN/g: 'never show a popup before users can glean value', and stacked popups are among the most resented patterns it has observed.
- ✕ Four teams each spent the person's first attention; none of them moved the person toward using the product.
- ✕ People learn to dismiss everything unread, including the one message that mattered.

### ✓ Do — One surface now; the rest wait where people look for them
Only the consent choice appears on load, as a compact bar with two equal buttons, because it is legally required. The welcome is the dashboard's own first-run panel ('Start by creating a project'). What's new is a dot on the Help menu, opening a short list when clicked. The chat launcher is a quiet icon with no bubble. A one-line queue shown in the demo's footer makes the rule visible: 'Showing 1 of 4. Waiting: what's new (in Help), chat (on request).'
- ✓ One interruption at most, and only the one that cannot wait.
- ✓ Welcome content inside the page teaches without blocking; announcements wait in a place people pull from.
- ✓ Primer's rule for campaigns: 'Avoid showing more than two alerts at once', with caps and respect for dismissals.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **A single queue with priorities** | Several teams can show messages | One owner decides what shows. Needs a shared service every surface goes through. |
| **Pull surfaces for the non-urgent** | What's new, tips, offers of help | No interruption. Lower reach, which is the honest reach. |
| **Fold the welcome into the first-run state** | Always | The welcome does work instead of delaying it. |

**Sources:** [NN/g – Popups: 10 problematic trends and alternatives](https://www.nngroup.com/articles/popups/) · [NN/g – Modal & nonmodal dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/) · [GitHub Primer – Feature onboarding](https://primer.style/design/ui-patterns/feature-onboarding)

---

## The setup checklist (`onboard-checklist`)
**Platform:** desktop | **Principles:** `endowed-progress`, `goal-gradient`, `resumption-not-memory`, `user-control-freedom` | **Live demo:** `site/src/demos/onboarding/onboard-checklist.tsx`

**Problem:** Relay shows new workspaces a 'Getting started' checklist. How long is it, what ticks an item, and can it be put away?

### ✕ Don't — Nine items ticked by clicking, impossible to hide
A 'Getting started 0/9' panel is docked at the bottom-right over the page. Its nine items include 'Watch the intro video', 'Follow us on social' and 'Upgrade to Business'. Clicking an item's text ticks it immediately, whether or not anything was done. The panel has no close or minimize control and covers the 'Create issue' button of the form behind it. Reloading the page resets the ticks.
- ✕ Shopify: 'Avoid more than five steps', with steps 'automatically marked as complete' from real events.
- ✕ A tick that means 'clicked' teaches nothing and measures nothing; average checklist completion is already only about 19% (Userpilot).
- ✕ A panel that cannot be dismissed and hides a control in focus fails WCAG 2.4.11.

### ✓ Do — Five items ticked by real events, collapsible, reopenable
A 'Set up Relay · 2 of 5' panel sits in the sidebar, not over content. 'Create your account' and 'Create a project' are already ticked because they happened. The current item, 'Add your first issue', has a 'Show me' link that focuses the real composer; creating an issue in the page ticks it with a brief check animation and advances the count. The panel collapses to a one-line pill, has 'Hide checklist', and can be reopened from Help › Setup guide. State survives reload. When all five are done it says 'You're set up' once and removes itself.
- ✓ Items tick because the product saw the action, so the list is true and the first two items are the ones that matter.
- ✓ Credited steps and a visible '2 of 5' use goal-gradient honestly.
- ✓ Collapsing, hiding and reopening keep the person in control; nothing is covered.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Short event-driven checklist** | Several independent setup tasks | Honest and motivating. Needs product events for each item. |
| **First-run states only** | One or two things to do | No extra surface. No overview of what is left. |
| **Role-specific checklists** | Admins and members have different jobs | Relevant to each. More to maintain. |

**Sources:** [Shopify – App onboarding](https://shopify.dev/docs/apps/design/user-experience/onboarding) · [Kivetz, Urminsky & Zheng (2006) – The goal-gradient hypothesis resurrected](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf) · [W3C – Understanding 2.4.11 Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

---

## When a feature tip appears, and when it stops (`onboard-tip-rules`)
**Platform:** all | **Principles:** `hints-have-rules`, `one-guidance-at-a-time`, `pull-over-push`, `preserve-state` | **Live demo:** `site/src/demos/onboarding/onboard-tip-rules.tsx`

**Problem:** Relay wants more people to discover the command palette (⌘K). Who sees the tip, how often, and what makes it go away?

### ✕ Don't — Same tip every session, for everyone, on every device
Each time the issue list opens, a bubble points at the search field: 'Pro tip: press ⌘K to search everything!'. It appears for people who used ⌘K a minute ago. Its × hides it until the next page load. A 'Simulate: open on your phone' control in the demo shows the same bubble again there. A counter in the corner reads 'Shown 14 times'.
- ✕ Apple HIG: 'People who've already used a feature won't appreciate viewing a tip that describes it.'
- ✕ A dismissal that does not stick teaches people that closing a tip is pointless, so they stop reading tips.
- ✕ With no cooldown or cap the tip becomes furniture, and furniture is not read.

### ✓ Do — Eligibility, cooldown, view cap, cancelled on use, synced dismissal
The demo shows the list and, beside it, a small 'Why this tip' panel with the tip's rules and live state: 'Opened this view 3+ times: yes', 'Used ⌘K: no', 'Last tip shown: 2 days ago', 'Shown 1 of 3'. With those true, one tip appears: 'Search everything. Press ⌘K from anywhere.' with 'Got it'. Pressing ⌘K (or clicking 'Simulate ⌘K') cancels the tip for good and the panel shows 'Cancelled: feature used'. 'Got it' does the same with 'Dismissed'. 'Simulate: open on your phone' shows no tip, because the state is stored on the account.
- ✓ The tip reaches only people who have not found the feature, after they have had time to find it themselves.
- ✓ This is Apple TipKit's model: event rules, display frequency, a maximum display count and invalidation on use.
- ✓ Dismissal is remembered per person, so no device shows it again.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Rule-based hint engine** | More than a couple of tips exist | Tips stay rare and relevant. Needs events and server-side state. |
| **Platform framework** | Native iOS (TipKit) | Rules, frequency and sync for free. iOS only. |
| **Permanent inline hint** | The information is always useful (a shortcut shown in the menu item) | No state to manage. Uses space. |

**Sources:** [Apple – Make features discoverable with TipKit (WWDC23)](https://developer.apple.com/videos/play/wwdc2023/10229/) · [Apple HIG – Offering help](https://developer.apple.com/design/human-interface-guidelines/offering-help) · [Material Design 1 – Feature discovery](https://m1.material.io/growth-communications/feature-discovery.html)

---

## A tour step that works with a keyboard and a screen reader (`onboard-tour-step-dialog`)
**Platform:** desktop | **Principles:** `accessible-by-default`, `user-control-freedom`, `user-started-guidance`, `visibility-of-system-status` | **Live demo:** `site/src/demos/onboarding/onboard-tour-step-dialog.tsx`

**Problem:** A three-step tour highlights controls in the issue toolbar. How is each step built so that everyone can use it?

### ✕ Don't — Tour card marked as a tooltip that advances on a timer
Each step is a bubble with role="tooltip" and Back, Next and × inside it. Keyboard focus never enters the bubble: pressing Tab moves through the dimmed page behind it. Escape does nothing. The step count is a row of unlabelled dots. Each step advances by itself after five seconds, with a thin countdown bar. A 'Screen reader output' strip in the demo shows what is announced: nothing, then the page's own controls.
- ✕ ARIA: 'Tooltip widgets do not receive focus', so the buttons inside one cannot be reached by keyboard.
- ✕ Auto-advancing steps fail WCAG 2.2.1: people who read slowly or use assistive technology lose the content.
- ✕ With no accessible name or announced count, a screen-reader user does not know a tour is running.

### ✓ Do — Named dialog with step count, managed focus, Escape, no timer
Each step is a non-modal dialog whose heading is its name: 'Filter issues, step 2 of 3'. On every step focus moves to the highlighted control so the person can use it, and the dialog comes next in the tab order: Close, Back, Next. After Next, focus goes to the newly highlighted control. Escape ends the tour and returns focus to the Help button that started it. Nothing advances by itself. The 'Screen reader output' strip shows each step announced with its name and count.
- ✓ A dialog can hold focus and buttons; its heading gives the name and count in one announcement.
- ✓ This is the focus order Atlassian documents for Spotlight: headline as accessible name, close first, focus back to the target.
- ✓ The person sets the pace and can always leave with Escape.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Non-modal dialog per step** | The person should be able to use the highlighted control | Most useful. Focus must be managed by hand. |
| **Modal dialog per step** | The step is explanation only | Simple focus handling with <dialog>. Blocks the page it is describing. |
| **Inline hint in the page** | One piece of guidance | No focus management at all. Takes layout space. |

**Sources:** [W3C – ARIA APG: Tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) · [W3C – Understanding 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) · [Atlassian Design System – Spotlight](https://atlassian.design/components/spotlight)

---

## A tour step whose target is not on screen (`onboard-tour-target-missing`)
**Platform:** mobile-web | **Principles:** `guidance-fails-closed`, `graceful-degradation`, `user-control-freedom`, `error-prevention` | **Live demo:** `site/src/demos/onboarding/onboard-tour-target-missing.tsx`

**Problem:** A tour written for the desktop layout runs on a phone, where the Filters button lives inside the ⋯ menu. What happens at the Filters step?

### ✕ Don't — Spotlight points at nothing; the card is cut off
Tapping 'Start tour' dims the page. Step 1 highlights the search field correctly. Step 2, 'Filter your issues', cannot find its target: the spotlight hole appears as a small square in the top-left corner, and the card is positioned for the desktop layout so its right third, including the Next button and the ×, is outside the screen. The page cannot be scrolled or tapped while dimmed. The only way out is to reload.
- ✕ The tour assumes one layout; on any other it describes things the person cannot see.
- ✕ A card without a reachable close button traps the person.
- ✕ Atlassian: 'Don't reference things the user can't see at that moment' and make sure the spotlight is not 'cut off by the browser edges'.

### ✓ Do — Check each step; skip or swap it; never render what cannot fit
Before each step the tour checks that its target exists and is visible. At the Filters step on a phone it uses the mobile variant instead: it highlights the ⋯ button with 'Filters live in this menu'. If no variant existed the step would be skipped and the count would read '2 of 2', not '2 of 3'. Cards are placed inside the screen with the × always reachable, and a target below the fold is scrolled into view first. A log line in the demo shows the decision: 'Step filters: target hidden at this width → used mobile variant.'
- ✓ Guidance that cannot be shown properly is not shown: the tour stays truthful at every width.
- ✓ Microsoft's TeachingTip closes itself 'rather than display without an accessible close button'.
- ✓ Tour libraries provide the checks (skip a missing element, show-on predicates); the policy is to use them.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Per-step visibility check with skip** | Always | Cheap and safe. The tour may be shorter on small screens. |
| **Layout-specific step variants** | The feature exists but lives elsewhere at this width | Complete guidance everywhere. Two sets of steps to maintain. |
| **Anchor positioning with fallbacks** | Placement only | CSS anchor positioning keeps cards on screen; newly available, so keep a script fallback. |

**Sources:** [Microsoft Learn – Teaching tip](https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/teaching-tip) · [Shepherd.js – Usage](https://docs.shepherdjs.dev/guides/usage/) · [MDN – CSS anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/anchor-name)

---

## The first run of someone who was invited (`onboard-invited-user`)
**Platform:** desktop | **Principles:** `role-aware-first-run`, `value-before-ask`, `earned-friction`, `mental-model` | **Live demo:** `site/src/demos/onboarding/onboard-invited-user.tsx`

**Problem:** Ada invited Tomás to the Billing v2 project in Halcyon Labs. He clicks the link in the email. What does he see?

### ✕ Don't — The invitee gets the workspace creator's setup
The link opens a sign-up form, then the same wizard a new customer gets: 'Name your workspace', 'How big is your team?', 'What will you use Relay for?', 'Invite your teammates'. Completing it creates a second, empty workspace called 'Tomás's workspace' and lands him on its blank dashboard. The Billing v2 project he was invited to is nowhere in sight; it lives in the other workspace, behind the switcher.
- ✕ Every question was already answered by the person who set the workspace up.
- ✕ The invitee came to do one thing, see what Ada shared, and ends up further from it than when he clicked.
- ✕ A stray personal workspace is created, which later needs explaining and cleaning up.

### ✓ Do — Who invited you, one sign-in, straight to the shared project
The link opens a short page: Ada's avatar, 'Ada Okafor invited you to Billing v2 in Halcyon Labs', the email the invite was sent to, and one button, 'Join with Google' (with 'Use a password instead' beneath). Joining lands directly in Billing v2 with a single dismissible line at the top: 'You're a Member here. Ada assigned you REL-142.' A three-item member checklist sits in the sidebar (set a photo, choose notifications, open your first issue). No workspace questions are asked.
- ✓ The invite carries the context, so the product uses it: who, what, where.
- ✓ Appcues: invited users should be fast-tracked past data gathering and get their own short checklist.
- ✓ He arrives at the thing he was invited to, which is his first value.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Invite-aware landing** | Any product with invites | Fastest path to shared work. The invite link must carry workspace, object and role. |
| **Join by email domain** | Teammates arrive without an invite | Offers 'Join Halcyon Labs' before 'Create new'. Needs domain verification. |
| **Separate admin and member paths** | B2B products with configuration | Each role sees its own job. Two flows to keep current. |

**Sources:** [Appcues – Onboarding invited users](https://www.appcues.com/blog/user-onboarding-strategies-invited-users) · [WorkOS – B2B onboarding: organizations and users](https://workos.com/blog/b2b-saas-onboarding-organizations-users.md) · [Slack – Manage how people join your workspace](https://slack.com/help/articles/115004856503-Manage-how-people-join-your-workspace)

---

## A developer's first API call (`onboard-dev-first-call`)
**Platform:** desktop | **Principles:** `value-before-ask`, `earned-friction`, `learn-by-doing`, `visibility-of-system-status` | **Live demo:** `site/src/demos/onboarding/onboard-dev-first-call.tsx`

**Problem:** A developer signs up to use the Relay API. How long until their first request succeeds?

### ✕ Don't — Company details and a plan before any key
After sign-up the developer meets a three-step form: company legal name and address, expected monthly volume, and a plan picker. The dashboard that follows has no key in sight; 'API keys' is under Settings › Developers, where 'Create key' asks for a name and scopes and then shows the key once in a modal. The docs link opens a generic reference whose curl example contains YOUR_API_KEY and a placeholder project id.
- ✕ Everything asked before the first call is needed only when going live.
- ✕ A placeholder key in the snippet means a copy, a hunt and a paste before anything can be tried.
- ✕ Nothing confirms that the first request worked, so success is invisible.

### ✓ Do — A test key on the first screen, inlined in a runnable snippet
The first screen after sign-up is 'Make your first request'. It shows a test key (relay_test_…, with show and copy), and a snippet with that key and a real sample project id already in it, switchable between curl, Node and Python, with one Copy button. Below is a live 'Waiting for your first request…' row. Clicking 'Simulate request' (standing in for running the snippet) turns it into '200 · POST /v1/issues · 182 ms' with the created issue linked. Then a quiet card appears: 'Going live? Add company details', linking to the form that used to come first.
- ✓ Stripe and Twilio both hand out working test credentials before account setup; Twilio reported 62% better first-message activation.
- ✓ The snippet runs as copied, so the first success takes one paste.
- ✓ The request appears in the product, which closes the loop and teaches where logs live.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Test key and inlined quickstart first** | Any API product | Shortest time to first call. Needs a sandbox with safe test credentials. |
| **In-browser request runner** | The first call needs no local setup | Zero install. Less representative of real integration. |
| **Compliance at go-live** | Details are required before production use | Keeps the trial open. Must be clearly flagged before launch day. |

**Sources:** [Stripe – Get started](https://docs.stripe.com/get-started) · [Twilio – Redesigning the onboarding experience](https://www.twilio.com/en-us/blog/developers/redesigning-twilio-onboarding-experience-whats-new) · [Wes Bush – Bowling Alley framework](https://productled.com/book/playbook/chapter-5-frictionless-onboarding)

---

## The first screen of an AI assistant (`onboard-ai-first-prompt`)
**Platform:** all | **Principles:** `capability-transparency`, `no-blank-slate`, `recognition-over-recall`, `mental-model` | **Live demo:** `site/src/demos/onboarding/onboard-ai-first-prompt.tsx`

**Problem:** Relay adds an assistant that can answer questions about issues and draft updates. What does someone see the first time they open it?

### ✕ Don't — Empty box under 'Ask me anything'
The assistant panel is a sparkle icon, the heading 'Ask me anything ✨', a line 'Your AI-powered teammate' and an empty text field. Typing 'what can you do?' returns a generic paragraph ('I can help with a wide variety of tasks!'). Asking it to 'close all the stale bugs' returns 'Done! I've closed 14 issues.' although the assistant cannot change issues, and nothing in the list has changed.
- ✕ An empty prompt is a blank slate: NN/g found new users 'have no idea about how the tools work and what they can be used for'.
- ✕ 'Anything' is a promise the product cannot keep; the first broken promise costs the trust the feature depends on.
- ✕ Microsoft's human-AI guidelines G1 and G2: make clear what the system can do, and how well.

### ✓ Do — Broad examples, a plain limits line, follow-ups
The panel opens with 'Ask about your issues' and four example chips grouped by what the assistant does: 'Summarize what changed this week', 'Which issues are blocked?', 'Draft a status update for Billing v2', 'Find issues like REL-142'. Under the field one line reads: 'Reads issues and comments in Halcyon Labs. Cannot change them. Can be wrong: check the links.' Choosing a chip returns an answer with linked issue keys and three follow-up chips. Asking it to close issues returns 'I can't change issues. Here are the 14 that look stale' with a 'Select these in the list' button.
- ✓ Broad examples show the range of what is possible and can be used with one click.
- ✓ Google PAIR: 'Be up-front about what your product can and can't do the first time the user interacts with it.'
- ✓ Follow-ups keep people going after the first answer, which NN/g reports as the most useful kind of suggestion.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Example prompts by capability** | Always, on an empty conversation | Shows range, costs nothing to try. Keep examples broad and true. |
| **Templates and pickers beside the box** | People struggle to phrase requests | Removes the writing burden. More interface to build. |
| **Contextual entry points** | The assistant acts on a specific object | 'Summarize this issue' on the issue itself needs no prompt at all. |

**Sources:** [Amershi et al. (CHI 2019) – Guidelines for human-AI interaction](https://www.microsoft.com/en-us/research/uploads/prod/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf) · [Google PAIR – People + AI Guidebook: Mental models](https://pair.withgoogle.com/chapter/mental-models/) · [NN/g – Prompt suggestions](https://www.nngroup.com/articles/prompt-suggestions/)

---

## Announcing a small new feature (`onboard-feature-announcement`)
**Platform:** desktop | **Principles:** `announce-in-proportion`, `one-guidance-at-a-time`, `deceptive-patterns`, `protect-users-work` | **Live demo:** `site/src/demos/onboarding/onboard-feature-announcement.tsx`

**Problem:** Relay ships saved filters. How do existing customers find out?

### ✕ Don't — Full-screen modal in the middle of someone's work
While the person is typing a comment on REL-142, the page dims and a large modal appears: an illustration, 'Introducing Saved Filters! 🎉', three paragraphs, and the buttons 'Try it now' and 'No thanks, I don't want to be more productive'. 'Try it now' navigates to the Issues list and the half-written comment is gone. The modal appears again the next day for anyone who closed it with ×.
- ✕ NN/g: 'Do not use modal dialogs for nonessential information that is not related to the current user flow.'
- ✕ It interrupts a task to describe a different one, and loses the person's work on the way.
- ✕ The decline label shames the person for declining, a documented deceptive pattern.

### ✓ Do — A 'New' label where the feature lives, one tip at first use
Nothing interrupts the comment. In the Issues list the Filters button carries a small 'New' label. The first time the person opens Filters, one tip sits inside the menu beside the new control: 'Save this filter to reuse it' with 'Got it'. After that, or after 14 days, the label and tip are gone. The Help menu's 'What's new' list has the entry with a link, for anyone who wants the detail.
- ✓ The announcement is the size of the change, and appears where the feature is used.
- ✓ Primer: labels are 'a softer way to highlight new features without pulling users off their primary task'.
- ✓ It ends: a view cap and an end date, as campaign governance requires.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Label, then a tip at first use** | Small and medium features | No interruption. Reaches only people who go near the feature, which is the right audience. |
| **What's new list** | Everything shipped | A pull surface people can read when they choose. Low reach on its own. |
| **Modal or banner** | A large change that affects everyone's work | Guaranteed attention. Use rarely, never mid-task, with a neutral decline. |

**Sources:** [GitHub Primer – Feature onboarding](https://primer.style/design/ui-patterns/feature-onboarding) · [NN/g – Modal & nonmodal dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/) · [deceptive.design – Confirmshaming](https://www.deceptive.design/types/confirmshaming)

---

## Confirming an email address (`onboard-check-inbox`)
**Platform:** all | **Principles:** `user-control-freedom`, `error-recovery`, `visibility-of-system-status`, `earned-friction` | **Live demo:** `site/src/demos/onboarding/onboard-check-inbox.tsx`

**Problem:** Sign-up needs to confirm the person's email. What is on the screen after they submit it?

### ✕ Don't — 'We sent you a link' and nothing to do
After entering an email the page shows an envelope illustration and 'Check your inbox! We sent a magic link to mina@halcyon.test.' There are no controls. The email address cannot be corrected, there is no resend, and nothing says how long to wait. A 'Simulate: open the link on your phone' control in the demo shows the result: the phone is signed in, and this tab still says 'Check your inbox!'.
- ✕ The step is passive: the person leaves the product to hunt in another app, and may not come back.
- ✕ A link opened on another device signs in the wrong one; NN/g notes the app switch and the risk of the spam folder.
- ✕ A typo in the address is a dead end with no way to fix it.

### ✓ Do — Code entry on the same screen, inbox shortcuts, resend, change email
The screen says 'Enter the 6-digit code we sent to mina@halcyon.test' with 'Change' beside the address, a single code field (one input that accepts paste and autofill, shown as six boxes), and 'Open Gmail' and 'Open Outlook' buttons. Below: 'Resend code' with a 30-second countdown, and 'Check spam if it is not there in a minute'. Typing the six digits verifies without a submit button and moves on. A wrong code shows 'That code did not match. 4 tries left' and keeps the field.
- ✓ The code works on any device and keeps this tab as the place where sign-up continues.
- ✓ The inbox shortcuts remove the hunt (Growth.design's 'sniper link').
- ✓ Resend and Change cover the two common failures: a slow email and a mistyped address.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Code plus link in one email** | Default | Works across devices and for people who prefer the link. Slightly longer email. |
| **Verify later** | Identity is not needed yet (solo use) | People start at once with a reminder banner. No controlled public evidence either way: test it. |
| **Federated sign-in or a passkey** | The person has a Google, Apple or Microsoft account | No email round trip at all. Offer it beside email, not instead of it. |

**Sources:** [NN/g – Passwordless accounts](https://www.nngroup.com/articles/passwordless-accounts/) · [Growth.design – The sniper link](https://growth.design/case-studies/sniper-link) · [web.dev – Sign-up form best practices](https://web.dev/articles/sign-up-form-best-practices)

---
