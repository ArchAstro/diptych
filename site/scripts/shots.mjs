#!/usr/bin/env node
/**
 * Dump high-resolution screenshots of every scenario plate (and the main site pages)
 * so the design can be reviewed visually, offline, in bulk.
 *
 *   node scripts/shots.mjs                       # all scenarios, desktop@2x + phone@3x, + site pages
 *   node scripts/shots.mjs --ids nav-menu-ios,data-table-anatomy
 *   node scripts/shots.mjs --category color --variants desktop
 *   node scripts/shots.mjs --theme dark --no-pages
 *
 * Options
 *   --base <url>         site origin (default http://127.0.0.1:5288/)
 *   --out <dir>          output dir (default ./screenshots)
 *   --ids a,b            only these scenario ids
 *   --category c         only this category
 *   --variants d,m       desktop (1440w @2x) and/or mobile (390w @3x). default both
 *   --theme light|dark   default light
 *   --scale <n>          override device scale factor for every variant
 *   --concurrency <n>    parallel tabs (default 4)
 *   --no-pages           skip site pages (home, topics, principles, research)
 *   --pages-only         only the site pages
 *   --chrome <path>      Chrome binary
 *
 * Filmstrip mode (motion review): records frames of both panes after an interaction.
 *   node scripts/shots.mjs --filmstrip motion-toast-stack --act ".dk button"
 *   --act <css>          element to click inside each pane's demo (or --act-bad / --act-good)
 *   --hover              hover instead of click
 *   --frames <n>         frames to capture (default 12)
 *   --every <ms>         target gap between frames (default 50)
 *   --slowmo <n>         slow CSS/WAAPI animations n× via the Animation domain (default 1)
 *   Output: <out>/filmstrips/<id>.png (+ <id>-frames/NN.png). Timestamps are real, not nominal.
 *   --no-sheets          skip contact-sheet PNGs (<out>/sheets/<variant>-<category>.png)
 *
 * Output: <out>/<variant>/<category>/<id>.png, <out>/pages/<variant>/*.png,
 *         <out>/manifest.json and <out>/index.html (contact sheet for review).
 *
 * Zero dependencies: drives headless Chrome over the DevTools protocol (Node ≥ 22 WebSocket).
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteDir = resolve(here, "..");
const researchDir = resolve(siteDir, "../research");

// ── args ────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return def;
  const v = argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const base = String(flag("base", "http://127.0.0.1:5288/")).replace(/#.*$/, "");
const outDir = resolve(siteDir, String(flag("out", "screenshots")));
const onlyIds = flag("ids", "") ? String(flag("ids")).split(",").map((s) => s.trim()) : null;
const onlyCategory = flag("category", null);
const variantNames = String(flag("variants", "desktop,mobile")).split(",").map((s) => s.trim());
const theme = String(flag("theme", "light"));
const scaleOverride = flag("scale", null) ? Number(flag("scale")) : null;
const concurrency = Math.max(1, Number(flag("concurrency", 4)));
const withPages = !argv.includes("--no-pages");
const pagesOnly = argv.includes("--pages-only");
const chromePath = String(
  flag("chrome", process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
);

const VARIANTS = {
  desktop: { width: 1440, height: 900, scale: 2, mobile: false },
  mobile: { width: 390, height: 844, scale: 3, mobile: true },
};
const variants = variantNames.filter((v) => VARIANTS[v]).map((v) => ({ name: v, ...VARIANTS[v], ...(scaleOverride ? { scale: scaleOverride } : {}) }));

// ── scenarios ───────────────────────────────────────────────────────────
const scenarios = readdirSync(join(researchDir, "scenarios"))
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(researchDir, "scenarios", f), "utf8")))
  .filter((s) => (!onlyIds || onlyIds.includes(s.id)) && (!onlyCategory || s.category === onlyCategory));

const categories = [...new Set(scenarios.map((s) => s.category))];
const researchSlugs = readdirSync(researchDir).filter((f) => /^\d+-.*\.md$/.test(f)).map((f) => f.replace(/\.md$/, ""));

const jobs = [];
for (const v of variants) {
  for (const s of pagesOnly ? [] : scenarios) {
    jobs.push({
      kind: "scenario",
      id: s.id,
      title: s.title,
      category: s.category,
      variant: v,
      url: `${base}#/capture/${s.id}?theme=${theme}`,
      file: join(outDir, v.name, s.category, `${s.id}.png`),
    });
  }
  if (withPages && !onlyIds) {
    const pages = [
      ["home", "#/"],
      ["principles", "#/principles"],
      ["research", "#/research"],
      ...categories.map((c) => [`topic-${c}`, `#/patterns/${c}`]),
      ...researchSlugs.slice(0, 2).map((r) => [`research-${r}`, `#/research/${r}`]),
    ];
    for (const [name, hash] of pages) {
      jobs.push({ kind: "page", id: name, title: name, category: "pages", variant: v, url: `${base}${hash}`, file: join(outDir, "pages", v.name, `${name}.png`) });
    }
  }
}

// ── CDP plumbing ────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = mkdtempSync(join(tmpdir(), "diptych-shots-"));
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--force-color-profile=srgb",
      "--font-render-hinting=none",
      "--disable-features=Translate,MediaRouter,CalculateNativeWinOcclusion",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return { proc, port, profile, ws: (await r.json()).webSocketDebuggerUrl };
    } catch {}
    await sleep(100);
  }
  proc.kill();
  throw new Error(`Chrome did not start (${chromePath})`);
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    }
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  return new Promise((res, rej) => {
    ws.onopen = () => res({ send, close: () => ws.close() });
    ws.onerror = rej;
  });
}

async function newTab(cdp, { freeze = true } = {}) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => cdp.send(m, p, sessionId);
  await s("Page.enable");
  await s("Runtime.enable");
  await s("Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => {});
  // Freeze motion on every page (capture route also does this itself).
  if (freeze) await s("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('capture'));
      const st=document.createElement('style');st.textContent='*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;caret-color:transparent!important}';
      document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(st));`,
  });
  return { s, targetId };
}

const evaluate = async (s, expression) => (await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;

async function shoot(tab, job) {
  const { s } = tab;
  const v = job.variant;
  await s("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: v.scale, mobile: v.mobile });
  await s("Emulation.setTouchEmulationEnabled", { enabled: v.mobile });
  await s("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await s("Page.navigate", { url: "about:blank" });
  await s("Page.navigate", { url: job.url });

  let status = "timeout";
  const t0 = Date.now();
  while (Date.now() - t0 < 20000) {
    await sleep(120);
    if (job.kind === "scenario") {
      const flagVal = await evaluate(s, "document.documentElement.dataset.shotReady || ''").catch(() => "");
      if (flagVal) {
        status = flagVal === "1" ? "ok" : flagVal;
        break;
      }
    } else {
      const ready = await evaluate(s, "document.readyState === 'complete' && !!document.querySelector('main')").catch(() => false);
      if (ready) {
        await evaluate(s, "document.fonts.ready.then(() => true)");
        await sleep(900);
        status = "ok";
        break;
      }
    }
  }
  const errors = await evaluate(s, "document.body ? (document.body.innerText.includes('This demo crashed') ? 'crashed' : '') : 'blank'");
  if (errors) status = errors;

  const height = Math.ceil(await evaluate(s, "Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)"));
  // Chrome can't rasterize a single capture taller than ~16k device px: tile tall pages.
  const tileCss = Math.floor(15000 / v.scale);
  const tiles = Math.max(1, Math.ceil(height / tileCss));
  mkdirSync(dirname(job.file), { recursive: true });
  for (let t = 0; t < tiles; t++) {
    const y = t * tileCss;
    const h = Math.min(tileCss, height - y);
    const { data } = await s("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      fromSurface: true,
      clip: { x: 0, y, width: v.width, height: h, scale: 1 },
    });
    const file = t === 0 ? job.file : job.file.replace(/\.png$/, `-${t + 1}.png`);
    writeFileSync(file, Buffer.from(data, "base64"));
  }
  return { status, height, tiles, px: `${v.width * v.scale}×${height * v.scale}` };
}

// ── run ─────────────────────────────────────────────────────────────────
const probe = await fetch(base).catch(() => null);
if (!probe?.ok) {
  console.error(`Site not reachable at ${base}. Start it with: npm run dev -- --port 5288 --host 127.0.0.1`);
  process.exit(1);
}

if (flag("filmstrip", null)) {
  await filmstrip(String(flag("filmstrip")));
  process.exit(process.exitCode ?? 0);
}

async function filmstrip(id) {
  const v = { ...(VARIANTS[variantNames[0]] ?? VARIANTS.desktop), ...(scaleOverride ? { scale: scaleOverride } : {}) };
  const frames = Number(flag("frames", 12));
  const every = Number(flag("every", 50));
  const slowmo = Number(flag("slowmo", 1));
  const hover = argv.includes("--hover");
  const act = flag("act", null);
  const acts = { bad: flag("act-bad", act), good: flag("act-good", act) };
  const dir = join(outDir, "filmstrips");
  const framesDir = join(dir, `${id}-frames`);
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });

  const chrome = await launchChrome();
  const cdp = await connect(chrome.ws);
  const { s } = await newTab(cdp, { freeze: false });
  try {
    await s("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: v.scale, mobile: v.mobile });
    await s("Emulation.setTouchEmulationEnabled", { enabled: v.mobile });
    await s("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: argv.includes("--reduced") ? "reduce" : "no-preference" }] });
    await s("Page.navigate", { url: `${base}#/capture/${id}?theme=${theme}&motion=1` });
    for (let i = 0; i < 150; i++) {
      await sleep(100);
      if (await evaluate(s, "document.documentElement.dataset.shotReady || ''").catch(() => "")) break;
    }
    const ready = await evaluate(s, "document.documentElement.dataset.shotReady || ''");
    if (ready !== "1") {
      console.error(`✗ filmstrip ${id}: ${ready || "timeout"} (unknown id, or the demo didn't load)`);
      process.exitCode = 1;
      return;
    }
    await sleep(400);
    if (slowmo !== 1) {
      await s("Animation.enable");
      await s("Animation.setPlaybackRate", { playbackRate: 1 / slowmo });
    }
    // region: both demo stages (union), scrolled into view
    const rect = await evaluate(s, `(() => {
      const st = [...document.querySelectorAll('.pane__stage')];
      st[0]?.scrollIntoView({ block: 'start' });
      window.scrollBy(0, -16);
      const r = st.map(e => e.getBoundingClientRect());
      const x = Math.min(...r.map(a => a.left)), y = Math.min(...r.map(a => a.top));
      const w = Math.max(...r.map(a => a.right)) - x, h = Math.max(...r.map(a => a.bottom)) - y;
      return { x: Math.max(0, x), y: Math.max(0, y) + window.scrollY, w, h, vy: Math.max(0, y) };
    })()`);
    // resolve targets
    const targets = [];
    for (const tone of ["bad", "good"]) {
      const sel = acts[tone];
      if (!sel || sel === true) continue;
      const pt = await evaluate(s, `(() => {
        const el = document.querySelector('.pane--${tone} .pane__stage')?.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      })()`);
      if (!pt) console.log(`✗ ${tone}: no element matches ${sel}`);
      else targets.push(pt);
    }
    const mouse = (type, p) => s("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: type === "mouseMoved" ? 0 : 1 });
    const shots = [];
    const t0 = Date.now();
    const grab = async (label) => {
      const { data } = await s("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true, clip: { x: rect.x, y: rect.y, width: rect.w, height: rect.h, scale: 1 } });
      shots.push({ label, t: Date.now() - t0, data });
    };
    await grab("before");
    for (const p of targets) {
      await mouse("mouseMoved", p);
      if (!hover) {
        await mouse("mousePressed", p);
        await mouse("mouseReleased", p);
      }
    }
    const start = Date.now();
    for (let i = 0; i < frames; i++) {
      const due = start + i * every;
      const wait = due - Date.now();
      if (wait > 0) await sleep(wait);
      await grab(`f${i}`);
    }
    shots.forEach((f, i) => writeFileSync(join(framesDir, `${String(i).padStart(2, "0")}.png`), Buffer.from(f.data, "base64")));
    // compose strip
    const cols = 2;
    const W = Math.min(rect.w, 1100);
    const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#16181d;color:#e9e7e2;font:600 14px system-ui;width:${cols * W + 24 * 3}px}
      h1{font:600 18px system-ui;margin:0 0 4px}p{margin:0 0 16px;color:#9a9da6;font-weight:400}
      .g{display:grid;grid-template-columns:repeat(${cols},${W}px);gap:24px}figure{margin:0}img{width:100%;display:block;border-radius:8px}
      figcaption{padding:6px 2px 0;font:500 13px ui-monospace,monospace;color:#c8cad0}</style>
      <h1>${id}</h1><p>${hover ? "hover" : "click"} ${JSON.stringify(acts)} · slow-mo ${slowmo}× · ${theme}. Left = Don't, right = Do. t = wall-clock ms after the ${hover ? "hover" : "click"}${slowmo !== 1 ? ` (÷${slowmo} for real time)` : ""}.</p>
      <div class="g">${shots.map((f, i) => `<figure><img src="file://${join(framesDir, String(i).padStart(2, "0") + ".png")}"><figcaption>${f.label === "before" ? "before" : `t=${f.t - (shots[1]?.t ?? 0) + every * 0}ms`}</figcaption></figure>`).join("")}</div>`;
    const tmp = join(dir, "_strip.html");
    writeFileSync(tmp, page);
    const sheetW = cols * W + 24 * 3;
    await s("Emulation.setDeviceMetricsOverride", { width: sheetW, height: 1000, deviceScaleFactor: 1, mobile: false });
    await s("Page.navigate", { url: `file://${tmp}` });
    await sleep(500);
    await evaluate(s, "Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))");
    const h = Math.ceil(await evaluate(s, "document.documentElement.scrollHeight"));
    const { data } = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: sheetW, height: Math.min(h, 15000), scale: 1 } });
    writeFileSync(join(dir, `${id}.png`), Buffer.from(data, "base64"));
    rmSync(tmp, { force: true });
    console.log(`✓ filmstrip ${id}: ${shots.length} frames (${shots.map((f) => f.t).join(", ")} ms) → ${join(dir, id + ".png")}`);
  } finally {
    cdp.close();
    chrome.proc.kill();
    try {
      rmSync(chrome.profile, { recursive: true, force: true });
    } catch {}
  }
}

mkdirSync(outDir, { recursive: true });
const chrome = await launchChrome();
const cdp = await connect(chrome.ws);
const tabs = await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, () => newTab(cdp)));

const results = [];
let next = 0;
let done = 0;
const started = Date.now();
await Promise.all(
  tabs.map(async (tab) => {
    while (next < jobs.length) {
      const job = jobs[next++];
      let r;
      try {
        r = await Promise.race([
          shoot(tab, job),
          sleep(45000).then(() => ({ status: "error: shot timed out after 45s" })),
        ]);
      } catch (e) {
        r = { status: `error: ${e.message}` };
      }
      results.push({ ...job, variant: job.variant.name, file: relative(outDir, job.file), ...r });
      done++;
      const mark = r.status === "ok" ? "✓" : "✗";
      process.stdout.write(`${mark} [${done}/${jobs.length}] ${job.variant.name.padEnd(7)} ${job.id}${r.status === "ok" ? "" : "  → " + r.status}\n`);
    }
  }),
);

cdp.close();
chrome.proc.kill();
try {
  rmSync(chrome.profile, { recursive: true, force: true });
} catch {}

results.sort((a, b) => (a.variant + a.category + a.id).localeCompare(b.variant + b.category + b.id));
writeFileSync(join(outDir, "manifest.json"), JSON.stringify({ base, theme, at: new Date().toISOString(), results }, null, 2));

// contact sheet for quick human review
const groups = {};
for (const r of results) (groups[`${r.variant} · ${r.category}`] ??= []).push(r);
const html = `<!doctype html><meta charset="utf-8"><title>Diptych screenshots</title>
<style>body{font:14px system-ui;margin:24px;background:#f4f3ef;color:#16181d}h2{margin:32px 0 12px;font:600 16px system-ui}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:16px}.g.m{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
a{display:block;background:#fff;border-radius:10px;padding:8px;text-decoration:none;color:inherit;box-shadow:0 1px 2px #0001}
img{width:100%;height:auto;display:block;border-radius:6px;background:#eee}span{display:block;padding:6px 2px 0;font-size:12px}.bad{color:#c0392b}</style>
<h1>Diptych screenshots</h1><p>${results.length} shots · theme ${theme} · ${new Date().toLocaleString()}</p>
${Object.entries(groups)
  .map(
    ([g, rs]) =>
      `<h2>${g} (${rs.length})</h2><div class="g ${g.startsWith("mobile") ? "m" : ""}">${rs
        .map((r) => `<a href="${r.file}" target="_blank"><img loading="lazy" src="${r.file}"><span class="${r.status === "ok" ? "" : "bad"}">${r.id} ${r.status === "ok" ? "" : "· " + r.status}</span></a>`)
        .join("")}</div>`,
  )
  .join("")}`;
writeFileSync(join(outDir, "index.html"), html);

// Contact-sheet PNGs: one image per group so a whole topic can be reviewed at a glance.
if (!argv.includes("--no-sheets")) {
  const sheetDir = join(outDir, "sheets");
  mkdirSync(sheetDir, { recursive: true });
  const chrome2 = await launchChrome();
  const cdp2 = await connect(chrome2.ws);
  const tab = await newTab(cdp2);
  for (const [g, rs] of Object.entries(groups)) {
    const mobile = g.startsWith("mobile");
    const cols = mobile ? 6 : 3;
    const page = `<!doctype html><meta charset="utf-8"><style>
      body{margin:0;padding:28px;background:#efeee9;font:600 15px system-ui;color:#16181d;width:${mobile ? 1800 : 2400}px}
      h1{font:700 26px system-ui;margin:0 0 20px}.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;align-items:start}
      figure{margin:0;background:#fff;border-radius:10px;padding:8px;box-shadow:0 1px 3px #0002}
      img{width:100%;display:block;border-radius:6px;${mobile ? "max-height:1400px;object-fit:cover;object-position:top" : ""}}
      figcaption{padding:8px 4px 2px;font-size:14px}.bad{color:#c0392b}</style>
      <h1>${g} — ${rs.length}</h1><div class="g">${rs
        .map((r) => `<figure><img src="file://${join(outDir, r.file)}"><figcaption class="${r.status === "ok" ? "" : "bad"}">${r.id}${r.status === "ok" ? "" : " · " + r.status}</figcaption></figure>`)
        .join("")}</div>`;
    const tmp = join(sheetDir, "_sheet.html");
    writeFileSync(tmp, page);
    await tab.s("Emulation.setDeviceMetricsOverride", { width: mobile ? 1856 : 2456, height: 1200, deviceScaleFactor: 1, mobile: false });
    await tab.s("Page.navigate", { url: `file://${tmp}` });
    await sleep(400);
    await evaluate(tab.s, "Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))");
    const h = Math.ceil(await evaluate(tab.s, "document.documentElement.scrollHeight"));
    const { data } = await tab.s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: mobile ? 1856 : 2456, height: Math.min(h, 16000), scale: 1 } });
    writeFileSync(join(sheetDir, `${g.replace(/\W+/g, "-")}.png`), Buffer.from(data, "base64"));
    rmSync(tmp, { force: true });
  }
  cdp2.close();
  chrome2.proc.kill();
  try {
    rmSync(chrome2.profile, { recursive: true, force: true });
  } catch {}
  console.log(`Contact sheets: ${sheetDir}`);
}

const failed = results.filter((r) => r.status !== "ok");
console.log(`\n${results.length - failed.length}/${results.length} ok in ${((Date.now() - started) / 1000).toFixed(1)}s → ${outDir}`);
console.log(`Contact sheet: ${join(outDir, "index.html")}`);
if (failed.length) {
  console.log("Problems:");
  for (const f of failed) console.log(`  ${f.variant} ${f.id}: ${f.status}`);
  process.exitCode = 1;
}
