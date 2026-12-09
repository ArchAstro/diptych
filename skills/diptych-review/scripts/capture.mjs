#!/usr/bin/env node
/**
 * Diptych capture driver (Playwright): routes x viewports x themes.
 *
 * One run gives you, for every combination: a viewport screenshot, the
 * usability probes (`probes.mjs`), console errors and, with --lens, the
 * component crops and measurements (`component-lens.mjs`). The report records
 * the commit it was captured at, so proof can be checked for freshness.
 *
 * Use this instead of writing a one-off screenshot script. Check the config in
 * beside the app (e.g. `design-harness/capture.config.json`).
 *
 * Config (JSON):
 *   {
 *     "baseUrl": "http://127.0.0.1:5173",
 *     "routes": [
 *       { "name": "thread", "path": "/threads/t1?fixture=dense",
 *         "primary": "#composer textarea",              // required: the route's primary action
 *         "density": ".message", "baselineDensity": 6,  // optional
 *         "waitFor": ".message",                        // optional selector to wait for
 *         "specimen": ".demo-frame",                    // optional: framed examples of other UIs; their
 *                                                       // controls are skipped by touch_targets (also top-level)
 *         "scrollX": ".chip-rail",                      // optional: boxes meant to scroll sideways, skipped by
 *                                                       // no_inner_overflow (also top-level)
 *         "actions": [{ "press": "Control+k" }, { "type": "menu" }, { "waitFor": "[role=option]" }],
 *                                                       // optional: steps after load to reach a state with no URL
 *                                                       // (open dialog, typed query): press | type | click | waitFor
 *         "lens": ".composer, header" }                 // optional: components to crop; omit to discover
 *     ],
 *     "viewports": ["320x800", "390x852", "669x951", "1440x900"],   // default: probes' full list
 *     "themes": ["light", "dark"],
 *     "lensViewports": ["390x852", "1440x900"],
 *     "storageState": "auth.json"                       // optional signed-in state
 *   }
 *
 * CLI (run from the app directory, where `playwright` resolves):
 *   node capture.mjs --config capture.config.json --out shots/03-threads \
 *     [--only thread,home] [--lens] [--full-page] [--baseline shots/00-base/report.json]
 *
 * Exit 1 when any probe fails; with --baseline, only when a failure is new.
 * To attribute findings, capture the merge-base once (git worktree) and pass
 * its report as --baseline for every later run.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DEFAULT_VIEWPORTS, contextOptions, diffAgainstBaseline, runProbes } from "./probes.mjs";
import { lensPage } from "./component-lens.mjs";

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

const git = (...a) => {
  try { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
};

const args = parseArgs(process.argv.slice(2));
if (typeof args.config !== "string" || typeof args.out !== "string") {
  console.error("usage: capture.mjs --config <capture.config.json> --out <dir> [--only a,b] [--lens] [--full-page] [--baseline <report.json>]");
  process.exit(2);
}
const config = JSON.parse(readFileSync(args.config, "utf8"));
if (!config.baseUrl || !Array.isArray(config.routes) || config.routes.length === 0) {
  console.error("config needs `baseUrl` and a non-empty `routes` array.");
  process.exit(2);
}
const missing = config.routes.filter((r) => !r.name || !r.path || !r.primary).map((r) => r.name || r.path || "(unnamed)");
if (missing.length) {
  console.error(`every route needs name, path and primary (the selector of its main action). Missing on: ${missing.join(", ")}`);
  process.exit(2);
}
let chromium;
try {
  const require = createRequire(pathToFileURL(`${process.cwd()}/`).href);
  ({ chromium } = require("playwright"));
} catch {
  console.error("playwright is not resolvable from the current directory; run from a project that has it installed.");
  process.exit(2);
}

const only = typeof args.only === "string" ? new Set(args.only.split(",")) : null;
const routes = config.routes.filter((r) => !only || only.has(r.name));
const viewports = config.viewports ?? DEFAULT_VIEWPORTS;
const themes = config.themes ?? ["light", "dark"];
const lensViewports = new Set(config.lensViewports ?? ["390x852", "1440x900"]);
const out = resolve(args.out);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const results = [];
try {
  for (const route of routes) {
    for (const theme of themes) {
      for (const vp of viewports) {
        const context = await browser.newContext({
          ...contextOptions(vp, theme, 2),
          ...(config.storageState ? { storageState: config.storageState } : {}),
        });
        const page = await context.newPage();
        const consoleErrors = [];
        page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
        page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 200)));
        const dir = join(out, route.name);
        mkdirSync(dir, { recursive: true });
        const entry = { route: route.name, url: new URL(route.path, config.baseUrl).href, viewport: vp, theme };
        try {
          await page.goto(entry.url, { waitUntil: "networkidle", timeout: 45_000 });
          if (route.waitFor) await page.waitForSelector(route.waitFor, { timeout: 15_000 });
          // Steps to reach a state a URL cannot express (an open menu, a typed query, a dialog).
          for (const step of route.actions ?? []) {
            if (step.press) await page.keyboard.press(step.press);
            else if (step.type) await page.keyboard.type(step.type);
            else if (step.click) await page.click(step.click);
            else if (step.waitFor) await page.waitForSelector(step.waitFor, { timeout: 15_000 });
            else throw new Error(`unknown action ${JSON.stringify(step)}: use press, type, click or waitFor`);
          }
          entry.screenshot = join(dir, `${vp}-${theme}.png`);
          await page.screenshot({ path: entry.screenshot, fullPage: Boolean(args["full-page"]) });
          const probed = await runProbes(page, {
            primary: route.primary, density: route.density, specimen: route.specimen ?? config.specimen,
            scrollX: route.scrollX ?? config.scrollX,
            baseline: typeof route.baselineDensity === "number" ? { density: route.baselineDensity } : undefined,
          });
          entry.probes = probed.probes;
          if (args.lens && lensViewports.has(vp)) {
            entry.lens = await lensPage(page, { selector: route.lens, dir: join(dir, `lens-${vp}-${theme}`) });
          }
        } catch (error) {
          entry.probes = [{ name: "page_loaded", pass: false, detail: { error: String(error).slice(0, 300) } }];
        }
        entry.probes.push({ name: "no_console_errors", pass: consoleErrors.length === 0, detail: { consoleErrors: consoleErrors.slice(0, 20) } });
        entry.pass = entry.probes.every((p) => p.pass);
        results.push(entry);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
const report = {
  generatedAt: new Date().toISOString(),
  sha: git("rev-parse", "HEAD"),
  dirty: Boolean(git("status", "--porcelain", "--untracked-files=no")),
  baseUrl: config.baseUrl, total: results.length, failed: failed.length, results,
};
let diff = null;
if (typeof args.baseline === "string") {
  const base = JSON.parse(readFileSync(args.baseline, "utf8"));
  diff = diffAgainstBaseline(report, base);
  report.baseline = { file: args.baseline, sha: base.sha ?? null, known: diff.known, newFailures: diff.newFailures };
}
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));

for (const r of results) {
  const bad = r.probes.filter((p) => !p.pass).map((p) => p.name);
  const flagged = r.lens ? r.lens.filter((g) => g.findings.length).length : 0;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.route.padEnd(16)} ${r.viewport.padEnd(9)} ${r.theme.padEnd(5)} ${bad.join(", ")}${r.lens ? `  [lens: ${flagged}/${r.lens.length} groups flagged]` : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} passed at ${report.sha?.slice(0, 10) ?? "no git sha"}${report.dirty ? " (working tree dirty: commit, then re-capture for proof)" : ""}. Report: ${join(out, "report.json")}`);
if (diff) {
  console.log(`Against baseline ${String(report.baseline.sha ?? "").slice(0, 10)}: ${diff.newFailures.length} new, ${diff.known} known (pre-existing).`);
  for (const f of diff.newFailures.slice(0, 40)) console.log(`NEW   ${String(f.route).padEnd(16)} ${f.viewport.padEnd(9)} ${f.theme.padEnd(5)} ${f.key}`);
  process.exit(diff.newFailures.length ? 1 : 0);
}
process.exit(failed.length ? 1 : 0);
