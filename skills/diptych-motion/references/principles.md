# Motion Physics, Choreography & Reduced Motion — Underlying Principles (33)

- **Asymmetric enter and exit** (`asymmetric-enter-exit`): Exits run 20–40% faster than enters (e.g. 300ms in, 200ms out; M3 fade 150 in, 75 out). Deliberate user actions like hold-to-confirm can be slow; system responses and releases snap back.
  *Source:* [NN/g – Animation duration](https://www.nngroup.com/articles/animation-duration/)
- **Compositor-only motion** (`compositor-only-motion`): Animate transform and opacity (cheap on the compositor); avoid width, height, top, left, margin and box-shadow, which trigger layout or paint on every frame. Prefer CSS, then WAAPI, then JS libraries, and never transition: all.
  *Source:* [web.dev – High-performance CSS animations](https://web.dev/articles/animations-guide)
- **Direct manipulation** (`direct-manipulation`): Continuous visible representation of objects, physical actions (drag, resize) instead of syntax, and rapid, incremental, reversible operations with immediate visible effect.
  *Source:* [NN/g – Direct Manipulation: Definition](https://www.nngroup.com/articles/direct-manipulation/)
- **Doherty threshold** (`doherty-threshold`): Productivity soars when the computer and user interact at a pace (<400 ms) where neither waits on the other. Use optimistic UI, skeletons and progress to stay under it.
  *Source:* [Laws of UX – Doherty Threshold](https://lawsofux.com/doherty-threshold/)
- **Duration scales with distance and size** (`duration-scales-with-distance`): Small feedback runs about 100ms, menus 150–200ms, modals 200–300ms, large movements up to 400ms; 500ms and up feels like a drag. Scale non-linearly so perceived speed stays constant.
  *Source:* [IBM Carbon – Motion](https://carbondesignsystem.com/elements/motion/overview/)
- **Ease-out for response** (`ease-out-responds`): Anything entering or responding to input starts fast and decelerates (strong custom ease-out such as cubic-bezier(0.23, 1, 0.32, 1)). Ease-in delays the moment the user is watching, so reserve it for short exits to off-screen.
  *Source:* [Microsoft Fluent – Timing and easing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing)
- **Feedback** (`feedback`): Communicate the result of every action immediately, informatively and proportionately. Too little leaves users guessing; too much becomes noise that gets ignored.
  *Source:* [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Flexibility and efficiency of use** (`flexibility-efficiency`): Accelerators hidden from novices (shortcuts, bulk actions, saved views) speed up experts so the design serves both. Nielsen heuristic #7.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Flow** (`flow`): A state of energized, absorbed focus that requires clear goals, immediate feedback and a balance of challenge and skill. Interruptions and friction break it.
  *Source:* [Laws of UX – Flow](https://lawsofux.com/flow/)
- **Forgiveness** (`forgiveness`): Design so mistakes are cheap: undo, soft-delete with restore, drafts, version history and non-destructive defaults make errors recoverable and exploration safe.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Gestalt: common fate** (`gestalt-common-fate`): Elements that move together are perceived as a group. Animate selected items together; avoid synchronized motion of unrelated items.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Gestalt: continuity** (`gestalt-continuity`): The eye follows lines, curves and alignments, perceiving aligned elements as a continuous sequence. Strong alignment guides scanning.
  *Source:* [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)
- **Gestures track 1:1 and hand off velocity** (`gesture-velocity-handoff`): During a drag the object follows the finger exactly, resists with rubber-banding past its bounds, and on release continues with the finger's velocity. Fast flicks dismiss even below the distance threshold; destructive outcomes commit only at gesture end.
  *Source:* [Emil Kowalski – Building a drawer component](https://emilkowal.ski/ui/building-a-drawer-component)
- **Honest progress motion** (`honest-progress`): Loaders appear only after about 150–300ms, stay at least 300–500ms once shown, are looped for 2–10s waits, and show percent-done only when progress is real. Fake or stalled bars erode trust.
  *Source:* [NN/g – Progress indicators](https://www.nngroup.com/articles/progress-indicators/)
- **Interruptible, velocity-preserving motion** (`interruptible-motion`): Users can change their mind mid-animation and the motion retargets from its current position (and velocity) instead of restarting or blocking input. Use CSS transitions or springs, not keyframes, for anything re-triggered quickly.
  *Source:* [Apple WWDC23 – Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/)
- **Latency reduction** (`latency-reduction`): Acknowledge every click within ~50 ms, do work in the background, and tell users when they must wait. Measure the user's productivity, not the computer's.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Locus of attention** (`locus-of-attention`): Attention is a single spotlight; feedback and mode indicators outside it are missed. Put status and errors where the user is looking.
  *Source:* [Raskin Center – Core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)
- **Match between system and the real world** (`match-real-world`): Speak the users' language with familiar words, concepts and natural ordering rather than internal jargon. Nielsen heuristic #2.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Mental model** (`mental-model`): Users' internal belief about how a system works, built from prior experience with other products. Match it, or teach the new model explicitly through the UI.
  *Source:* [NN/g – Mental Models and User Experience Design](https://www.nngroup.com/articles/mental-models/)
- **Motion inversely proportional to frequency** (`frequency-inverse-motion`): The more often an interaction happens, the less it should animate. Actions used 100+ times a day or triggered from the keyboard (command palette, context menu, J/K navigation) get no animation; rare moments may carry delight.
  *Source:* [Emil Kowalski – You don't need animations](https://emilkowal.ski/ui/you-dont-need-animations)
- **Motion needs a named purpose** (`motion-needs-purpose`): Animate only to give feedback, preserve spatial continuity, show a state change, direct attention, or (rarely) delight. If you cannot name which one, delete the animation. Several simultaneous animations compete and overwhelm.
  *Source:* [NN/g – The role of animation and motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)
- **Object constancy** (`object-constancy`): When an item changes position, size or screen, it should travel there visibly (FLIP, layout animation, shared-element / container transform) so the eye can track identity. Teleporting items force the user to re-find them and cause misclicks, especially when other people move them.
  *Source:* [Paul Lewis – FLIP your animations](https://aerotwist.com/blog/flip-your-animations/)
- **Origin-aware motion** (`origin-aware-motion`): Elements grow from, and return to, their source: popovers from the trigger, detail views from the card, toasts in and out of the same edge. Start at scale 0.9–0.97 with opacity 0, never scale(0); keep scale proportional to the element.
  *Source:* [Emil Kowalski – 7 practical animation tips](https://emilkowal.ski/ui/7-practical-animation-tips)
- **Perceived performance** (`perceived-performance`): How fast a system feels matters as much as how fast it is: optimistic updates, skeletons, progress indicators and instant acknowledgement shrink perceived wait.
  *Source:* [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Permit easy reversal of actions** (`easy-reversal`): Reversible actions relieve anxiety and encourage exploration of unfamiliar options. Shneiderman golden rule #6.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Preserve state** (`preserve-state`): Remember where users left off (scroll, filters, drafts, open panels) across sessions and devices so they can resume.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Reduce motion, don't remove feedback** (`reduce-not-remove-motion`): Under prefers-reduced-motion, replace movement, zoom and parallax with opacity or colour changes and keep the state cues. Removing every transition also removes feedback; vestibular users said they did not want all animation eliminated.
  *Source:* [Val Head (A List Apart) – Designing safer web animation for motion sensitivity](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/)
- **Spatial memory** (`spatial-memory`): Users remember where things are on screen and navigate by location. Keep positions stable; adaptive menus that reorder destroy this.
  *Source:* [Tidwell – Designing Interfaces (behavioral patterns)](https://www.oreilly.com/library/view/designing-interfaces-3rd/9781492051954/)
- **Stable text metrics (no font-driven layout shift)** (`stable-text-metrics`): Font loading, hover weight changes and live values must not reflow the layout. Use metric-matched fallbacks (size-adjust and ascent, descent and line-gap overrides), font-display swap or optional, reserved widths, and tabular digits, so targets don't move under the cursor.
  *Source:* [Chrome – Improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks)
- **Tabular figures for changing or stacked numbers** (`tabular-figures`): Numbers that update live or line up in columns use fixed-width (tabular) digits, right-aligned. Proportional digits jitter as values change and misalign in columns, which makes values harder to compare.
  *Source:* [Inter – tnum and numeric features](https://rsms.me/inter/)
- **Undo over confirmation** (`undo-over-confirm`): Habituation makes 'Are you sure?' dialogs click-through on autopilot; offer undo for reversible actions and reserve confirmation for truly irreversible ones.
  *Source:* [Raskin Center – Core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)
- **User control and freedom** (`user-control-freedom`): Users act by mistake and need a clearly marked 'emergency exit': cancel, back, undo and redo. Nielsen heuristic #3.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Visibility of system status** (`visibility-of-system-status`): Keep users informed about what is going on through appropriate feedback within a reasonable time. Nielsen heuristic #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
