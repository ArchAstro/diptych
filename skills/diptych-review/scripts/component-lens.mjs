#!/usr/bin/env node
/**
 * Diptych component lens (Playwright).
 *
 * A full-page screenshot is downscaled before anyone reads it: a 1440px page
 * shown at 380px wide hides a dropdown sitting 3px low, a label that wrapped,
 * or one control per row on a phone. The lens works one component at a time:
 *
 *   1. finds control groups (or takes your selector),
 *   2. measures each group against itself: row alignment, peer consistency,
 *      mixed button variants in one row, gap rhythm, wrapped or clipped
 *      labels, controls stacked one per row,
 *   3. writes a tight crop of each group at 2x (and per-control hover/focus
 *      crops on request) for you to open and read.
 *
 * Library:
 *   import { runLens } from ".../diptych-review/scripts/component-lens.mjs";
 *   const groups = await runLens(page, { selector: ".composer__footer" });   // or { discover: true }
 *   // groups = [{ label, rect, controls, rows, repeats, findings: [{ check, detail }] }]
 *
 * CLI (needs `playwright` resolvable from the current directory):
 *   node component-lens.mjs --url http://localhost:5173/threads?fixture=dense \
 *     [--selector ".composer__footer, .toolbar"]      # omit to discover control groups
 *     [--viewports 390x852,1440x900] [--themes light,dark] \
 *     [--states default,hover,focus] [--max 24] [--scale 2] \
 *     [--out lens/] [--strict]
 * Works on a Storybook story too: --url ".../iframe.html?id=<story-id>&viewMode=story".
 * Exits 1 with --strict when any group has a finding; otherwise 0.
 *
 * Findings are measurements, not verdicts: each one names the elements and the
 * pixels. Open the crop before you report it, and open the clean ones too.
 */

import { contextOptions } from "./probes.mjs";

