#!/usr/bin/env node
/**
 * Reskin Detector: the mechanical signals from references/anti-reskin-gate.md §1,
 * computed from `git diff`. Run it from inside the repository being overhauled.
 *
 *   node reskin-detector.mjs --base <sha> [--head HEAD] --ui-root <dir>
 *        [--nav-file <path>] [--surface-dir <dir>] [--routes-file <path>] [--tokens-only]
 *
 * Two ways to run it:
 *   - Per surface ticket: --base is the commit before the ticket, --ui-root and
 *     --surface-dir are the surface that ticket owns.
 *   - Whole overhaul (Phase 5): --base is the baseline commit, --ui-root is the
 *     UI source root, --surface-dir is the densest surface, plus --nav-file and
 *     --routes-file.
 *
 * Prints JSON: each signal, whether it smells, and the smell count.
 * Exit 1 when smells >= 2 (the gate fails), 0 otherwise, 2 on bad usage.
 * `--tokens-only` labels a tokens ticket: signals are still reported, exit is 0.
 *
 * Signals that need a flag you did not pass are reported as `skipped` and are
 * listed in `notMeasured`. A skipped signal is not a pass: say so in the journal.
 */
import { execFileSync } from "node:child_process";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) args[key] = true;
    else { args[key] = next; i++; }
  }
  return args;
}
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

const args = parseArgs(process.argv.slice(2));
if (typeof args.base !== "string" || typeof args["ui-root"] !== "string") {
  console.error("usage: reskin-detector.mjs --base <sha> --ui-root <dir> [--head HEAD] [--nav-file <path>] [--surface-dir <dir>] [--routes-file <path>] [--tokens-only]");
  process.exit(2);
}
const head = typeof args.head === "string" ? args.head : "HEAD";
const range = `${args.base}..${head}`;
const uiRoot = args["ui-root"];
const TEST = /(\.test\.|\.spec\.|\.e2e\.|\/e2e\/|\/__tests__\/|\/fixtures\/|\.snap$)/;
const UI = /\.(css|scss|sass|less|styl|tsx|jsx|ts|js|vue|svelte|html|astro)$/;

const changedLines = (paths) => {
  const out = git("diff", "--unified=0", "--no-color", range, "--", ...paths);
  const lines = [];
  let file = "";
  for (const line of out.split("\n")) {
    if (line.startsWith("+++ ")) { file = line.slice(6); continue; }
    if (line.startsWith("--- ") || line.startsWith("@@") || line.startsWith("diff ") || line.startsWith("index ")) continue;
    if (line.startsWith("+") || line.startsWith("-")) lines.push({ file, sign: line[0], text: line.slice(1) });
  }
  return lines;
};

