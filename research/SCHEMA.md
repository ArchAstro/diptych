# Scenario JSON schema

Each `research/scenarios/<category>.json` is an array of:

```jsonc
{
  "id": "nav-hamburger-ios",          // kebab-case, prefixed by category slug, unique
  "category": "navigation",           // one of the category slugs below
  "title": "Primary navigation on iOS",
  "platform": "ios",                  // desktop | ios | android | mobile-web | all
  "problem": "How do you expose 4–5 top-level destinations on a phone?",
  "bad": {
    "title": "Hamburger drawer hiding everything",
    "description": "2–3 sentences describing exactly what the bad UI looks like (so it can be built as a live mock).",
    "why": ["Out of sight, out of mind: discoverability drops ...", "..."]
  },
  "good": {
    "title": "Bottom tab bar",
    "description": "2–3 sentences describing exactly what the good UI looks like.",
    "why": ["...", "..."]
  },
  "approaches": [                     // "the three ways" — exactly 3 proven idioms
    { "name": "Tab bar", "when": "3–5 peer destinations", "tradeoffs": "..." },
    { "name": "...", "when": "...", "tradeoffs": "..." },
    { "name": "...", "when": "...", "tradeoffs": "..." }
  ],
  "principles": ["fitts-law", "recognition-over-recall"],   // ids from research/principles.json
  "sources": [{ "title": "Apple HIG – Tab bars", "url": "https://..." }]
}
```

Category slugs: foundations, navigation, forms, data, collaboration, feedback, visual, mobile, accessibility, color, typography, spacing, systems, motion, craft, onboarding, ios-liquid-glass, ios-duo.

Principles live in `research/principles.json` plus topic files `research/principles-<topic>.json` (same shape); all are loaded and ids must be unique across them.
Platforms: desktop, ios, android, mobile-web, all.
