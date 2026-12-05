# Design Systems, Tokens & Component APIs — Underlying Principles (26)

- **A design system is a product, not a project** (`system-as-product`): A system's value is realized only when products ship features using its parts. It needs a funded team, roadmap, backlog, support and customers (product teams), not a one-time launch.
  *Source:* [Nathan Curtis – A design system isn't a project, it's a product serving products](https://eightshapes.com/articles/a-design-system-isn-t-a-project-it-s-a-product-serving-products/)
- **Accessible by default (bake it into primitives)** (`accessible-by-default`): Focus management, roles, keyboard support, labelling and i18n are built into the base components, so every consumer inherits them and none can forget them.
  *Source:* [React Aria](https://react-aria.adobe.com/)
- **Central core, federated contribution** (`central-core-federated-contribution`): Successful systems always have a central team that owns architecture, tooling and core components, and they add community contribution gradually. Federated-only systems stall, and contribution is a real investment, not free labor.
  *Source:* [Nathan Curtis – The fallacy of federated design systems](https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542)
- **Composition over configuration** (`composition-over-configuration`): Prefer children, slots and compound components over ever-growing prop lists. Each boolean prop doubles the state space and creates impossible combinations, while composition lets consumers arrange parts without new API.
  *Source:* [Radix UI – Composition](https://www.radix-ui.com/primitives/docs/guides/composition)
- **Consistency and standards** (`consistency-standards`): Users should not have to wonder whether different words, situations or actions mean the same thing; follow platform and industry conventions. Nielsen #4, Shneiderman #1.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Constraints** (`constraints`): Physical, cultural, semantic and logical limits that restrict possible actions so the wrong ones are hard or impossible. They reduce what users must consider and prevent errors.
  *Source:* [Norman – The Design of Everyday Things (2013)](https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things)
- **Contrast by construction** (`contrast-by-construction`): Build color scales in a perceptual space so contrast is predictable from step distance (Stripe: 5 steps apart passes AA small text). Themes and tenant brands derived from the scale stay legible automatically.
  *Source:* [Stripe – Designing accessible color systems](https://stripe.com/blog/accessible-color-systems)
- **Deprecate with a migration path** (`deprecate-with-a-path`): Version semantically, and treat visual changes as potentially breaking. Remove things through a sequence: announce, mark deprecated, lint warning, codemod, then removal at a major version.
  *Source:* [EightShapes – Visual breaking change in design systems](https://eightshapes.com/articles/visual-breaking-change-in-design-systems/)
- **Design–code parity** (`design-code-parity`): Figma components and code components share names, variants, props and token sources, so a spec maps 1:1 to shipped UI. Drift is audited, not assumed away.
  *Source:* [Figma – Guide to variables](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma)
- **Enforce the system with tooling, not memos** (`enforce-with-tooling`): Lint rules that reject raw hex and spacing values, type-checked token functions, visual regression and a11y checks per story turn guidelines into guardrails. Adoption is measured as coverage and one-off counts.
  *Source:* [Atlassian – Use tokens in code](https://atlassian.design/foundations/tokens/use-tokens-in-code)
- **Error prevention** (`error-prevention`): Better than good error messages is a design that prevents problems: constraints, good defaults, confirmation for irreversible acts. Nielsen #5, Shneiderman #5.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Flexibility and efficiency of use** (`flexibility-efficiency`): Accelerators hidden from novices (shortcuts, bulk actions, saved views) speed up experts so the design serves both. Nielsen heuristic #7.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Gestalt: similarity** (`gestalt-similarity`): Elements that look alike (color, shape, size) are perceived as related even when apart. Keep interactive and static styles distinct.
  *Source:* [Laws of UX – Law of Similarity](https://lawsofux.com/law-of-similarity/)
- **Help and documentation** (`help-documentation`): Best if no explanation is needed; otherwise help should be searchable, contextual and focused on concrete steps. Nielsen heuristic #10.
  *Source:* [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **Jakob's law** (`jakobs-law`): Users spend most of their time on other sites, so they expect yours to work the same way. Use established conventions unless deviation clearly pays.
  *Source:* [Laws of UX – Jakob's Law](https://lawsofux.com/jakobs-law/)
- **Keep users in control** (`user-in-control`): Experienced users want to feel in charge; avoid surprises, unexpected changes to familiar behavior and actions the system takes on its own. Shneiderman golden rule #7.
  *Source:* [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html)
- **Knowledge in the world vs. in the head** (`knowledge-in-the-world`): Put the knowledge needed to act into the interface (labels, cues, constraints) for novices, while letting experts move it into memory (shortcuts). Precision of behavior comes from both combined.
  *Source:* [Norman – The Design of Everyday Things (2013)](https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things)
- **Make impossible states unrepresentable** (`impossible-states-unrepresentable`): Model mutually exclusive options as one enum (variant, size, tone), keep orthogonal concerns in separate props, and use types to forbid invalid combinations, such as an icon-only button without an aria-label.
  *Source:* [MUI – API design approach](https://mui.com/guides/api/)
- **Name tokens by role, not by value** (`semantic-token-naming`): Token names describe purpose (color.text.danger, bgColor-accent-emphasis), read broad to specific, and never encode the raw value. Choosing a token because its color matches breaks in other themes.
  *Source:* [Atlassian – Design tokens](https://atlassian.design/foundations/tokens/design-tokens)
- **Never use color as the only cue** (`color-not-sole-cue`): Pair color-coded meaning with a secondary cue (icon, text, pattern) for color-blind users and low-contrast conditions. Tognazzini; WCAG 1.4.1.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Signifier** (`signifier`): Any perceivable cue (deliberate or incidental, including social cues) that tells people where and how to act. 'What people need, and what design must provide, are signifiers.'
  *Source:* [Norman – Signifiers, not affordances](https://jnd.org/signifiers-not-affordances/)
- **Single source of truth for design decisions** (`single-source-of-truth-tokens`): Design decisions live once, as tokens in version control, and are generated into every platform (CSS, iOS, Android, Figma variables). Copies drift and one source does not.
  *Source:* [W3C Design Tokens Community Group – Format spec](https://www.designtokens.org/tr/drafts/format/)
- **Smart defaults** (`smart-defaults`): Pre-fill the option most users want when a clear winner exists, and make it easy to change. Abused defaults become the 'preselection' dark pattern.
  *Source:* [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)
- **Snowflake triage (not everything belongs in the system)** (`snowflake-triage`): Classify each new need as a one-off snowflake for the product backlog or a shared system addition. Admit only what is useful to many teams and unique, and test it before publishing.
  *Source:* [Brad Frost – A design system governance process](https://bradfrost.com/blog/post/a-design-system-governance-process/)
- **Token layering (option → decision → component)** (`token-layering`): Separate what values exist (primitives), what they are for (semantic decisions) and where they apply (component tokens). Themes, modes and rebrands re-point the decision layer, so primitives and component code stay untouched.
  *Source:* [Martin Fowler site – Design token-based UI architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html)