// Signal 1: share of changed UI lines that are colour / token values.
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix|color)\(/;
const TOKEN_DECL = /^\s*--[\w-]+\s*:/; // custom property definition
const TOKEN_ONLY_VALUE = /^\s*[\w-]+\s*:\s*var\(--[\w-]+\)\s*;?\s*$/; // swapping one token for another
const RADIUS_SHADOW = /^\s*(border-radius|box-shadow|border(-\w+)?-color|outline-color|background(-color)?|color|fill|stroke)\s*:/;
const ui = changedLines([uiRoot]).filter((l) => UI.test(l.file) && !TEST.test(l.file) && l.text.trim() !== "");
const isSkin = (t) => COLOR.test(t) || TOKEN_DECL.test(t) || TOKEN_ONLY_VALUE.test(t) || RADIUS_SHADOW.test(t);
const skin = ui.filter((l) => isSkin(l.text)).length;
const skinShare = ui.length ? skin / ui.length : 0;

const signals = [];
const notMeasured = [];
signals.push({
  signal: "color_token_share",
  value: Number(skinShare.toFixed(3)),
  detail: { changedUiLines: ui.length, colorOrTokenLines: skin },
  smell: ui.length > 0 && skinShare > 0.5,
  rule: "> 0.5 of changed UI lines are colour or token values",
});

// Signal 2: navigation labels (set must change and shrink).
if (typeof args["nav-file"] === "string") {
  const labelsAt = (rev) => {
    let src = "";
    try { src = git("show", `${rev}:${args["nav-file"]}`); } catch { return null; }
    const found = new Set();
    for (const m of src.matchAll(/(?:label|title|name|aria-label)\s*[:=]\s*["'`]([^"'`]{2,40})["'`]/g)) found.add(m[1].trim());
    for (const m of src.matchAll(/>\s*([A-Z][A-Za-z &/-]{1,30})\s*</g)) found.add(m[1].trim());
    return found;
  };
  const before = labelsAt(args.base);
  const after = labelsAt(head);
  if (!before || !after) {
    notMeasured.push("nav_labels (nav file missing at base or head; pass the file that holds the nav at each revision)");
    signals.push({ signal: "nav_labels", skipped: true });
  } else {
    const removed = [...before].filter((x) => !after.has(x));
    const added = [...after].filter((x) => !before.has(x));
    signals.push({
      signal: "nav_labels",
      detail: { before: before.size, after: after.size, removed, added },
      smell: removed.length === 0 || after.size >= before.size,
      rule: "label set unchanged, or count did not go down",
    });
  }
} else {
  notMeasured.push("nav_labels (--nav-file)");
  signals.push({ signal: "nav_labels", skipped: true });
}

// Signals 3 and 4: the densest surface must change in structure, in component files.
const surfaceDir = args["surface-dir"] ?? args["dense-dir"];
if (typeof surfaceDir === "string") {
  const dense = changedLines([surfaceDir]).filter((l) => !TEST.test(l.file));
  const componentFiles = [...new Set(dense.filter((l) => /\.(tsx|jsx|vue|svelte|html|astro)$/.test(l.file)).map((l) => l.file))];
  const TAG = /<\/?[A-Za-z][\w.-]*/g;
  const tags = (sign) => dense.filter((l) => l.sign === sign && /\.(tsx|jsx|vue|svelte|html|astro)$/.test(l.file)).flatMap((l) => l.text.match(TAG) || []).length;
  const added = tags("+");
  const removed = tags("-");
  signals.push({
    signal: "surface_component_files",
    value: componentFiles.length,
    detail: { files: componentFiles.slice(0, 20) },
    smell: componentFiles.length === 0,
    rule: "0 component files touched on the surface",
  });
  signals.push({
    signal: "surface_structure",
    detail: { elementTagsAdded: added, elementTagsRemoved: removed },
    smell: added + removed < 4,
    rule: "fewer than 4 element tags added or removed (the element tree is the same)",
  });
} else {
  notMeasured.push("surface_component_files, surface_structure (--surface-dir)");
  signals.push({ signal: "surface_component_files", skipped: true }, { signal: "surface_structure", skipped: true });
}

// Signal 5: route count must go down.
if (typeof args["routes-file"] === "string") {
  const routesAt = (rev) => {
    let src = "";
    try { src = git("show", `${rev}:${args["routes-file"]}`); } catch { return null; }
    const found = new Set();
    for (const m of src.matchAll(/\bpath\s*[:=]\s*["'`]([^"'`]+)["'`]/g)) found.add(m[1]);
    return found;
  };
  const before = routesAt(args.base);
  const after = routesAt(head);
  if (!before || !after) {
    notMeasured.push("routes (routes file missing at base or head)");
    signals.push({ signal: "routes", skipped: true });
  } else {
    signals.push({
      signal: "routes",
      detail: { before: before.size, after: after.size, removed: [...before].filter((x) => !after.has(x)) },
      smell: after.size >= before.size,
      rule: "route count did not go down",
    });
  }
} else {
  notMeasured.push("routes (--routes-file)");
  signals.push({ signal: "routes", skipped: true });
}

const smells = signals.filter((s) => s.smell).length;
const tokensOnly = Boolean(args["tokens-only"]);
const verdict = tokensOnly ? "TOKENS-ONLY (exempt; not a surface ticket)" : smells >= 2 ? "FAIL" : "PASS";
console.log(JSON.stringify({ range, uiRoot, smells, verdict, notMeasured, signals }, null, 2));
process.exit(!tokensOnly && smells >= 2 ? 1 : 0);
