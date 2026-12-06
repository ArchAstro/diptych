#!/usr/bin/env node
/**
 * Mutation check for probes.mjs: every probe must PASS on a sound page and
 * FAIL when that page is broken in the way the probe exists to catch.
 * Run from a directory where `playwright` resolves:  node .../selftest.mjs
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { runProbes } from "./probes.mjs";

const require = createRequire(pathToFileURL(`${process.cwd()}/`).href);
const { chromium } = require("playwright");

const page = (extraCss = "", extraHtml = "") => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  * { box-sizing: border-box } body { margin: 0; font: 16px system-ui }
  header { position: sticky; top: 0; height: 48px; display: flex; gap: 8px; align-items: center; padding: 0 8px; background: #eee }
  header h1 { font-size: 16px; margin: 0; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
  button, textarea { min-width: 44px; min-height: 44px }
  main { padding: 8px; height: 560px; overflow: auto }
  .message { height: 60px; border-bottom: 1px solid #ccc }
  footer { position: fixed; left: 0; right: 0; bottom: 0; height: 64px; padding: 8px; background: #eee; display: flex; gap: 8px }
  footer textarea { flex: 1 }
  ${extraCss}
</style>
<header><h1>Gateway reconnect</h1><button id="cmd">Cmds</button><button id="new">New</button></header>
<main>${Array.from({ length: 8 }, (_, i) => `<div class="message">Message ${i}</div>`).join("")}</main>
<footer><textarea id="composer" aria-label="Reply"></textarea><button id="send">Send</button></footer>${extraHtml}`;

const config = { primary: "#composer", density: ".message", baseline: { density: 6 } };
const cases = [
  ["sound page", "", "", null],
  ["button drawn over its neighbor", "#new { position: relative; left: -40px }", "", "no_overlap"],
  ["400px fixed header", "header { position: fixed; left: 0; right: 0; height: 400px }", "", "chrome_budget"],
  ["primary control hidden", "#composer { display: none }", "", "primary_action_reachable"],
  ["primary control covered", "", `<div style="position:fixed;left:0;right:0;bottom:0;height:80px;background:#000"></div>`, "primary_action_reachable"],
  ["title clipped to a stub", "header h1 { flex: 0 0 30px }", "", "nav_collision"],
  ["page wider than the viewport", "main { width: 900px }", "", "no_horizontal_overflow"],
  ["fewer rows than the baseline", ".message { height: 300px }", "", "content_density"],
  ["undersized touch target", "#send { min-width: 20px; min-height: 20px; width: 20px; height: 20px }", "", "touch_targets"],
  ["focus hidden under a bar", "", `<a href="#" style="position:fixed;bottom:10px;left:10px;z-index:-1">hidden link</a>`, "focus_unobscured"],
];

const browser = await chromium.launch();
let bad = 0;
for (const [name, css, html, expectFail] of cases) {
  const context = await browser.newContext({ viewport: { width: 390, height: 852 } });
  const p = await context.newPage();
  await p.setContent(page(css, html));
  const result = await runProbes(p, { ...config, primary: name.includes("title") ? "#composer" : config.primary });
  const failed = result.probes.filter((x) => !x.pass).map((x) => x.name);
  const ok = expectFail === null ? failed.length === 0 : failed.includes(expectFail);
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "BAD "} ${name}: expected ${expectFail ?? "all pass"}, failed = [${failed.join(", ")}]`);
  await context.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