/** Runs inside the page. Self-contained: no closures over module scope. */
function lensInPage(options) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const INTERACTIVE =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="link"], [role="menuitem"], [role="combobox"], [role="switch"], [role="checkbox"], [role="radio"]';
  const TOL = options.tolerance ?? 1.5;

  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    return !(s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0);
  };
  const label = (el) => {
    const text = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || el.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 32);
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : "";
    return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ""}`;
  };
  const px = (n) => Math.round(n * 10) / 10;
  const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  /** Outermost controls only: a button inside a link is one control. */
  const controlsOf = (root) =>
    [...root.querySelectorAll(INTERACTIVE)].filter((el) => {
      if (!shown(el)) return false;
      const outer = el.parentElement.closest(INTERACTIVE);
      return !(outer && outer !== root && root.contains(outer));
    });
  const kind = (el) => {
    const role = el.getAttribute("role");
    if (role) return role;
    const tag = el.tagName.toLowerCase();
    if (tag === "input") return `input:${el.type}`;
    return tag;
  };
  /** Line boxes of the control's own text, via a Range over its text nodes. */
  const textLines = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const pe = n.parentElement;
      if (!pe || !shown(pe)) continue;
      const cs = getComputedStyle(pe);
      // Visually hidden label text is not a line of the control.
      if (cs.clipPath !== "none" || (cs.position === "absolute" && pe.getBoundingClientRect().width <= 2)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) rects.push(r);
    }
    const tops = [];
    for (const r of rects) if (!tops.some((t) => Math.abs(t - r.top) < r.height * 0.6)) tops.push(r.top);
    const first = rects[0];
    return { lines: tops.length, centerY: first ? first.top + first.height / 2 : null, left: rects.length ? Math.min(...rects.map((r) => r.left)) : null };
  };

  const inspect = (root) => {
    const controls = controlsOf(root);
    const findings = [];
    const add = (check, detail) => findings.push({ check, detail });
    const items = controls.map((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const text = textLines(el);
      return {
        el, r, cs, label: label(el), kind: kind(el), centerY: r.top + r.height / 2, textCenterY: text.centerY, lines: text.lines,
        textInset: text.left === null ? null : text.left - r.left,
      };
    });

    // Rows: controls whose vertical extents overlap by more than half the shorter one.
    const rows = [];
    for (const it of [...items].sort((a, b) => a.r.top - b.r.top)) {
      const row = rows.find((row) => {
        const ref = row[0].r;
        const overlap = Math.min(ref.bottom, it.r.bottom) - Math.max(ref.top, it.r.top);
        return overlap > Math.min(ref.height, it.r.height) * 0.5;
      });
      if (row) row.push(it);
      else rows.push([it]);
    }
    for (const row of rows) row.sort((a, b) => a.r.left - b.r.left);

    for (const row of rows) {
      if (row.length < 2) continue;
      // 1. Centers on one line.
      // Only among controls of similar height: a two-line card link beside its 28px menu button is not a row of peers.
      const hMid = median(row.map((it) => it.r.height));
      const level = row.filter((it) => it.lines <= 1 && it.r.height <= hMid * 1.6 && it.r.height >= hMid / 1.6);
      if (level.length >= 2) {
        const mid = median(level.map((it) => it.centerY));
        const off = level.filter((it) => Math.abs(it.centerY - mid) > TOL);
        if (off.length) add("misaligned_centers", { rowOf: level.length, off: off.map((it) => ({ el: it.label, offsetPx: px(it.centerY - mid) })) });
      }
      // 2. Text on one line (controls can be centered while their labels are not).
      const withText = level.filter((it) => it.textCenterY !== null && it.lines === 1);
      if (withText.length >= 2) {
        const tmid = median(withText.map((it) => it.textCenterY));
        const toff = withText.filter((it) => Math.abs(it.textCenterY - tmid) > TOL);
        if (toff.length) add("misaligned_text", { rowOf: row.length, off: toff.map((it) => ({ el: it.label, offsetPx: px(it.textCenterY - tmid) })) });
      }
      // 3. Same kind, same height.
      const byKind = new Map();
      for (const it of row) byKind.set(it.kind, [...(byKind.get(it.kind) ?? []), it]);
      for (const [k, peers] of byKind) {
        if (peers.length < 2) continue;
        const h = median(peers.map((it) => it.r.height));
        const odd = peers.filter((it) => Math.abs(it.r.height - h) > 1);
        if (odd.length) add("uneven_heights", { kind: k, expectedPx: px(h), odd: odd.map((it) => ({ el: it.label, heightPx: px(it.r.height) })) });
      }
      // 4. Gap rhythm.
      if (row.length >= 3) {
        const gaps = row.slice(1).map((it, i) => px(it.r.left - row[i].r.right));
        const pos = gaps.filter((g) => g >= 0);
        // A lone wide gap is usually a deliberate split (leading group / trailing actions); two different small gaps are not.
        const near = pos.filter((g) => g <= median(pos) * 3 + 4);
        if (near.length >= 2 && Math.max(...near) - Math.min(...near) > 2) add("uneven_gaps", { gapsPx: gaps, between: row.map((it) => it.label) });
        if (gaps.some((g) => g < -1)) add("overlapping_neighbors", { gapsPx: gaps, between: row.map((it) => it.label) });
      }
    }

    // 5. Peers of one kind in one row share type and shape. Weight and padding are left out:
    //    an active tab is bolder and an icon button is tighter on purpose.
    const props = ["fontSize", "lineHeight", "fontFamily", "borderTopLeftRadius"];
    for (const row of rows) {
      const peersByKind = new Map();
      for (const it of row) {
        const k = `${it.kind}${it.textCenterY === null ? ":icon" : ""}`;
        peersByKind.set(k, [...(peersByKind.get(k) ?? []), it]);
      }
      for (const [k, peers] of peersByKind) {
        if (peers.length < 2) continue;
        for (const prop of props) {
          const counts = new Map();
          for (const it of peers) counts.set(it.cs[prop], (counts.get(it.cs[prop]) ?? 0) + 1);
          if (counts.size < 2) continue;
          const [common] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
          add(`inconsistent_${prop}`, { kind: k, common, odd: peers.filter((it) => it.cs[prop] !== common).map((it) => ({ el: it.label, value: it.cs[prop] })) });
        }
      }
    }

    // 5b. One variant per row of button peers. A ghost button (no fill, no border) among framed chips
    //     starts its label at a different inset, so the row's text does not line up. Flags only a row
    //     of two or more framed peers that share one style (chips) plus a ghost whose label inset differs
    //     by more than 2px. A filled Save beside a ghost Cancel, or a ghost / outlined / filled footer,
    //     is deliberate hierarchy. Toggles that fill only when on (aria-pressed, aria-selected,
    //     aria-current, aria-checked) are not variants.
    const clear = (c) => !c || c === "transparent" || /^rgba\([^)]*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
    const framed = (it) =>
      !clear(it.cs.backgroundColor) || it.cs.boxShadow !== "none" ||
      (parseFloat(it.cs.borderTopWidth) > 0 && it.cs.borderTopStyle !== "none" && !clear(it.cs.borderTopColor));
    for (const row of rows) {
      const peers = row.filter((it) => /^(button|summary|input:button|input:submit|input:reset)$/.test(it.kind) && it.textCenterY !== null && !it.el.matches("[aria-pressed], [aria-selected], [aria-current], [aria-checked]"));
      const solid = peers.filter(framed);
      const style = (it) => `${it.cs.backgroundColor}|${it.cs.borderTopColor}|${it.cs.borderTopWidth}`;
      const chips = solid.length >= 2 && new Set(solid.map(style)).size === 1;
      const chipInset = chips ? median(solid.filter((it) => it.textInset !== null).map((it) => it.textInset)) : null;
      const ghost = peers.filter((it) => !framed(it) && it.textInset !== null && chipInset !== undefined && chipInset !== null && Math.abs(it.textInset - chipInset) > 2);
      if (chips && ghost.length >= 1) {
        const inset = (it) => ({ el: it.label, textInsetPx: it.textInset === null ? null : px(it.textInset) });
        add("mixed_variants", { framed: solid.map(inset), ghost: ghost.map(inset) });
      }
    }

    // 6. Labels that wrapped or were clipped.
    const wrapped = items.filter((it) => it.lines > 1 && !/^(textarea|a|link)$/.test(it.kind));
    if (wrapped.length) add("wrapped_label", { controls: wrapped.map((it) => ({ el: it.label, lines: it.lines })) });
    const clipped = [];
    for (const it of items) {
      for (const n of [it.el, ...it.el.querySelectorAll("*")]) {
        if (n.children.length > 0 || !shown(n) || /^(input|textarea|select)$/i.test(n.tagName)) continue;
        if (n.clientWidth <= 2) continue; // visually hidden text
        if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== "visible") {
          clipped.push({ el: it.label, visiblePx: n.clientWidth, neededPx: n.scrollWidth });
          break;
        }
      }
    }
    if (clipped.length) add("clipped_label", { controls: clipped });

    // 7. One control per row when they would fit side by side.
    const rootRect = root.getBoundingClientRect();
    const solo = rows.filter((row) => row.length === 1 && row[0].r.width < rootRect.width * 0.6 && !/^(textarea|input:text|input:search)$/.test(row[0].kind)).map((row) => row[0]);
    if (solo.length >= 3) {
      const total = solo.reduce((sum, it) => sum + it.r.width, 0);
      add("stacked_controls", {
        rows: solo.length, containerPx: px(rootRect.width), summedWidthsPx: px(total),
        controls: solo.map((it) => ({ el: it.label, widthPx: px(it.r.width) })),
      });
    }

    // 8. A row whose right edge runs past the container (or the viewport).
    const spill = items.filter((it) => it.r.right > Math.min(rootRect.right, vw) + 1 || it.r.left < Math.max(rootRect.left, 0) - 1);
    if (spill.length) add("spills_container", { controls: spill.map((it) => ({ el: it.label, leftPx: px(it.r.left), rightPx: px(it.r.right) })), containerRightPx: px(rootRect.right) });

    return {
      label: label(root),
      rect: { x: px(rootRect.left + window.scrollX), y: px(rootRect.top + window.scrollY), width: px(rootRect.width), height: px(rootRect.height) },
      controls: items.map((it) => it.label),
      rows: rows.map((row) => row.length),
      findings,
    };
  };

  let roots;
  if (options.selector) {
    roots = [...document.querySelectorAll(options.selector)].filter(shown);
  } else {
    // Discover: the lowest ancestor of each control that holds at least two controls and is not the page itself.
    const all = [...document.querySelectorAll(INTERACTIVE)].filter(shown);
    const found = new Set();
    for (const c of all) {
      for (let n = c.parentElement; n && n !== document.body; n = n.parentElement) {
        const r = n.getBoundingClientRect();
        if (r.width * r.height > vw * vh * 0.6) break;
        if (n.querySelectorAll(INTERACTIVE).length >= 2 && [...n.querySelectorAll(INTERACTIVE)].filter(shown).length >= 2) { found.add(n); break; }
      }
    }
    // Drop a group that only wraps one other group with the same controls.
    roots = [...found].filter((g) => ![...found].some((o) => o !== g && g.contains(o) && o.querySelectorAll(INTERACTIVE).length === g.querySelectorAll(INTERACTIVE).length));
    roots.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  }
  // Repeated instances (forty list rows) are one component: keep the first of each shape + finding set, count the rest.
  const kept = [];
  const byShape = new Map();
  for (const root of roots.slice(0, 400)) {
    const result = inspect(root);
    const shape = `${root.tagName}.${typeof root.className === "string" ? root.className : ""}|${result.rows.join(",")}|${result.findings.map((f) => f.check).join(",")}`;
    const first = byShape.get(shape);
    if (first && !options.selector) { first.repeats += 1; continue; }
    result.repeats = 1;
    byShape.set(shape, result);
    kept.push([root, result]);
  }
  for (const el of document.querySelectorAll("[data-diptych-lens]")) el.removeAttribute("data-diptych-lens");
  return kept.slice(0, options.max ?? 24).map(([root, result], i) => {
    root.setAttribute("data-diptych-lens", String(i));
    return result;
  });
}

/**
 * Measure control groups on an already-navigated page.
 * @param {import("playwright").Page} page
 * @param {{selector?: string, discover?: boolean, max?: number, tolerance?: number}} options
 */
export async function runLens(page, options = {}) {
  return page.evaluate(lensInPage, options);
}

const slug = (s) => s.toLowerCase().replace(/"[^"]*"/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "group";

/** Crop one tagged group (padded), after scrolling it into view. Returns the file path or null. */
async function crop(page, index, file, pad = 12) {
  const handle = await page.$(`[data-diptych-lens="${index}"]`);
  if (!handle) return null;
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  const vp = page.viewportSize();
  if (!box || !vp) return null;
  const x = Math.max(0, box.x - pad);
  const y = Math.max(0, box.y - pad);
  const width = Math.min(vp.width - x, box.width + pad * 2);
  const height = Math.min(vp.height - y, box.height + pad * 2);
  if (width < 2 || height < 2) return null;
  await page.screenshot({ path: file, clip: { x, y, width, height } });
  return file;
}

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

/**
 * Lens one page at one viewport/theme: measure, crop, optionally crop each control in hover/focus.
 * Exported so `capture.mjs` can reuse it.
 */
export async function lensPage(page, { selector, max, states = ["default"], dir, maxControls = 6 }) {
  const { mkdirSync } = await import("node:fs");
  const { join } = await import("node:path");
  const groups = await runLens(page, { selector, max });
  if (!dir) return groups;
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < groups.length; i++) {
    const base = `${String(i + 1).padStart(2, "0")}-${slug(groups[i].label)}`;
    groups[i].crop = await crop(page, i, join(dir, `${base}.png`));
    groups[i].stateCrops = [];
    const extra = states.filter((s) => s === "hover" || s === "focus");
    if (!extra.length) continue;
    const controls = await page.$$(`[data-diptych-lens="${i}"] :is(a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="combobox"])`);
    for (let c = 0; c < Math.min(controls.length, maxControls); c++) {
      for (const state of extra) {
        try {
          if (state === "hover") await controls[c].hover({ timeout: 1500 });
          else {
            // Keyboard modality first, so :focus-visible applies to a scripted focus.
            await page.keyboard.press("Shift");
            await controls[c].focus();
          }
          const file = await crop(page, i, join(dir, `${base}-${state}-${c + 1}.png`));
          const ring = state === "focus"
            ? await controls[c].evaluate((el) => {
                const s = getComputedStyle(el);
                return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
              })
            : undefined;
          if (state === "focus" && ring === false) groups[i].findings.push({ check: "no_focus_indicator", detail: { control: groups[i].controls[c] ?? `control ${c + 1}`, note: "no outline or box-shadow while focused; confirm in the crop" } });
          if (file) groups[i].stateCrops.push(file);
        } catch { /* a control that cannot be hovered or focused is not this script's finding */ }
      }
    }
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  }
  return groups;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.url) {
    console.error('usage: component-lens.mjs --url <url> [--selector "<css>"] [--viewports WxH,...] [--themes light,dark] [--states default,hover,focus] [--max 24] [--scale 2] [--out lens/] [--strict]');
    process.exit(2);
  }
  const { createRequire } = await import("node:module");
  const { pathToFileURL } = await import("node:url");
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const { join } = await import("node:path");
  let chromium;
  try {
    const require = createRequire(pathToFileURL(`${process.cwd()}/`).href);
    ({ chromium } = require("playwright"));
  } catch {
    console.error("playwright is not resolvable from the current directory; run from a project that has it installed.");
    process.exit(2);
  }
  const viewports = String(args.viewports || "390x852,1440x900").split(",");
  const themes = String(args.themes || "light").split(",");
  const states = String(args.states || "default").split(",");
  const out = typeof args.out === "string" ? args.out : "lens";
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const theme of themes) {
      for (const vp of viewports) {
        const context = await browser.newContext(contextOptions(vp, theme, Number(args.scale || 2)));
        const page = await context.newPage();
        await page.goto(args.url, { waitUntil: "networkidle" });
        const groups = await lensPage(page, {
          selector: typeof args.selector === "string" ? args.selector : undefined,
          max: args.max ? Number(args.max) : undefined, states, dir: join(out, `${vp}-${theme}`),
        });
        results.push({ viewport: vp, theme, groups });
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  const flagged = results.flatMap((r) => r.groups.filter((g) => g.findings.length).map((g) => ({ ...g, viewport: r.viewport, theme: r.theme })));
  const total = results.reduce((n, r) => n + r.groups.length, 0);
  writeFileSync(join(out, "lens.json"), JSON.stringify({ url: args.url, generatedAt: new Date().toISOString(), groups: total, flagged: flagged.length, results }, null, 2));
  for (const r of results) {
    for (const g of r.groups) {
      const checks = [...new Set(g.findings.map((f) => f.check))];
      console.log(`${checks.length ? "FLAG " : "clean"} ${r.viewport.padEnd(9)} ${r.theme.padEnd(5)} ${(g.label.slice(0, 40) + (g.repeats > 1 ? ` x${g.repeats}` : "")).padEnd(46)} ${checks.join(", ")}${g.crop ? `  -> ${g.crop}` : ""}`);
    }
  }
  if (total === 0) { console.error("No control groups matched: check the selector, or that the page is populated."); process.exit(1); }
  console.log(`\n${flagged.length} of ${total} groups flagged. Details: ${join(out, "lens.json")}. Open the crops: a clean measurement is not a look.`);
  process.exit(args.strict && flagged.length ? 1 : 0);
}

if (import.meta.url === (await import("node:url")).pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
