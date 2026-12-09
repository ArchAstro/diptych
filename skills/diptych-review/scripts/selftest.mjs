#!/usr/bin/env node
/**
 * Mutation check for probes.mjs and component-lens.mjs: every probe must PASS on a sound page and
 * FAIL when that page is broken in the way the probe exists to catch.
 * Run from a directory where `playwright` resolves:  node .../selftest.mjs
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { contextOptions, runProbes } from "./probes.mjs";
import { runLens } from "./component-lens.mjs";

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
<main>${Array.from({ length: 8 }, (_, i) => `<div class="message">Message ${i} <button class="react">React</button></div>`).join("")}</main>
<footer><textarea id="composer" aria-label="Reply"></textarea><button id="send">Send</button></footer>${extraHtml}`;

const config = { primary: "#composer", density: ".message", baseline: { density: 6 } };
const cases = [
  ["sound page", "", "", null],
  ["control scrolled out of an inner scroll box, text below it (exempt)", "main { height: 300px }", `<div style="position:absolute;top:360px;left:8px;width:200px;height:50px;overflow:auto;background:#fff"><button>Row 1</button><button style="display:block;margin-top:30px">Row 2</button></div><p style="position:absolute;top:410px;left:8px;width:200px;height:80px;margin:0;background:#fff">Text under the box</p>`, null],
  ["links inside a closed <details> with text where they would be (exempt)", "main { height: 300px }", `<details style="position:absolute;top:440px;left:8px;width:200px"><summary style="min-height:44px">More</summary><a href="#a" style="display:block;height:44px">One</a><a href="#b" style="display:block;height:44px">Two</a></details><p style="position:absolute;top:484px;left:8px;width:200px;height:90px;margin:0;background:#fff"><a href="#c">Body link</a> text under the closed disclosure</p>`, null],
  ["open modal dialog over the page (backdrop is not chrome, page under it not judged)", "", `<dialog aria-label="Search" style="padding:12px"><button id="dlg-close" style="min-height:44px;min-width:120px">Close</button></dialog>`, null, () => document.querySelector("dialog").showModal(), { primary: "#dlg-close" }],
  ["two buttons overlapping inside an open modal", "", `<dialog aria-label="Search" style="padding:12px;width:300px;height:120px"><button id="dlg-close" style="position:absolute;left:12px;top:12px;width:120px;height:44px">Close</button><button style="position:absolute;left:32px;top:16px;width:120px;height:44px">Apply</button></dialog>`, "no_overlap", () => document.querySelector("dialog").showModal(), { primary: "#dlg-close" }],
  ["button drawn over its neighbor", "#new { position: relative; left: -40px }", "", "no_overlap"],
  ["400px fixed header", "header { position: fixed; left: 0; right: 0; height: 400px }", "", "chrome_budget"],
  ["primary control hidden", "#composer { display: none }", "", "primary_action_reachable"],
  ["primary control covered", "", `<div style="position:fixed;left:0;right:0;bottom:0;height:80px;background:#000"></div>`, "primary_action_reachable"],
  ["title clipped to a stub", "header h1 { flex: 0 0 30px }", "", "nav_collision"],
  ["page wider than the viewport", "main { width: 900px }", "", "no_horizontal_overflow"],
  ["fewer rows than the baseline", ".message { height: 300px }", "", "content_density"],
  ["20px button inside a declared specimen frame (exempt)", "main { height: 300px }", `<div class="specimen" style="position:absolute;top:360px;left:8px"><button style="min-width:20px;min-height:20px;width:20px;height:20px;padding:0">x</button></div>`, null],
  ["20px button inside an undeclared frame", "main { height: 300px }", `<div class="other" style="position:absolute;top:360px;left:8px"><button style="min-width:20px;min-height:20px;width:20px;height:20px;padding:0">x</button></div>`, "touch_targets"],
  ["undersized touch target", "#send { min-width: 20px; min-height: 20px; width: 20px; height: 20px }", "", "touch_targets"],
  ["focus hidden under a bar", "", `<a href="#" style="position:fixed;bottom:10px;left:10px;z-index:-1">hidden link</a>`, "focus_unobscured"],
  ["focus stop squeezed to zero width", "", `<span style="display:inline-block;width:0;overflow:hidden"><a href="#">Code</a></span>`, "focus_unobscured"],
  ["floating launcher over Send", "", `<div style="position:fixed;right:0;bottom:0;width:70px;height:70px;background:#06c"></div>`, "no_overlap"],
  // Exemptions: these must PASS.
  ["content scrolled under the sticky header (can scroll clear)", "html { scroll-padding: 56px 0 72px } main { height: auto; overflow: visible; padding-bottom: 80px } .message { height: 120px }", "", null, () => window.scrollTo(0, 70)],
  ["fixed link inside a clipped, collapsed ancestor", "", `<div style="overflow:hidden;height:0"><a href="#" style="position:fixed;top:60px;right:8px;display:block;min-width:44px;min-height:44px;background:#fff">Help</a></div>`, null],
  ["menu button layered inside a row link", ".message { position: relative } .message a { position: absolute; inset: 0 } .react { position: absolute; right: 4px; top: 8px }", "", null, () => document.querySelectorAll(".message").forEach((m) => m.insertAdjacentHTML("afterbegin", '<a href="#">Open</a>'))],
  ["hit area that only exists for coarse pointers", "#send { min-width: 24px; min-height: 24px; width: 24px; height: 24px; padding: 0; border: 0; position: relative } @media (pointer: coarse) { #send::after { content: ''; position: absolute; inset: -10px } }", "", null],
  ["24px icon with a 44px pseudo-element hit area", "#send { min-width: 24px; min-height: 24px; width: 24px; height: 24px; padding: 0; border: 0; position: relative } #send::after { content: ''; position: absolute; inset: -10px }", "", null],
  ["list rows wider than their own scroll panel (page itself fits)", "", `<aside id="panel" style="position:absolute;top:60px;left:8px;width:300px;height:200px;overflow-y:auto;background:#fff"><div style="display:grid;gap:8px"><div style="white-space:nowrap">Wire the panel resize handle <span style="padding:2px 8px;border:1px solid #999">Epic: list-detail layout polish</span></div></div></aside>`, "no_inner_overflow"],
  ["row cut off by an overflow: hidden card", "", `<div style="position:absolute;top:60px;left:8px;width:200px;height:60px;overflow:hidden;background:#fff"><div style="display:flex;gap:8px;width:420px"><button>Owner</button><button>Status</button><button>More filters</button></div></div>`, "no_inner_overflow"],
  // Exemptions: these must PASS.
  ["table wrapper and named region meant to scroll sideways (exempt)", "main { height: 300px }", `<div style="position:absolute;top:360px;left:8px;width:200px;overflow-x:auto;background:#fff"><table><tr><td style="white-space:nowrap">A very wide table cell that scrolls inside its wrapper</td></tr></table></div><div role="region" aria-label="Log" tabindex="0" style="position:absolute;top:440px;left:8px;width:200px;height:60px;overflow:auto;background:#fff"><div style="width:600px">wide log line</div></div>`, null],
  ["image cropped by a rounded overflow: hidden card (exempt)", "main { height: 300px }", `<div style="position:absolute;top:360px;left:8px;width:200px;height:80px;overflow:hidden;border-radius:8px"><svg width="400" height="80" style="display:block"><rect width="400" height="80" fill="#bbb"/></svg></div>`, null],
  ["ellipsis title and an off-canvas drawer inside a hidden box (exempt)", "", `<p style="position:absolute;top:60px;left:8px;width:150px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#fff">A long task title that truncates with an ellipsis</p><div style="position:absolute;top:90px;left:8px;width:200px;height:40px;overflow:hidden;background:#fff"><div style="position:absolute;left:100%;width:200px;height:40px">drawer</div></div>`, null],
  ["24px icon whose pseudo-element only reaches 36px", "#send { min-width: 24px; min-height: 24px; width: 24px; height: 24px; padding: 0; border: 0; position: relative } #send::after { content: ''; position: absolute; inset: -6px }", "", "touch_targets"],
];

const browser = await chromium.launch();
let bad = 0;
for (const [name, css, html, expectFail, setup, overrides] of cases) {
  const context = await browser.newContext(contextOptions("390x852"));
  const p = await context.newPage();
  await p.setContent(page(css, html));
  if (setup) await p.evaluate(setup);
  const result = await runProbes(p, { ...config, specimen: ".specimen", primary: name.includes("title") ? "#composer" : config.primary, ...overrides });
  const failed = result.probes.filter((x) => !x.pass).map((x) => x.name);
  const ok = expectFail === null ? failed.length === 0 : failed.includes(expectFail);
  if (!ok) bad++;
  if (!ok && process.env.SELFTEST_DEBUG) console.log(JSON.stringify(result.probes.filter((x) => !x.pass), null, 1).slice(0, 1500));
  console.log(`${ok ? "ok  " : "BAD "} ${name}: expected ${expectFail ?? "all pass"}, failed = [${failed.join(", ")}]`);
  await context.close();
}

// Component lens: a sound toolbar is clean; each break raises its own finding.
const bar = (extraCss = "", third = "Share") => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  * { box-sizing: border-box } body { margin: 0; padding: 16px; font: 14px system-ui }
  .bar { display: flex; align-items: center; gap: 8px; width: 340px }
  .bar button { height: 32px; padding: 0 12px; font: inherit; border: 1px solid #999; border-radius: 6px; background: #fff; white-space: nowrap }
  ${extraCss}
</style>
<div class="bar"><button id="a">Repository</button><button id="b">Computer</button><button id="c">${third}</button></div>`;
const lensCases = [
  ["sound toolbar", "", null],
  ["one control 3px low", "#b { position: relative; top: 3px }", "misaligned_centers"],
  ["one control taller", "#b { height: 36px }", "uneven_heights"],
  ["one control in a smaller font", "#c { font-size: 12px }", "inconsistent_fontSize"],
  ["uneven gaps", "#c { margin-left: 6px }", "uneven_gaps"],
  ["label wrapped to two lines", "#c { white-space: normal; width: 70px; height: auto }", "wrapped_label", "Default Workbench"],
  ["label clipped", "#c { width: 60px; overflow: hidden; text-overflow: ellipsis }", "clipped_label", "Default Workbench"],
  ["one control per row", ".bar { flex-direction: column; align-items: flex-start }", "stacked_controls"],
  ["row runs past its container", ".bar { width: 180px }", "spills_container"],
  ["ghost button in a row of outlined chips", "#c { background: transparent; border-color: transparent; padding: 0 4px }", "mixed_variants"],
  ["ghost button among black-bordered chips", ".bar button { border-color: rgb(0, 0, 0) } #c { background: transparent; border-color: transparent; padding: 0 4px }", "mixed_variants"],
  // Exemptions: these must stay clean.
  ["ghost / outlined / filled dialog footer (exempt)", "#a { background: transparent; border-color: transparent; padding: 0 4px } #c { background: #1a5; color: #fff; border-color: #1a5 }", null],
  ["ghost whose label lines up with the chips (exempt)", "#c { background: transparent; border-color: transparent }", null],
  ["one outlined action beside one ghost Cancel (exempt)", "#a { display: none } #c { background: transparent; border-color: transparent }", null],
  ["toggle row where only the pressed one is filled (exempt)", "#b, #c { background: transparent; border-color: transparent }", null, undefined, () => document.querySelectorAll(".bar button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0)))],
];
for (const [name, css, expect, third, setup] of lensCases) {
  const context = await browser.newContext(contextOptions("390x852"));
  const p = await context.newPage();
  await p.setContent(bar(css, third));
  if (setup) await p.evaluate(setup);
  const found = [];
  for (const mode of [{ selector: ".bar" }, { discover: true }]) {
    const groups = await runLens(p, mode);
    found.push(groups.length === 1 ? groups[0].findings.map((f) => f.check) : [`${groups.length} groups`]);
  }
  const ok = found.every((checks) => (expect === null ? checks.length === 0 : checks.includes(expect)));
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "BAD "} lens / ${name}: expected ${expect ?? "clean"}, found = [${found[0].join(", ")}] (discover: [${found[1].join(", ")}])`);
  await context.close();
}

await browser.close();
process.exit(bad ? 1 : 0);
