#!/usr/bin/env node
/** Capability parity ledger, driven in a browser. Run from site/: node ../design-harness/parity.mjs [baseUrl] */
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/");
const { chromium } = require("playwright");
const BASE = process.argv[2] ?? "http://127.0.0.1:5288/";
const rows = [];
const row = async (n, name, fn) => { try { const d = await fn(); rows.push([n, name, "PASS", d ?? ""]); } catch (e) { rows.push([n, name, "FAIL", String(e.message ?? e).split("\n")[0].slice(0, 160)]); } };
const assert = (c, m) => { if (!c) throw new Error(m); };
const b = await chromium.launch();
const desk = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await desk.newPage();
const go = async (pg, hash, wait) => { await pg.goto(BASE + hash, { waitUntil: "networkidle" }); if (wait) await pg.waitForSelector(wait); };

await go(p, "#/p/data-bulk-actions", ".pane .dk");
await row(1, "both demos live", async () => {
  for (const tone of ["bad", "good"]) {
    const box = p.locator(`#pane-${tone} .dk input[type=checkbox]`).first();
    await box.check({ force: true }); assert(await box.isChecked(), `${tone} checkbox did not check`);
  }
});
await row(2, "Reset restores a demo", async () => {
  await p.locator("#pane-bad .pane__reset").click();
  assert(!(await p.locator("#pane-bad .dk input[type=checkbox]").first().isChecked()), "still checked after Reset");
});
await row(4, "[ and ] move between siblings", async () => {
  await p.locator("h1").click(); await p.keyboard.press("]"); await p.waitForFunction(() => /#\/p\/(?!data-bulk-actions)/.test(location.hash));
  await p.waitForFunction(() => !/Selecting and acting/.test(document.querySelector("main h1")?.textContent ?? ""));
  const next = p.url(); await p.keyboard.press("["); await p.waitForFunction(() => /data-bulk-actions/.test(location.hash)); return next.split("#")[1];
});
await row(5, "principle row explains itself and links to the Library", async () => {
  const btn = p.locator(".rowbtn").first(); await btn.click();
  const body = p.locator(".rowbtn__body").first(); assert((await body.locator("p").innerText()).length > 20, "no summary");
  const href = await body.locator("a").getAttribute("href"); assert(/library\?lens=principle&principle=/.test(href), "bad link " + href); return href;
});
await row(6, "sources open in a new tab", async () => {
  const a = p.locator(".rows--sources a"); const n = await a.count(); assert(n > 0, "no sources");
  for (let i = 0; i < n; i++) { assert(/^https?:/.test(await a.nth(i).getAttribute("href")), "bad href"); assert((await a.nth(i).getAttribute("target")) === "_blank", "no target"); } return `${n} sources`;
});
await row(7, "/p/:id and /patterns/:topic resolve", async () => {
  await go(p, "#/patterns/data"); await p.waitForFunction(() => document.querySelector("main h1"));
  const h = await p.locator("main h1").first().innerText(); assert(!/not found|404/i.test(h), "topic URL 404: " + h); return `${p.url().split("#")[1]} → "${h.slice(0, 40)}"`;
});
await row(8, "⌘K and / open search with focus in the input", async () => {
  await go(p, "#/p/data-bulk-actions", ".spine"); await p.locator("h1").click();
  await p.keyboard.press("/"); await p.waitForSelector("[role=dialog] input"); await p.waitForFunction(() => document.activeElement?.tagName === "INPUT", null, { timeout: 2000 });
  await p.keyboard.press("Escape"); await p.waitForSelector("[role=dialog]", { state: "detached" });
  await p.keyboard.press("Control+k"); await p.waitForSelector("[role=dialog] input"); await p.keyboard.press("Escape");
});
await row(9, "theme toggle flips and persists", async () => {
  await p.keyboard.press("Escape");
  const before = await p.evaluate(() => document.documentElement.dataset.theme ?? "");
  await p.locator(".rail__theme").click(); const after = await p.evaluate(() => document.documentElement.dataset.theme);
  assert(after && after !== before, "theme did not change"); await p.reload({ waitUntil: "networkidle" });
  assert((await p.evaluate(() => document.documentElement.dataset.theme)) === after, "not persisted"); await p.locator(".rail__theme").click(); return after;
});
await row(10, "skip link is the first stop and focuses main", async () => {
  await p.keyboard.press("Escape"); await go(p, "#/p/data-bulk-actions", ".spine"); await p.reload({ waitUntil: "networkidle" }); await p.keyboard.press("Tab");
  assert(await p.evaluate(() => document.activeElement?.classList.contains("skip-link")), "first stop is not the skip link");
  await p.keyboard.press("Enter"); assert(await p.evaluate(() => document.activeElement?.id === "main"), "main not focused");
});
await row(11, "Back restores scroll", async () => {
  await go(p, "#/library"); await p.waitForFunction(() => document.body.scrollHeight > 2500);
  await p.evaluate(() => window.scrollTo(0, 1800)); await p.waitForTimeout(150);
  await p.evaluate(() => [...document.querySelectorAll('main a[href*="#/p/"]')].find((a) => { const r = a.getBoundingClientRect(); return r.top > 100 && r.bottom < innerHeight - 100 && r.width > 0; }).click()); await p.waitForSelector(".spine");
  await p.goBack(); await p.waitForTimeout(400); const y = await p.evaluate(() => window.scrollY); assert(Math.abs(y - 1800) < 60, "scrollY " + y); return `scrollY ${y}`;
});
await row("11b", "Back restores scroll deep in the principle lens", async () => {
  for (const depth of [5000, 12000]) {
    await go(p, "#/library?lens=principle", "[data-principle]"); await p.waitForFunction((d) => document.body.scrollHeight > d + 1200, depth);
    await p.evaluate((d) => window.scrollTo(0, d), depth); await p.waitForTimeout(200);
    await p.evaluate(() => [...document.querySelectorAll('main a[href*="#/p/"]')].find((a) => { const r = a.getBoundingClientRect(); return r.top > 100 && r.bottom < innerHeight - 100 && r.width > 0; }).click());
    await p.waitForFunction(() => location.hash.startsWith("#/p/")); await p.waitForSelector(".pat__title");
    await p.goBack(); await p.waitForTimeout(600); const y = await p.evaluate(() => window.scrollY); assert(Math.abs(y - depth) < 60, `wanted ${depth}, scrollY ${y}`);
  }
  return "5000 and 12000 restored";
});
await row("16", "typing in the Library filter keeps focus (real keys, not fill)", async () => {
  await go(p, "#/library", ".lib-row"); await p.click(".lib__search input"); await p.keyboard.type("table", { delay: 40 });
  const v = await p.inputValue(".lib__search input"); assert(v === "table", `input holds "${v}"`);
  assert(await p.evaluate(() => document.activeElement?.matches(".lib__search input")), "focus left the input");
  assert(/q=table/.test(p.url()), "URL " + p.url());
  // A hash-only goto returns before React has navigated: wait for the unfiltered list before scrolling.
  await go(p, "#/library", ".lib-row"); await p.waitForFunction(() => document.querySelectorAll(".lib-row").length > 100); await p.waitForTimeout(200);
  await p.evaluate(() => window.scrollTo(0, 300)); await p.waitForTimeout(100); // Raw mouse click: locator.click() scrolls a sticky element to its unstuck position first.
  const at = await p.evaluate(() => { const r = [...document.querySelectorAll(".lib__lens button")].find((x) => x.textContent === "Platform").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.click(at[0], at[1]); await p.waitForTimeout(150);
  assert(await p.evaluate(() => document.activeElement?.textContent === "Platform"), "focus left the Group by button");
  assert(await p.evaluate(() => window.scrollY) > 0, "lens change jumped to the top");
  return "q=table, focus kept on input and on Group by";
});
await row("17", "screenshot page #/capture/:id still shows both demos side by side", async () => {
  await go(p, "#/capture/data-bulk-actions", ".pane .dk");
  const panes = await p.evaluate(() => [...document.querySelectorAll(".pane")].map((e) => { const r = e.getBoundingClientRect(); const d = e.querySelector(".dk")?.getBoundingClientRect(); return [Math.round(r.width), Math.round(d?.height ?? 0)]; }));
  assert(panes.length === 2 && panes.every(([w, dk]) => w > 500 && dk > 300), JSON.stringify(panes)); return JSON.stringify(panes);
});
await row(12, "old research URL lands on the guide", async () => {
  await go(p, "#/research/08-mobile-web"); await p.waitForFunction(() => /#\/guides\/08-mobile-web/.test(location.hash)); await p.waitForSelector("main h1");
  return (await p.locator("main h1").first().innerText()).slice(0, 40);
});
await row(13, "every principle reachable", async () => {
  await go(p, "#/principles"); await p.waitForFunction(() => document.querySelectorAll("[data-principle]").length > 0 || document.querySelectorAll(".pgroup li, .principle").length > 0, null, { timeout: 5000 });
  const n = await p.evaluate(() => document.querySelectorAll("[data-principle]").length || document.querySelectorAll(".pgroup li, .principle").length); assert(n >= 181, `only ${n}`); return `${n} principles at ${p.url().split("#")[1]}`;
});

const phone = await b.newContext({ viewport: { width: 390, height: 852 }, hasTouch: true, isMobile: true });
const m = await phone.newPage();
await go(m, "#/p/data-bulk-actions", ".pane .dk");
await row(3, "phone Don't/Do switch (tap and arrow keys), not over the demo", async () => {
  await m.locator('.seg [data-tab="good"]').tap();
  assert(await m.locator("#pane-good").isVisible() && !(await m.locator("#pane-bad").isVisible()), "panes did not switch");
  await m.keyboard.press("ArrowLeft"); assert(await m.locator("#pane-bad").isVisible(), "arrow key did not switch");
  const pos = await m.locator(".seg").evaluate((e) => getComputedStyle(e).position); assert(pos !== "fixed", "switch is fixed over content");
});
await row("3b", "phone: tab bar reaches Library, Guides, Skills, Search", async () => {
  const labels = await m.locator(".tabbar > *").allInnerTexts(); assert(labels.join() === "Library,Guides,Skills,Search", labels.join());
  await m.locator(".tabbar button").tap(); await m.waitForSelector("[role=dialog] input");
});
await b.close();
rows.sort((a, b) => String(a[0]).localeCompare(String(b[0]), undefined, { numeric: true }));
for (const r of rows) console.log(`${r[2]}  ${String(r[0]).padEnd(3)} ${r[1]}${r[3] ? "  — " + r[3] : ""}`);
process.exit(rows.some((r) => r[2] === "FAIL") ? 1 : 0);
