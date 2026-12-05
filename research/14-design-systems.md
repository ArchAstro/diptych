# 14 — Design Systems: structure, tokens, component APIs, governance

Scope: teams building complex multi-user web apps (desktop + mobile web). What a design system *is*, how the best ones are built, and what separates working systems from expensive component graveyards.

Companion files: [principles-systems.json](./principles-systems.json) (new principles) · [scenarios/systems.json](./scenarios/systems.json) (live-mock scenarios). Related: [07-visual-design.md](./07-visual-design.md), [09-accessibility.md](./09-accessibility.md).

---

## 1. Definitions

1. **Design system.** "A complete set of standards intended to manage design at scale using reusable components and patterns." It is "only as effective as the team that manages it." ([NN/g — Design Systems 101](https://www.nngroup.com/articles/design-systems-101/))
2. **Parts** (NN/g):
   1. **Style guide**: brand, content tone, visual and interaction standards, principles.
   2. **Component library**: reusable UI elements, each with a name, description, attributes, states and code.
   3. **Pattern library**: "collections of UI-element groupings or layouts", meaning reusable *solutions to recurring problems*.
   4. **Team**: the people who govern it.
3. **A system is a product.** Nathan Curtis (2016): *"A design system isn't a project. It's a product, serving products."* Its value is realized only when products ship features using its parts. It needs "a living, funded product with a roadmap & backlog, serving an ecosystem." ([EightShapes](https://eightshapes.com/articles/a-design-system-isn-t-a-project-it-s-a-product-serving-products/) · [Medium mirror](https://medium.com/p/74dcfffef935))
4. **"A library of solved problems."** Brad Frost: "the settled solutions that don't need re-hashed for the 15th time." ([Frost — The design system ecosystem](https://bradfrost.com/blog/post/the-design-system-ecosystem/))
5. **Design tokens.** "Small, repeatable design decisions" stored as name/value pairs ([Atlassian](https://atlassian.design/foundations/tokens/design-tokens)). Jina Anne and Jon Levine coined the term on the Salesforce Lightning Design System team around 2014. Salesforce's **Theo** turned token JSON into platform formats; its repo was archived in 2025 ([W3C DTCG note](https://www.w3.org/community/design-tokens/2026/06/17/thank-you-jina-and-val/) · [Theo repo](https://github.com/salesforce-ux/theo) · [Smashing Podcast ep. 3](https://smashingmagazine.com/2019/11/smashing-podcast-episode-3/)).

### 1.1 Component vs pattern vs style

| Layer | What it is | Example | Lives as |
|---|---|---|---|
| **Style / foundation** | Visual primitives | color, type scale, spacing, radius, motion, elevation, icons | tokens + docs |
| **Component** | One reusable UI unit with an API | Button, Combobox, Dialog, Table | code + Figma component |
| **Pattern** | A recurring *problem* and how to solve it using components | "Filtering a list", "Empty states", "Destructive confirmation", "Bulk edit" | guidance page + examples (rarely one component) |
| **Recipe** (Frost) | Product-specific composition of core parts | "InvoiceRow", "ProjectHeader" | product repo, can be promoted to core |
| **Smart component** (Frost) | Component wired to business logic or services | address autocomplete, payment form | product/platform repo |

GOV.UK keeps **Styles / Components / Patterns** as three top-level sections. GitLab Pajamas adds **Content** (UI text, tense, punctuation, dates) and **Accessibility** as first-class sections ([Pajamas](https://design.gitlab.com/)).

### 1.2 Atomic Design (Brad Frost) as a mental model

```
atoms ──▶ molecules ──▶ organisms ──▶ templates ──▶ pages
label      search form    site header   layout w/      template + real
input      (label+input   (logo+nav+    placeholder    content → tests
button      +button)       search)      content        the system
```
- "Atomic design is not a linear process." It is a way to move between parts and whole ([Atomic Design ch. 2](https://atomicdesign.bradfrost.com/chapter-2/)).
- **Pages** are where the system gets *tested*. Real content exposes the variants you missed.
- Caveat: nobody ships a folder called `molecules/`. Use the model for thinking and name things by purpose.

### 1.3 Kholmatova's three axes (Design Systems, Smashing 2017)
([book](https://www.smashingmagazine.com/printed-books/design-systems/) · [summary](https://andrewclark.super.site/product-book-summaries/design-systems))
1. **Rules: strict ↔ loose.** Strict means comprehensive, synced design/dev docs and rigorous process. Loose leaves room for experimentation.
2. **Parts: modular ↔ integrated.** Modular means interchangeable parts, which suits large e-commerce or government products. Integrated is tuned to one unique context, as in a marketing site.
3. **Organization: centralized ↔ distributed.**
4. She also separates **functional patterns** (the components themselves) from **perceptual patterns** (tone, color, type, motion, the "feel"), and recommends a **shared vocabulary** that names things by purpose.

Multi-user complex apps sit at **strict + modular + central-with-contribution**.

---

## 2. Ecosystem architecture (what to build, in layers)

From [Frost — The design system ecosystem](https://bradfrost.com/blog/post/the-design-system-ecosystem/):

```
┌──────────────────────────────────────────────────────┐
│ 5. PRODUCTS  (apps, sites)                           │
├──────────────────────────────────────────────────────┤
│ 4. Smart components (logic + services)   [optional]  │
├──────────────────────────────────────────────────────┤
│ 3. Recipes (product compositions)        [optional]  │
├──────────────────────────────────────────────────────┤
│ 2. Tech-specific impls (React, iOS…)     [optional]  │
├──────────────────────────────────────────────────────┤
│ 1. CORE: tokens · icons · components · docs site     │
└──────────────────────────────────────────────────────┘
```
- "Nearly all of these layers are optional." The architecture should be "only as complex as it needs to be."
- Recipes give product teams autonomy and protect the core team. Successful recipes get **promoted** into core.

---

## 3. Design tokens

### 3.1 Tier architecture

```
 OPTION / PRIMITIVE / REFERENCE      DECISION / SEMANTIC / SYSTEM         COMPONENT
 "what values exist"                 "what a value is FOR"                "where it's applied"
 ───────────────────────            ─────────────────────────────        ──────────────────────────
 blue-600   #2563EB  ◀───────────── color.bg.accent.bold  ◀───────────── button.primary.bg.rest
 blue-700   #1D4ED8  ◀───────────── color.bg.accent.bold.hover ◀──────── button.primary.bg.hover
 gray-900   #111827  ◀───────────── color.text.default   ◀────────────── input.text
 gray-0     #FFFFFF  ◀───────────── color.bg.surface     ◀────────────── card.bg
 space-4    16px     ◀───────────── space.inset.md       ◀────────────── dialog.padding
                          ▲
                          │  THEME / MODE swaps happen HERE
                          │  (light→dark, brand A→B, comfy→compact)
                          │  primitives stay put; semantic aliases re-point
```
- **Option tokens** define *what* is available. Not all of them get used. **Decision tokens** define *how* options apply. **Component tokens** define *where*. These are "layers, not tiers", and can be skipped for snowflakes ([Fowler — Design token-based UI architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html)).
- Start with **two layers** (option + decision) if decisions are stable. Add a **component layer** when decisions will evolve, at the cost of more tokens and maintenance (Fowler).
- **Product code consumes semantic tokens.** Primitives are often kept private: Style Dictionary can filter them out of the public build (Fowler).
- **Git is the single source of truth**, not the design tool (Fowler).

### 3.2 How real systems name tiers

| System | Tier 1 | Tier 2 | Tier 3 | Example |
|---|---|---|---|---|
| Material 3 | `md.ref.*` reference | `md.sys.*` system | component (no `comp` prefix) | `--md-sys-color-primary` → `--md-filled-button-container-color` ([Material Web theming](https://github.com/material-components/material-web/blob/main/docs/theming/README.md)) |
| Adobe Spectrum | primitive/global | semantic ("primary way consumers interact") | component-specific (small role) | `blue-900` → `accent-color-900` → `accent-content-color-default` ([Spectrum tokens](https://spectrum.adobe.com/page/design-tokens/)) |
| GitHub Primer | base | functional | component/pattern | `base-color-green-5` · `bgColor-accent-emphasis` · `button-primary-bgColor-hover` ([Primer token names](https://primer.style/product/primitives/token-names)) |
| Atlassian | (palette, private) | foundation.property.modifier | — | `color.icon.success`, `color.text` ([Atlassian tokens](https://atlassian.design/foundations/tokens/design-tokens)) |
| Fluent 2 | global | alias | (component in code) | `colorNeutralForeground1` ([Fluent 2 tokens](https://fluent2.microsoft.design/design-tokens)) |
| IBM Carbon | IBM palette (`$blue-60`) | role tokens | component tokens | `$interactive` → `$blue-60`; `$layer-01`, `$text-primary` ([Carbon themes](https://carbondesignsystem.com/elements/themes/overview/)) |
| Salesforce SLDS 2 | — | global styling hooks | (component hooks, SLDS 1 only for now) | `--slds-g-color-*`. Old design tokens **deprecated** ([SLDS tokens deprecated](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-design-tokens)) |

### 3.3 Naming grammar
1. **Read broad → specific.** Spectrum: `accent-background-color-hover` means *what's communicated* (accent), *what it affects* (background-color), and *when* (hover).
2. **Primer's slots:** `[prefix]-[namespace]-[pattern]-[variant]-[property]-[scale]`. Property is required, and only one variant per token is allowed. Color modifiers are `default | muted | emphasis`. Size modifiers are t-shirt, density (`condensed | normal | spacious`) and thickness. Use dashes in CSS and dots in JS.
3. **Atlassian:** `foundation.property.modifier`. "Choose tokens based on meaning … not specific values," because picking by matching color "can break the experience in other themes."
4. **Curtis's taxonomy:** namespace → object (component/element) → base (category, concept, property) → modifiers (variant, state, scale, mode) ([EightShapes — Naming tokens](https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676)).
5. **Never name semantics after values.** `color.blue` used as "primary" breaks the day primary becomes green. `color.text.danger` survives a rebrand.

### 3.4 Format, pipeline, tools
- **W3C DTCG format** ([spec](https://www.designtokens.org/tr/drafts/format/) · [TR index](https://tr.designtokens.org)). First stable version is **2025.10**. JSON with `$value` (required), `$type` (inherited from parent group), `$description`, `$extensions` (reverse-domain keys, must be preserved), and `$deprecated` (bool or string).
  - Aliases use `{group.token}`. JSON Pointer `$ref` reaches sub-properties. Circular refs are errors.
  - Types: color, dimension, fontFamily, fontWeight, duration, cubicBezier, number. Composites: strokeStyle, border, transition, shadow, gradient, typography.
  - Groups support `$root` and `$extends` for theme inheritance. Files are `.tokens` / `.tokens.json` with media type `application/design-tokens+json`.
  ```json
  {
    "color": {
      "$type": "color",
      "blue": { "600": { "$value": "#2563EB" } },
      "bg": {
        "accent": {
          "bold": { "$value": "{color.blue.600}", "$description": "Primary action fill" }
        }
      }
    }
  }
  ```
- **Style Dictionary** ([docs](https://styledictionary.com/info/tokens/)) is the build tool that turns tokens into CSS vars, SCSS, iOS, Android and JS. v4 reads DTCG `$value` or legacy `value`, one format per instance. Optional CTI (category/type/item) paths.
- **Pipeline** (Fowler): validate → build (Style Dictionary) → test (Storybook visual + a11y) → publish (npm + semantic-release) → notify consumers. Option: a preview deploy and PR approval for token changes.
- **Tokens Studio** (Figma plugin): edits tokens in Figma, syncs JSON to Git, and supports themes and sets. It bridges designers into the Git source of truth ([tokens.studio](https://tokens.studio/)).
- **Figma Variables**: collections × **modes** (light/dark, brand, density), aliasing, scoping (limit which variables appear on which properties). Publishing to libraries requires paid plans ([Figma guide](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma)).

### 3.5 Theming, dark mode, multi-brand, density, all through tokens
1. **Same names, different values.** Carbon: "Each theme shares the same variables and roles, with only the value changing." `$background` is White in the White theme and Gray 100 in the g100 theme. Carbon ships four themes: White, g10, g90 and g100.
2. **Dark mode ≠ inversion.** Map each semantic role to a value chosen for dark. Elevation goes *lighter* in dark (Material, Carbon layering). Shadows lose meaning. Saturated brand colors need desaturated or lighter steps. Apple: semantic colors such as `label`, `secondaryLabel` and `systemBackground` resolve per appearance *and* per Increase Contrast ([HIG — Color](https://developer.apple.com/design/human-interface-guidelines/color)).
3. **Generate themes from few inputs.** Linear's 2024 redesign defines each theme from **3 values (base, accent, contrast)** instead of 98 variables. It uses **LCH**, which is perceptually uniform, so "a red and a yellow with lightness 50 will appear roughly equally light." The contrast knob yields high-contrast accessibility themes automatically ([Linear — How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)).
4. **Contrast by construction.** Stripe built its palette in CIELAB so that "any two colors are guaranteed to have sufficient contrast for small text if they are at least five levels apart," or 4 levels for icons and large text ([Stripe — Accessible color systems](https://stripe.com/blog/accessible-color-systems)).
5. **Step semantics in the scale itself.**
   - Radix Colors uses 12 steps: 1–2 app backgrounds, 3–5 component bg (rest/hover/pressed), 6–8 borders (6 non-interactive, 8 focus), 9–10 solid fills, 11 low-contrast text, 12 high-contrast text ([Radix — Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)).
   - Vercel Geist uses 10 steps, 100–1000: 100–300 bg (default/hover/active), 400–600 borders, 700–800 high-contrast bg, 900 secondary text, 1000 primary text ([Geist colors](https://vercel.com/geist/colors)).
6. **Multi-brand / white-label.** Let tenants set *one or two* inputs, such as a brand hue. The system derives the rest and **clamps to contrast-safe steps**. Never let a tenant set raw text-on-brand pairs. Salesforce moved to global styling hooks partly for WCAG 2.1 contrast alignment.
7. **Density is a theme too.**
   - Atlassian lists density (cozy, comfortable, compact), reduced motion and typography as non-color themes.
   - Cloudscape: **comfortable** is the default and **compact** is opt-in for data-heavy pages (dashboards, resource lists). Apply it app-wide as a user preference, never to a single page. Alerts, help panels and dropdowns stay comfortable ([Cloudscape — Content density](https://cloudscape.design/foundation/visual-foundation/content-density/)).
   - Primer: `condensed | normal | spacious`.

---

## 4. Component API design

### 4.1 Rules of thumb
1. **Variants as enums, not booleans.** One `variant="primary|secondary|danger|ghost"` instead of `primary`, `secondary`, `danger` booleans that can conflict. Each boolean **doubles** the state space ([Vercel composition rule](https://raw.githubusercontent.com/vivalsy/SDD_Template/main/.claude/skills/vercel-composition-patterns/SKILL.md) · [MUI API guide](https://mui.com/guides/api/)).
2. **Separate orthogonal concerns** into separate props: `variant` (emphasis), `tone`/`intent` (meaning such as danger or success), `size`. Then `danger` × `ghost` is a legal combination, not a new boolean ([dev.to — variant vs intent](https://dev.to/ku5ic/why-i-separated-variant-from-intent-in-my-component-api-56k0)).
3. **Composition over configuration.** Content goes in children or slots (`<Card.Header>`, `<Dialog.Footer>`), not `title`, `subtitle`, `footerText`, `showFooter`, `footerAlign`…
4. **Compound components** (`Tabs.Root / Tabs.List / Tabs.Trigger / Tabs.Content`) share state through context. Consumers rearrange markup without new props (Radix, React Aria, shadcn).
5. **Polymorphism**: `as="a"` swaps the element. `asChild` (Radix) merges behavior into the child. The child must spread props and forward its ref, and you own the accessibility when you swap ([Radix — Composition](https://www.radix-ui.com/primitives/docs/guides/composition)).
6. **Controlled and uncontrolled**: support `value` + `onChange` *and* `defaultValue`, with the same names everywhere.
7. **Escape hatches are explicit and narrow.** Use `className` or Twilio Paste's `element` + `CustomizationProvider` to target named parts. Don't use `style` passthrough on every inner node. Uber Base Web exposes typed **overrides** per sub-element ([Base Web overrides](https://baseweb.design/guides/understanding-overrides/)).
8. **Consistent prop vocabulary** across components: `size`, `variant`, `disabled`, `onOpenChange`, `isInvalid`… React Aria and Spectrum enforce `is*` / `on*` naming.
9. **Accessibility in the primitive**: focus management, roles, keyboard and labelling are built into Dialog, Menu and Combobox. Consumers can't forget them.

### 4.2 Bad vs good

```tsx
// ❌ BAD: boolean-prop explosion. 2^9 = 512 combos, most invalid.
<Button
  primary secondary danger         // which wins?
  small large                       // both?
  iconLeft iconRight iconOnly       // iconOnly + label?
  loading disabled
  fullWidth rounded outline ghost
  label="Delete"
/>
```

```tsx
// ✅ GOOD: orthogonal enums, content as children, slots for icons
<Button variant="solid" tone="danger" size="md" loading={isSaving}>
  <Button.Icon><TrashIcon /></Button.Icon>
  Delete project
</Button>
// Type system forbids impossible states:
type ButtonProps =
  | { variant: 'solid' | 'outline' | 'ghost'; tone?: 'neutral' | 'accent' | 'danger';
      size?: 'sm' | 'md' | 'lg'; children: ReactNode }
  | { iconOnly: true; 'aria-label': string; children: ReactElement }; // label enforced
```

```tsx
// ❌ BAD: configuration card
<Card title="Billing" subtitle="Pro plan" showFooter footerText="Manage"
      footerAlign="right" headerIcon="card" headerAction={...} dense noPadding />

// ✅ GOOD: composition
<Card>
  <Card.Header icon={<CardIcon/>} action={<Menu/>}>
    <Card.Title>Billing</Card.Title>
    <Card.Description>Pro plan</Card.Description>
  </Card.Header>
  <Card.Body>…</Card.Body>
  <Card.Footer align="end"><Button variant="ghost">Manage</Button></Card.Footer>
</Card>
```

```tsx
// ✅ asChild: router link that looks and behaves like a Button
<Button asChild variant="outline"><Link href="/settings">Settings</Link></Button>
```

```css
/* ❌ hard-coded */          /* ✅ semantic tokens */
.alert { color:#B42318;      .alert { color: var(--color-text-danger);
  background:#FEF3F2;          background: var(--color-bg-danger-subtle);
  padding:13px 15px; }         padding: var(--space-inset-md); }
```

### 4.3 Headless vs styled vs copy-in

| Model | Examples | You get | You own | Best when |
|---|---|---|---|---|
| **Headless / unstyled primitives** | React Aria (Adobe), Radix Primitives, Ariakit, Headless UI | behavior, a11y, i18n (React Aria: 30+ languages, 13 calendar systems, RTL, input-modality-aware hover) ([React Aria](https://react-aria.adobe.com/)) | all visuals + tokens | You have a brand and a team to style it |
| **Styled library (package)** | MUI, Carbon, Polaris, Fluent UI, Cloudscape, Primer React | everything, versioned | overrides only | Speed and consistency matter more than distinctiveness |
| **Copy-in / open code** | shadcn/ui ("This is not a component library. It is how you build your component library.") ([shadcn docs](https://ui.shadcn.com/docs)) | source files on Radix/Base UI + Tailwind, a CLI/registry | the code, forever (no upstream updates) | Small or medium teams wanting control, AI-editable code |
| **Web components** | Polaris (Oct 2025; Polaris React deprecated), Material Web, Spectrum Web Components, Frost's recommendation for core | framework-agnostic | wrappers per framework | Many stacks, long-lived platform ([Polaris README](https://raw.githubusercontent.com/Shopify/polaris/HEAD/README.md) · [migration](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react)) |

### 4.4 Icon systems
1. One family, one grid (e.g., 24px with 2px padding), one stroke weight, one corner style. Mixing Material filled, Feather outline and FontAwesome reads as three products.
2. Ship icons as **components** (`<Icon name="trash" size="sm" />`) or tree-shakable imports. Size them by token (`icon.size.sm = 16`) and color by `currentColor`, so they inherit semantic text color.
3. Decorative icons get `aria-hidden`. Icon-only buttons **require** `aria-label`, enforced in types (§4.2).
4. Keep a metaphor registry so "settings" is always the gear and "delete" is always the trash, never alternated with an X.

---

## 5. Documentation

What good component docs contain (synthesized from Polaris, Atlassian, GOV.UK, Carbon, Pajamas):
1. **Live example + code** at the top, rendered from the real package. Never a screenshot that can drift.
2. **When to use / when not to use**, with links to the alternative ("Use a Link, not a ghost Button, for navigation").
3. **Do / Don't pairs**: visual side-by-side with a one-line rationale.
4. **Anatomy**: numbered parts diagram that maps to slot and prop names.
5. **Variants and states**: every variant × state matrix (rest, hover, focus, active, disabled, loading, error).
6. **Content guidelines**: label length, casing (sentence case), verb-first actions, and error message formula. Pajamas and GOV.UK keep a separate **content / voice and tone** section.
7. **Accessibility**: keyboard map, roles, what the consumer must still provide (labels).
8. **Props table** generated from types, plus tokens table (Material Web lists component tokens per component).
9. **Status badge**: alpha / beta / stable / deprecated, with the replacement link.
10. **Figma link + code link**, kept 1:1 in names (design–code parity).

GOV.UK publishes nothing without evidence. The contribution criteria are **Useful** and **Unique** at the proposal stage, then **Usable** (user-researched, including disabled users), **Consistent** (reuses existing styles and components, follows the style guide) and **Versatile** (works across services, browsers and assistive tech) ([GOV.UK contribution criteria](https://design-system.service.gov.uk/community/contribution-criteria/)).

---

## 6. Governance, team models and contribution

### 6.1 Team models (Curtis)

| Model | Definition | Pros | Cons / failure mode |
|---|---|---|---|
| **Solitary ("overlord")** | One product team builds for itself and others may use it | Fast, grounded in real product | Biased to the owner's needs. Others fork |
| **Centralized** | A dedicated team produces and supports the system for others | Efficiency, consistency, capacity | "Overlords don't scale". Bottleneck, ivory tower |
| **Federated** | Designers from many product teams decide together | Broad buy-in, domain expertise | Stalls without a core. Contributions compete with product work |
| **Central + federated contribution (Curtis 2020s, Salesforce)** | Central team owns architecture, tools and core. Community contributes gradually | Combines the strengths | Contribution needs real investment: "Successful federated activity requires a non-trivial capital expense." |

Curtis later recanted federated-only: "Federated-only is not a choice." Successful systems "always have a central team," and contribution is optional. Atlassian accepts only fixes from its community ([Curtis — The fallacy of federated design systems](https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542) · [Team models (2015)](https://articles.centercentre.com/?p=860) · [Salesforce team model](https://medium.com/salesforce-ux/the-salesforce-team-model-for-scaling-a-design-system-d89c2a2d404b)).

### 6.2 Governance flow (Frost)
([Frost — A design system governance process](https://bradfrost.com/blog/post/a-design-system-governance-process/))
```
need ─▶ 1 use existing? ──yes──▶ ship
          │no
          ▼
        2 talk to DS team ─▶ 3 classify: SNOWFLAKE (product backlog) | SYSTEM (DS backlog)
                                                │
          4 prototype ─▶ 5 review ─▶ 6 design/build/test (a11y, browsers, responsive)
          ─▶ 7 product sign-off ─▶ 8 document + changelog ─▶ 9 release (semver) ─▶ 10 adopt + QA
```
- **Snowflakes are legitimate.** Not every component belongs in the system. Curtis: "Most team-specific components don't belong there."

### 6.3 Versioning, deprecation, migration
1. **SemVer** is the baseline. Version the **whole library** (one number, simple) or **per component** (Atlassian; more granular, with dependency headaches) ([Frost — library vs component versioning](https://bradfrost.com/blog/post/design-system-versioning-single-library-or-individual-components/) · [EightShapes — Versioning](https://eightshapes.com/articles/versioning-design-systems)).
2. **Visual changes can be breaking** even when the API doesn't change, e.g. a color shift that breaks a product's contrast or a screenshot test ([EightShapes — Visual breaking change](https://eightshapes.com/articles/visual-breaking-change-in-design-systems/)).
3. **Deprecation sequence** (Curtis): announce in regular channels → set a timeline → doc notice + `$deprecated` / `@deprecated` → lint warning → codemod → removal at next major ([Curtis — Communicating change](https://nathanacurtis.substack.com/p/versioning-design-systems-48cceb5ace4d)).
4. **Codemods do the migration for consumers.** Examples: Atlassian `@atlaskit/codemod-cli` (`remove-token-fallbacks`), MUI codemods and Polaris migration guides. Changesets (Twilio Paste) generate changelogs per package.
5. **Run old and new side by side.** Polaris React and Polaris web components can render in the same app during migration.

### 6.4 Enforcement: linting and automated checks
| Tool | What it catches |
|---|---|
| Atlassian ESLint `ensure-design-token-usage` · `no-unsafe-design-token-usage` · `no-deprecated-design-token-usage` + `token()` with type-checked names + Babel plugin | raw colors and spacing, unknown or deprecated tokens ([Atlassian — Use tokens in code](https://atlassian.design/foundations/tokens/use-tokens-in-code)) |
| Primer `stylelint-config`: `primer/colors`, `primer/spacing`, `primer/typography`, `primer/borders`, `primer/box-shadow` | hard-coded CSS values ([primer/stylelint-config](https://github.com/primer/stylelint-config)) |
| SLDS Linter, e.g. `no-unsupported-hooks-slds2` | deprecated hooks and tokens ([SLDS Linter rules](https://developer.salesforce.com/docs/platform/slds-linter/guide/reference-rules.html)) |
| Chromatic / Storybook visual tests | pixel diffs per story in cloud browsers. TurboSnap tests only changed dependencies (up to 80% savings) ([Chromatic](https://www.chromatic.com/docs/)) |
| axe / Storybook a11y addon | per-story a11y violations |
| `react-scanner` | component and prop usage → adoption metrics |

### 6.5 Adoption metrics
1. **Coverage**: % of UI rendered by system components. REI Cedar reported a **61.9%** baseline on key pages. Productboard and others paint system components green and one-offs red, then count pixels ([Into Design Systems — Measuring impact](https://intodesignsystems.substack.com/p/measuring-design-system-impact-lessons) · [Productboard](https://productboard.com/blog/how-we-measure-adoption-of-a-design-system-at-productboard)).
2. **Usage vs coverage**: usage is how *often* components appear. Coverage is how *thoroughly* the product is built from the system. Raw counts mislead.
3. **One-off rate**: hard-coded values per KLOC (lint counts), detached Figma instances, local overrides.
4. **Version lag**: how many majors behind each product is. GOV.UK requires community tools to stay ≤ 3 months behind.
5. **Time-to-ship** for common features, support-ticket volume, and contribution PRs (a secondary metric, per Curtis).

### 6.6 Design–code drift
- **Causes:** Figma and code evolve separately, names diverge (`Primary/Large` vs `size="lg"`), detached instances, hand-tuned paddings.
- **Fixes:**
  1. Tokens in Git → Figma via Tokens Studio or Variables sync, so one source.
  2. Mirror names and variants exactly (Figma component properties = props).
  3. Figma Code Connect / doc links.
  4. Visual regression against reference renders.
  5. Periodic drift audits that overlay spec vs shipped.

---

## 7. Real systems: what each does best

| # | System | Owner | Platform / tech | Token approach | Standout practice | Link |
|---|---|---|---|---|---|---|
| 1 | **Material 3** | Google | Android, Web (Material Web, web components), Flutter | ref → sys → component. Dynamic color from a seed (HCT) | Dynamic color: a full scheme generated from one seed or wallpaper. Component tokens documented per component | [m3.material.io](https://m3.material.io/foundations/design-tokens/overview) |
| 2 | **Apple HIG** | Apple | iOS, macOS, visionOS (native) | Semantic dynamic system colors (`label`, `systemBackground`) | Semantics auto-adapt to dark mode and Increase Contrast. Platform conventions over brand | [HIG](https://developer.apple.com/design/human-interface-guidelines/) |
| 3 | **IBM Carbon** | IBM | React, Web Components, Angular, Vue | Role tokens over the IBM palette. 4 themes (White/g10/g90/g100) | **Layering tokens** (`$layer-01/02/03`) solve nested surfaces in dark and light | [carbondesignsystem.com](https://carbondesignsystem.com/elements/themes/overview/) |
| 4 | **Shopify Polaris** | Shopify | Web components (since Oct 2025). React deprecated | `--p-*` semantic tokens | Strong content and voice guidelines. Bold platform migration with side-by-side rendering | [shopify.dev/docs/api/polaris](https://shopify.dev/docs/api/polaris) |
| 5 | **Atlassian DS** | Atlassian | React (CSS-in-JS) | `foundation.property.modifier`. Light, dark and density themes | **Enforcement**: ESLint + `token()` + Babel + codemods. Per-component versioning | [atlassian.design](https://atlassian.design/foundations/tokens/design-tokens) |
| 6 | **GitHub Primer** | GitHub | React, Rails ViewComponents, CSS | base → functional → component. Strict naming grammar | Stylelint plugins forbid raw values. Many color modes, including colorblind and high-contrast | [primer.style](https://primer.style/product/primitives/token-names) |
| 7 | **Salesforce Lightning (SLDS 2)** | Salesforce | LWC, Aura | Origin of "design tokens" (2014). Now **global styling hooks** (`--slds-g-*`) | Invented the token concept + Theo. Shows a large-scale token deprecation with a linter | [lightningdesignsystem.com](https://lightningdesignsystem.com/dev-guidelines/best-practices) |
| 8 | **Adobe Spectrum + React Aria** | Adobe | React Spectrum, Spectrum Web Components, headless React Aria | global → alias → component. Platform scales | **Headless a11y + i18n primitives** used far outside Adobe | [spectrum.adobe.com](https://spectrum.adobe.com/page/design-tokens/) · [react-aria](https://react-aria.adobe.com/) |
| 9 | **Microsoft Fluent 2** | Microsoft | React v9, Web Components, iOS, Android | global → alias (`colorNeutralForeground1`) | One language across very different platforms. Built-in high-contrast support | [fluent2.microsoft.design](https://fluent2.microsoft.design/design-tokens) |
| 10 | **GOV.UK Design System** | UK GDS | Nunjucks/HTML + Sass (GOV.UK Frontend) | Sass settings | **Evidence-based contribution criteria**. Every pattern user-researched, including disabled users | [design-system.service.gov.uk](https://design-system.service.gov.uk/community/contribution-criteria/) |
| 11 | **Radix UI / Themes / Colors** | WorkOS | React | 12-step color scales with per-step semantics | Unstyled accessible primitives + `asChild`. Color scales designed for UI states | [radix-ui.com](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) |
| 12 | **shadcn/ui** | shadcn (Vercel) | React + Tailwind on Radix/Base UI | CSS variables (`--primary`, `--background`) | **Copy-in open code** + registry CLI. AI-editable | [ui.shadcn.com](https://ui.shadcn.com/docs) |
| 13 | **Vercel Geist** | Vercel | React (`@vercel/geistcn`) | 10-step scales (100–1000) with role per step | Typeface (Geist Sans/Mono) and system as one identity. High-contrast defaults | [vercel.com/geist](https://vercel.com/geist/colors) |
| 14 | **Linear** | Linear | Internal (web/Electron) | Theme generated from 3 inputs (base, accent, contrast) in LCH | Perceptual color generation. Automatic high-contrast themes | [linear.app/now](https://linear.app/now/how-we-redesigned-the-linear-ui) |
| 15 | **Stripe** | Stripe | Internal + Stripe Apps UI toolkit | CIELAB-built palette with contrast guarantees by step distance | "5 steps apart = AA small text": accessibility designed into the scale | [stripe.com/blog](https://stripe.com/blog/accessible-color-systems) |
| 16 | **Uber Base / Base Web** | Uber | React (Base Web), native | Theme object | Typed **overrides API** per sub-element as a disciplined escape hatch | [baseweb.design](https://baseweb.design/guides/understanding-overrides/) · [base.uber.com](https://base.uber.com/) |
| 17 | **Twilio Paste** | Twilio | React monorepo | `@twilio-paste/design-tokens` + theme package | Accessibility-first. `CustomizationProvider` + `element` prop for scoped customization. Changesets releases | [github.com/twilio-labs/paste](https://github.com/twilio-labs/paste) |
| 18 | **GitLab Pajamas** | GitLab | Vue (GitLab UI) + Tailwind | Tokens with authoring and usage guides | Fully public, open contribution. Content (tense, punctuation, dates) and accessibility conformance as first-class sections | [design.gitlab.com](https://design.gitlab.com/) |
| 19 | **AWS Cloudscape** | Amazon | React | Visual modes + **content density** tokens | Comfortable vs compact density as an app-wide user setting for data-heavy consoles | [cloudscape.design](https://cloudscape.design/foundation/visual-foundation/content-density/) |

---

## 8. When NOT to build one

([Sparkbox — When not to use a design system](https://sparkbox.com/foundry/when_not_to_use_a_design_system) · [NN/g](https://www.nngroup.com/articles/design-systems-101/))
1. **Small team, good communication.** "Premature abstractions are risky." A tokens file plus a handful of shared components is enough.
2. **Little active development**, e.g. campaign sites or finished CMS builds.
3. **Short runway.** A system team is "more of a cost center than a profit center." "Not everyone should aim to do a Lightning Design System from day one" (Kaelig Deloumeau-Prigent).
4. NN/g: systems pay off when "the company foresees years of future, replicable design work."
5. **Middle path:** adopt a headless or copy-in base (React Aria, Radix + shadcn) plus your own tokens. You get 80% of the benefit for 10% of the cost, and can graduate later.

---

## 9. Anti-patterns

| # | Anti-pattern | Symptom | Fix |
|---|---|---|---|
| 1 | **Hex soup** | `#2563EB`, `#2564EB`, `#2463EA` across 400 files. Rebrand takes months | Semantic tokens + lint rule blocking raw values |
| 2 | **Primitive leakage** | Product code uses `blue-600` directly. Dark mode breaks | Products may only use semantic tokens. Keep primitives private |
| 3 | **Value-named semantics** | `--color-blue-button` | Name by role: `--color-bg-accent-bold` |
| 4 | **Dark mode by inversion** | `filter: invert(1)`, photos negated, brand hue flipped | Separate token mapping per mode |
| 5 | **Boolean-prop explosion** | 14 toggles, impossible combos, docs can't show the matrix | Enum variants + orthogonal props + composition |
| 6 | **Configuration over composition** | `Card` with 22 props for every header/footer arrangement | Slots and compound components |
| 7 | **Kitchen-sink escape hatch** | `style`/`className` on every inner node. Overrides everywhere | Named parts (`element`, overrides) + tokens |
| 8 | **Seven buttons** | Each team re-implements Button with slightly different height or radius | One Button. Visual coverage audit |
| 9 | **Component zoo without guidance** | Props table only, no when-to-use or do/don't | Usage, do/don't, content and a11y sections |
| 10 | **Figma ≠ code** | Different names, variants, spacing | Shared token source, mirrored props, drift audit |
| 11 | **Ivory tower** | Central team ships what it likes, products fork | Product-as-customer roadmap, office hours, governance flow |
| 12 | **Federated-only** | "Everyone contributes", nobody owns it, it stalls | Central core + curated contribution |
| 13 | **Everything goes in** | Every product widget is promoted, so the system bloats | Snowflake triage. GOV.UK "useful + unique" test |
| 14 | **Silent breaking change** | Minor bump shifts colors and breaks product contrast | Treat visual change as breaking. Visual regression |
| 15 | **Deprecate without path** | "Removed in v5" with no codemod | `$deprecated` → lint warn → codemod → remove |
| 16 | **Unbounded tenant theming** | Customer sets yellow brand + white text at 1.6:1 | Derive from one input, clamp to contrast-safe steps |
| 17 | **Inconsistent icon sets** | Three families, mixed stroke and fill, X vs trash for delete | One family + metaphor registry |
| 18 | **Density by page** | One page compact, the next comfortable | App-wide density mode token |
| 19 | **Premature system** | 3-person startup builds a docs site before product-market fit | Tokens file + headless base. Grow later |

---

## 10. Checklist for a complex multi-user web app

1. Tokens: DTCG JSON in Git → Style Dictionary → CSS vars. Primitive / semantic (+ component when needed).
2. Modes: light, dark, high-contrast, compact/comfortable, all as token value sets, not code branches.
3. Headless a11y base (React Aria / Radix) under your styled components.
4. Component APIs: enums, orthogonal props, slots, `asChild`, controlled + uncontrolled, typed impossible states.
5. Docs: live example, when/when-not, do/don't, anatomy, states, content, a11y, props, tokens, status.
6. Governance: central team, contribution flow, snowflake triage, semver + changesets, codemods.
7. Enforcement: ESLint/Stylelint token rules, visual regression, axe per story.
8. Metrics: coverage %, one-off count, version lag, drift audits each quarter.

---

## Sources

1. NN/g — Design Systems 101: https://www.nngroup.com/articles/design-systems-101/
2. Brad Frost — Atomic Design ch. 2: https://atomicdesign.bradfrost.com/chapter-2/
3. Brad Frost — A design system governance process: https://bradfrost.com/blog/post/a-design-system-governance-process/
4. Brad Frost — The design system ecosystem: https://bradfrost.com/blog/post/the-design-system-ecosystem/
5. Brad Frost — Versioning: single library or individual components: https://bradfrost.com/blog/post/design-system-versioning-single-library-or-individual-components/
6. Nathan Curtis — A design system isn't a project, it's a product serving products: https://eightshapes.com/articles/a-design-system-isn-t-a-project-it-s-a-product-serving-products/
7. Nathan Curtis — Team models for scaling a design system (2015): https://articles.centercentre.com/?p=860
8. Nathan Curtis — The fallacy of federated design systems: https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542
9. Nathan Curtis — Naming tokens in design systems: https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676
10. Nathan Curtis — Versioning design systems / Communicating change: https://eightshapes.com/articles/versioning-design-systems · https://nathanacurtis.substack.com/p/versioning-design-systems-48cceb5ace4d
11. EightShapes — Visual breaking change: https://eightshapes.com/articles/visual-breaking-change-in-design-systems/
12. Salesforce UX — Team model for scaling a design system: https://medium.com/salesforce-ux/the-salesforce-team-model-for-scaling-a-design-system-d89c2a2d404b
13. Alla Kholmatova — Design Systems (Smashing): https://www.smashingmagazine.com/printed-books/design-systems/ · summary https://andrewclark.super.site/product-book-summaries/design-systems
14. W3C DTCG — Format spec (draft) and TR index: https://www.designtokens.org/tr/drafts/format/ · https://tr.designtokens.org
15. W3C DTCG — Thank you Jina and Val: https://www.w3.org/community/design-tokens/2026/06/17/thank-you-jina-and-val/
16. Salesforce Theo: https://github.com/salesforce-ux/theo
17. Smashing Podcast ep. 3, Jina Anne: https://smashingmagazine.com/2019/11/smashing-podcast-episode-3/
18. Martin Fowler site — Design token-based UI architecture: https://martinfowler.com/articles/design-token-based-ui-architecture.html
19. Style Dictionary — Tokens: https://styledictionary.com/info/tokens/
20. Tokens Studio: https://tokens.studio/
21. Figma — Guide to variables: https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma
22. Material Web — Theming: https://github.com/material-components/material-web/blob/main/docs/theming/README.md · M3 tokens https://m3.material.io/foundations/design-tokens/overview
23. Adobe Spectrum — Design tokens: https://spectrum.adobe.com/page/design-tokens/
24. React Aria: https://react-aria.adobe.com/
25. GitHub Primer — Token names: https://primer.style/product/primitives/token-names · stylelint-config https://github.com/primer/stylelint-config
26. Atlassian — Design tokens: https://atlassian.design/foundations/tokens/design-tokens · Use tokens in code https://atlassian.design/foundations/tokens/use-tokens-in-code
27. Fluent 2 — Design tokens: https://fluent2.microsoft.design/design-tokens
28. IBM Carbon — Themes: https://carbondesignsystem.com/elements/themes/overview/
29. Salesforce — Design tokens (deprecated) / SLDS best practices / SLDS Linter: https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-design-tokens · https://lightningdesignsystem.com/dev-guidelines/best-practices · https://developer.salesforce.com/docs/platform/slds-linter/guide/reference-rules.html
30. Shopify Polaris: https://shopify.dev/docs/api/polaris · README https://raw.githubusercontent.com/Shopify/polaris/HEAD/README.md · migration https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react
31. GOV.UK — Contribution criteria: https://design-system.service.gov.uk/community/contribution-criteria/ · Propose https://design-system.service.gov.uk/community/propose-a-component-or-pattern/
32. Radix — Composition (asChild): https://www.radix-ui.com/primitives/docs/guides/composition · Colors scale https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
33. shadcn/ui: https://ui.shadcn.com/docs
34. Vercel Geist: https://vercel.com/geist/introduction · https://vercel.com/geist/colors
35. Linear — How we redesigned the Linear UI: https://linear.app/now/how-we-redesigned-the-linear-ui
36. Stripe — Designing accessible color systems: https://stripe.com/blog/accessible-color-systems
37. Apple HIG — Color: https://developer.apple.com/design/human-interface-guidelines/color
38. Cloudscape — Content density: https://cloudscape.design/foundation/visual-foundation/content-density/
39. Twilio Paste: https://github.com/twilio-labs/paste
40. GitLab Pajamas: https://design.gitlab.com/
41. Uber Base / Base Web overrides: https://base.uber.com/ · https://baseweb.design/guides/understanding-overrides/
42. Chromatic docs: https://www.chromatic.com/docs/
43. Sparkbox — When not to use a design system: https://sparkbox.com/foundry/when_not_to_use_a_design_system
44. Into Design Systems — Measuring impact: https://intodesignsystems.substack.com/p/measuring-design-system-impact-lessons
45. Productboard — Measuring DS adoption: https://productboard.com/blog/how-we-measure-adoption-of-a-design-system-at-productboard
46. MUI — API design approach: https://mui.com/guides/api/
47. dev.to — Separating variant from intent: https://dev.to/ku5ic/why-i-separated-variant-from-intent-in-my-component-api-56k0
48. Vercel composition patterns — avoid boolean props (skill mirror): https://raw.githubusercontent.com/vivalsy/SDD_Template/main/.claude/skills/vercel-composition-patterns/SKILL.md
