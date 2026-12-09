#!/usr/bin/env node
/**
 * Diptych usability probes (Playwright).
 *
 * Mechanical checks that an "overflow = 0" pass does not catch: controls drawn
 * on top of each other, a row wider than its own scroll panel, clipped nav
 * labels, chrome eating the viewport, a primary action that is off-screen or
 * covered, focus hidden behind bars.
 *
 * Library:
 *   import { runProbes } from ".../diptych-review/scripts/probes.mjs";
 *   const result = await runProbes(page, { primary: "#composer textarea", baseline: { density: 6 }, density: ".message" });
 *   // result = { pass, probes: [{ name, pass, detail }] }
 *
 * CLI (needs `playwright` resolvable from the current directory):
 *   node probes.mjs --url http://localhost:5173/threads/1?fixture=dense \
 *     --primary "#composer textarea" [--density ".message" --baseline-density 6] [--scroll-x ".chip-rail"] \
 *     [--viewports 320x800,390x852,669x951,951x669,768x1024,1024x768,1280x800,1440x900] \
 *     [--themes light,dark] [--out report.json] [--baseline base-report.json]
 * Exits 1 when any probe fails. With --baseline (a report from the same routes
 * on the merge-base), exits 1 only for failures the baseline does not have, and
 * prints the rest as KNOWN, so a regression is not buried under old debt.
 *
 * Deliberate exemptions (each has a mutation case in selftest.mjs):
 *   - no_overlap ignores content that is merely scrolled under fixed/sticky
 *     chrome, as long as scrolling brings the control clear of it.
 *   - no_overlap ignores a small control lying wholly inside a larger sibling
 *     when the small one takes its own taps (row link + trailing menu button).
 *   - touch_targets measures the hit area, not the box: a 24px icon whose
 *     pseudo-element extends the target to 44px passes.
 *   - no_inner_overflow skips sideways scrolling that was meant: <pre>/<code>,
 *     a box whose direct child is a <table> or <pre>, [role=region][tabindex],
 *     overflow-x auto with overflow-y hidden, x scroll-snap, [data-scroll-x],
 *     the `scrollX` selector, ellipsis text, and a hidden box whose overflow is
 *     wholly outside it (an off-canvas drawer) or is only cropped media.
 *
 * Every probe returns FAIL when it cannot measure (missing selector, no rows).
 * A probe that cannot fail is not evidence: run the mutation check in
 * `selftest.mjs` after changing this file.
 */

export const DEFAULT_VIEWPORTS = [
  "320x800", "390x852", "669x951", "951x669", "768x1024", "1024x768", "1280x800", "1440x900",
];

/**
 * Browser context for a viewport. Phone widths get touch emulation, so `(pointer: coarse)`
 * and `(hover: none)` rules apply: without it a 390px run measures the desktop pointer's CSS.
 */
export function contextOptions(viewport, theme = "light", scale = 1) {
  const [width, height] = viewport.split("x").map(Number);
  return { viewport: { width, height }, colorScheme: theme, deviceScaleFactor: scale, hasTouch: width <= 480 };
}

/** Runs inside the page. Keep it self-contained: no closures over module scope. */
function probeInPage(config) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw <= 480;
  const INTERACTIVE =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="link"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';

  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    // Inside a closed <details> or any content-visibility: hidden subtree: it has a box but is not rendered.
    if (typeof el.checkVisibility === "function" && !el.checkVisibility({ contentVisibilityAuto: false })) return false;
    return r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
  };
  const label = (el) => {
    const text = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className ? `.${el.className.trim().split(/\s+/)[0]}` : "";
    return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ""}`;
  };
  const intersect = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 2 && h > 2 ? w * h : 0;
  };
  // An open modal dialog makes the page behind it inert: judge the dialog, not what it covers.
  // Its backdrop is not chrome, and controls under it are not "occluded".
  const modal = [...document.querySelectorAll('dialog:modal, [aria-modal="true"]')].filter(visible).pop() ?? null;
  const inScope = (el) => !modal || modal.contains(el);
  const probes = [];
  const add = (name, pass, detail) => probes.push({ name, pass: Boolean(pass), detail });
  /** Inside fixed or sticky chrome (a bar, a floating launcher). */
  const inChrome = (el) => {
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const pos = getComputedStyle(n).position;
      if (pos === "fixed" || pos === "sticky") return true;
    }
    return false;
  };
  const hitsSelf = (el, x, y) => {
    const top = document.elementFromPoint(x, y);
    return Boolean(top && (top === el || el.contains(top) || top.contains(el)));
  };
  /** Content under a bar is only a defect if scrolling cannot bring it clear. Scroll is restored. */
  const reachableAfterScroll = (el) => {
    const saved = [];
    for (let n = el.parentElement; n; n = n.parentElement) saved.push([n, n.scrollTop, n.scrollLeft]);
    const wx = window.scrollX;
    const wy = window.scrollY;
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const ok = hitsSelf(el, r.left + r.width / 2, r.top + r.height / 2);
    for (const [n, t, l] of saved) { n.scrollTop = t; n.scrollLeft = l; }
    window.scrollTo({ left: wx, top: wy, behavior: "instant" });
    return ok;
  };

  // 1. Horizontal overflow.
  const de = document.documentElement;
  add("no_horizontal_overflow", de.scrollWidth <= de.clientWidth, { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth });

  // 1b. Overflow inside scroll containers. A row wider than its 340px side panel puts a sideways
  // scrollbar (or a clipped edge) inside the panel while the document stays exactly viewport-wide,
  // so check 1 passes. Every element that clips or scrolls on x is measured.
  const rendered = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none") return false;
    return typeof el.checkVisibility !== "function" || el.checkVisibility({ contentVisibilityAuto: false });
  };
  /** Sideways scrolling the author meant: code, a table wrapper, a named keyboard-scrollable region, an x-only or snapping row. */
  const meantToScrollX = (el, s) =>
    /^(PRE|CODE|TEXTAREA|INPUT|SELECT)$/.test(el.tagName) ||
    el.matches('[data-scroll-x], [role="region"][tabindex]') ||
    Boolean(el.querySelector(":scope > table, :scope > pre")) ||
    (/auto|scroll/.test(s.overflowX) && /hidden|clip/.test(s.overflowY)) ||
    /\b(x|inline|both)\b/.test(s.scrollSnapType) ||
    Boolean(config.scrollX && el.matches(config.scrollX));
  const scrollers = [];
  for (const el of document.querySelectorAll("body *")) {
    if (scrollers.length >= 20) break;
    if (el.scrollWidth <= el.clientWidth + 1 || el.clientWidth <= 2) continue;
    const s = getComputedStyle(el);
    if (s.overflowX === "visible") continue;
    // Deliberate text truncation clips by design.
    if (s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")) continue;
    if (!rendered(el) || !inScope(el) || meantToScrollX(el, s)) continue;
    // What crosses the box's inline edges. A hidden box is only at fault when something is cut in
    // half: an off-canvas drawer parked wholly outside it is not visible content.
    // A cropped image, video or canvas inside a rounded card is deliberate.
    const c = el.getBoundingClientRect();
    const cut = [];
    for (const d of el.querySelectorAll("*")) {
      const r = d.getBoundingClientRect();
      if (r.width >= 1 && r.height >= 1 && ((r.left < c.right - 1 && r.right > c.right + 1) || (r.right > c.left + 1 && r.left < c.left - 1))) cut.push({ d, w: r.width });
    }
    const content = cut.filter(({ d }) => !d.closest("img, video, canvas, svg, picture"));
    if (/hidden|clip/.test(s.overflowX) && content.length === 0) continue;
    const widest = content.reduce((a, b) => (b.w > (a?.w ?? -1) ? b : a), null);
    scrollers.push({ el: label(el), overflowX: s.overflowX, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, widest: widest ? label(widest.d) : null });
  }
  add("no_inner_overflow", scrollers.length === 0, { scrollers });

  // Scrolled out of an inner scroll box (a table body, a list): whatever is drawn at that point is
  // not covering the control, the control simply is not there until its own box scrolls.
  const clippedByScroller = (el, x, y) => {
    for (let n = el.parentElement; n && n !== document.documentElement && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const c = n.getBoundingClientRect();
      if (x < c.left || x >= c.right || y < c.top || y >= c.bottom) return true;
    }
    return false;
  };
  // 2. No overlap between interactive controls.
  const controls = [...document.querySelectorAll(INTERACTIVE)].filter(visible).filter(inScope);
  const centerClipped = (el) => { const r = el.getBoundingClientRect(); return clippedByScroller(el, r.left + r.width / 2, r.top + r.height / 2); };
  const overlaps = [];
  let layered = 0;
  for (let i = 0; i < controls.length && overlaps.length < 50; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const a = controls[i];
      const b = controls[j];
      if (a.contains(b) || b.contains(a)) continue;
      // Scrolled out of its own scroll box: its rectangle is not on screen where the other control is.
      if (centerClipped(a) || centerClipped(b)) continue;
      // One in chrome, one in scrolling content: judged below by whether it can scroll clear.
      if (inChrome(a) !== inChrome(b)) continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const area = intersect(ra, rb);
      if (!area) continue;
      const smaller = Math.min(ra.width * ra.height, rb.width * rb.height);
      const share = area / smaller;
      if (share < 0.15) continue;
      // A small control sitting wholly inside a larger sibling and taking its own taps
      // (a row link with a trailing menu button) is a layered target, not a collision.
      const [small, sr] = ra.width * ra.height <= rb.width * rb.height ? [a, ra] : [b, rb];
      if (share >= 0.98) {
        const top = document.elementFromPoint(sr.left + sr.width / 2, sr.top + sr.height / 2);
        const big = small === a ? b : a;
        // Fails only when the larger sibling itself is drawn over the small one; anything else covering it is the occlusion check's call.
        if (!top || !(top === big || big.contains(top))) { layered++; continue; }
      }
      overlaps.push({ a: label(a), b: label(b), coveredShare: Number(share.toFixed(2)) });
    }
  }
  // 2b. A control whose center is covered by an unrelated element.
  const occluded = [];
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx < 0 || cy < 0 || cx >= vw || cy >= vh) continue;
    if (clippedByScroller(el, cx, cy)) continue;
    if (config.specimen && el.closest(config.specimen)) continue; // layering inside a framed example is its own business
    const top = document.elementFromPoint(cx, cy);
    if (!top || top === el || el.contains(top) || top.contains(el)) continue;
    // A label covering its own input, or an overlay that forwards clicks, is fine.
    if (top.closest("label") && top.closest("label").contains(el)) continue;
    if (getComputedStyle(top).pointerEvents === "none") continue;
    if (inChrome(top) && !inChrome(el) && reachableAfterScroll(el)) continue;
    occluded.push({ control: label(el), coveredBy: label(top) });
    if (occluded.length >= 50) break;
  }
  add("no_overlap", overlaps.length === 0 && occluded.length === 0, { overlaps, occluded, controlsChecked: controls.length, layeredTargets: layered });

  // 3. Nav collision: children of header/nav overlapping, or titles clipped to a stub.
  const bars = [...document.querySelectorAll('header, nav, [role="banner"], [role="navigation"], [role="toolbar"]')].filter(visible).filter(inScope);
  const collisions = [];
  const clipped = [];
  for (const bar of bars) {
    const kids = [...bar.children].filter(visible);
    for (let i = 0; i < kids.length; i++) {
      for (let j = i + 1; j < kids.length; j++) {
        if (intersect(kids[i].getBoundingClientRect(), kids[j].getBoundingClientRect())) {
          collisions.push({ bar: label(bar), a: label(kids[i]), b: label(kids[j]) });
        }
      }
    }
    for (const el of bar.querySelectorAll("h1, h2, h3, a, button, [class*='title']")) {
      if (!visible(el) || el.children.length > 0) continue;
      const text = (el.textContent || "").trim();
      if (text.length < 12 || el.scrollWidth <= el.clientWidth + 1) continue;
      const visibleChars = Math.floor(text.length * (el.clientWidth / el.scrollWidth));
      if (visibleChars < (config.minTitleChars ?? 12)) clipped.push({ el: label(el), visibleChars, fullLength: text.length });
    }
  }
  add("nav_collision", collisions.length === 0 && clipped.length === 0, { collisions: collisions.slice(0, 20), clipped: clipped.slice(0, 20) });

  // 4. Chrome budget: every fixed/sticky element, found by computed style.
  const rows = new Uint8Array(vh);
  const chrome = [];
  for (const el of document.querySelectorAll("body *")) {
    const pos = getComputedStyle(el).position;
    if (pos !== "fixed" && pos !== "sticky") continue;
    if (!visible(el) || !inScope(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < vw * 0.5) continue; // floating buttons are not bars
    if (pos === "sticky" && r.top > 1 && r.bottom < vh - 1 && !(config.countStickyMidPage ?? false)) continue;
    const from = Math.max(0, Math.floor(r.top));
    const to = Math.min(vh, Math.ceil(r.bottom));
    for (let y = from; y < to; y++) rows[y] = 1;
    chrome.push({ el: label(el), position: pos, height: Math.round(r.height) });
  }
  const chromePx = rows.reduce((a, b) => a + b, 0);
  const budget = config.chromeBudget ?? (phone ? 0.3 : 0.2);
  add("chrome_budget", chromePx / vh <= budget, { share: Number((chromePx / vh).toFixed(3)), budget, chrome });

  // 5. Primary action reachable: in the viewport without scrolling, and not covered.
  if (!config.primary) {
    add("primary_action_reachable", false, { error: "no `primary` selector declared for this route; a generic fallback is not allowed" });
  } else {
    const el = document.querySelector(config.primary);
    if (!el) {
      add("primary_action_reachable", false, { error: `selector matched nothing: ${config.primary}` });
    } else {
      const r = el.getBoundingClientRect();
      const inView = r.top >= 0 && r.left >= 0 && r.bottom <= vh && r.right <= vw && r.width > 0 && r.height > 0;
      const top = inView ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
      const unoccluded = Boolean(top && (top === el || el.contains(top) || top.contains(el)));
      add("primary_action_reachable", inView && unoccluded, {
        rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) },
        viewport: { vw, vh }, inView, unoccluded, coveredBy: top && !unoccluded ? label(top) : null,
      });
    }
  }

  // 6. Content density against the baseline. Never a constant.
  if (config.density) {
    const count = [...document.querySelectorAll(config.density)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top < vh && r.bottom > 0;
    }).length;
    const base = config.baseline && typeof config.baseline.density === "number" ? config.baseline.density : null;
    add("content_density", base !== null && count > 0 && count >= base, {
      visibleRows: count, baseline: base, error: base === null ? "no baseline density supplied" : undefined,
    });
  }

  // 7. Touch targets on phones.
  if (phone) {
    // Hit area, not box: a pseudo-element or padding wrapper that takes the tap counts.
    // Sample 21.5px either side of the center; a point off-screen counts (the screen edge is the target).
    const takesTap = (el, x, y) => {
      if (x < 0 || y < 0 || x >= vw || y >= vh) return true;
      const top = document.elementFromPoint(x, y);
      if (!top) return false;
      if (top === el || el.contains(top)) return true;
      const lab = top.closest("label");
      return Boolean(lab && (lab.contains(el) || (el.id && lab.htmlFor === el.id)));
    };
    const small = [];
    let extended = 0;
    // `specimen`: content that shows another product's UI on purpose (a framed demo of a bad pattern).
    // Its controls are not this page's controls; they are counted, not judged.
    let specimens = 0;
    for (const el of controls) {
      const r = el.getBoundingClientRect();
      if (config.specimen && el.closest(config.specimen)) { specimens++; continue; }
      if ((r.width >= 44 && r.height >= 44) || el.closest("p, li, td")) continue;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const wide = r.width >= 44 || (takesTap(el, cx - 21.5, cy) && takesTap(el, cx + 21.5, cy));
      const tall = r.height >= 44 || (takesTap(el, cx, cy - 21.5) && takesTap(el, cx, cy + 21.5));
      if (wide && tall) { extended++; continue; }
      small.push({ el: label(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
    add("touch_targets", small.length === 0, { undersized: small.slice(0, 50), count: small.length, passedByExtendedHitArea: extended, specimenControlsSkipped: specimens });
  }
  return probes;
}

/** Tab through the page; each focused element must be inside the viewport and not under fixed chrome. */
async function focusProbe(page, config) {
  const maxTabs = config.maxTabs ?? 25;
  const obscured = [];
  let primaryAt = null;
  for (let i = 1; i <= maxTabs; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate((primary) => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      const inView = r.top >= 0 && r.bottom <= vh && r.left >= 0 && r.right <= vw;
      const top = inView ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
      const covered = Boolean(top && top !== el && !el.contains(top) && !top.contains(el));
      // What is left of the element after every clipping ancestor: a focus stop squeezed to nothing is invisible.
      let left = r.left, right = r.right, topY = r.top, bottom = r.bottom;
      // Fixed elements escape every ancestor's clip; absolute ones are clipped only from their containing block up.
      let chain = getComputedStyle(el).position;
      for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
        if (chain === "fixed") break;
        const s = getComputedStyle(n);
        if (chain === "absolute" && s.position === "static") continue;
        chain = s.position;
        if (s.overflowX === "visible" && s.overflowY === "visible") continue;
        const c = n.getBoundingClientRect();
        if (s.overflowX !== "visible") { left = Math.max(left, c.left); right = Math.min(right, c.right); }
        if (s.overflowY !== "visible") { topY = Math.max(topY, c.top); bottom = Math.min(bottom, c.bottom); }
      }
      const invisible = right - left < 2 || bottom - topY < 2;
      const name = `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`;
      return { name, inView, covered, invisible, isPrimary: primary ? el.matches(primary) || Boolean(el.closest(primary)) : false };
    }, config.primary ?? null);
    if (!info) continue;
    if (!info.inView || info.covered || info.invisible) obscured.push({ tab: i, el: info.name, inView: info.inView, covered: info.covered, invisible: info.invisible });
    if (info.isPrimary && primaryAt === null) primaryAt = i;
  }
  const out = [{ name: "focus_unobscured", pass: obscured.length === 0, detail: { obscured: obscured.slice(0, 20), tabs: maxTabs } }];
  if (config.primary && config.primaryWithinTabs) {
    out.push({ name: "keyboard_path", pass: primaryAt !== null && primaryAt <= config.primaryWithinTabs, detail: { primaryAt, limit: config.primaryWithinTabs } });
  }
  return out;
}

/**
 * @param {import("playwright").Page} page  already navigated, at the viewport under test
 * @param {{primary?: string, density?: string, baseline?: {density?: number}, chromeBudget?: number,
 *          minTitleChars?: number, maxTabs?: number, primaryWithinTabs?: number, skipFocus?: boolean,
 *          scrollX?: string}} config  scrollX: selector for boxes meant to scroll sideways
 */
export async function runProbes(page, config = {}) {
  const probes = await page.evaluate(probeInPage, config);
  if (!config.skipFocus) probes.push(...(await focusProbe(page, config)));
  return { pass: probes.every((p) => p.pass), probes };
}

/** Stable identities of what failed in one probe: one key per offending element or pair, else the probe name. */
function failureKeys(probe) {
  const keys = [];
  for (const value of Object.values(probe.detail ?? {})) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      const text = typeof item === "object" && item !== null
        ? Object.entries(item).filter(([, v]) => typeof v === "string").map(([k, v]) => `${k}=${v}`).join("&")
        : String(item);
      keys.push(`${probe.name}|${text}`);
    }
  }
  return keys.length ? keys : [probe.name];
}

/**
 * Split a report's failures into new and known against a baseline report (same routes, merge-base).
 * @returns {{newFailures: {viewport: string, theme: string, key: string}[], known: number}}
 */
export function diffAgainstBaseline(report, baseline) {
  const seen = new Set();
  for (const r of baseline.results ?? []) {
    for (const p of r.probes) if (!p.pass) for (const k of failureKeys(p)) seen.add(`${r.route ?? ""}|${r.viewport}|${r.theme}|${k}`);
  }
  const newFailures = [];
  let known = 0;
  for (const r of report.results ?? []) {
    for (const p of r.probes) {
      if (p.pass) continue;
      for (const k of failureKeys(p)) {
        if (seen.has(`${r.route ?? ""}|${r.viewport}|${r.theme}|${k}`)) known++;
        else newFailures.push({ route: r.route, viewport: r.viewport, theme: r.theme, key: k });
      }
    }
  }
  return { newFailures, known };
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

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.url) {
    console.error("usage: probes.mjs --url <url> --primary <selector> [--density <selector> --baseline-density <n>] [--scroll-x <selector>] [--viewports WxH,...] [--themes light,dark] [--out report.json] [--baseline base-report.json]");
    process.exit(2);
  }
  const { createRequire } = await import("node:module");
  const { pathToFileURL } = await import("node:url");
  const { writeFileSync, readFileSync } = await import("node:fs");
  let chromium;
  try {
    const require = createRequire(pathToFileURL(`${process.cwd()}/`).href);
    ({ chromium } = require("playwright"));
  } catch {
    console.error("playwright is not resolvable from the current directory; run from a project that has it installed.");
    process.exit(2);
  }
  const viewports = String(args.viewports || DEFAULT_VIEWPORTS.join(",")).split(",");
  const themes = String(args.themes || "light,dark").split(",");
  const config = {
    primary: typeof args.primary === "string" ? args.primary : undefined,
    density: typeof args.density === "string" ? args.density : undefined,
    baseline: args["baseline-density"] ? { density: Number(args["baseline-density"]) } : undefined,
    scrollX: typeof args["scroll-x"] === "string" ? args["scroll-x"] : undefined,
  };
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const theme of themes) {
      for (const vp of viewports) {
        const context = await browser.newContext(contextOptions(vp, theme));
        const page = await context.newPage();
        const consoleErrors = [];
        page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
        page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 200)));
        await page.goto(args.url, { waitUntil: "networkidle" });
        const result = await runProbes(page, config);
        result.probes.push({ name: "no_console_errors", pass: consoleErrors.length === 0, detail: { consoleErrors: consoleErrors.slice(0, 20) } });
        result.pass = result.probes.every((p) => p.pass);
        results.push({ viewport: vp, theme, ...result });
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  const failed = results.filter((r) => !r.pass);
  const report = { url: args.url, generatedAt: new Date().toISOString(), total: results.length, failed: failed.length, results };
  let diff = null;
  if (typeof args.baseline === "string") {
    diff = diffAgainstBaseline(report, JSON.parse(readFileSync(args.baseline, "utf8")));
    report.baseline = { file: args.baseline, known: diff.known, newFailures: diff.newFailures };
  }
  if (typeof args.out === "string") writeFileSync(args.out, JSON.stringify(report, null, 2));
  for (const r of results) {
    const bad = r.probes.filter((p) => !p.pass).map((p) => p.name);
    console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.viewport.padEnd(9)} ${r.theme.padEnd(5)} ${bad.join(", ")}`);
  }
  if (diff) {
    console.log(`\nAgainst baseline: ${diff.newFailures.length} new, ${diff.known} known (pre-existing).`);
    for (const f of diff.newFailures.slice(0, 40)) console.log(`NEW   ${f.viewport.padEnd(9)} ${f.theme.padEnd(5)} ${f.key}`);
    process.exit(diff.newFailures.length ? 1 : 0);
  }
  process.exit(failed.length ? 1 : 0);
}

if (import.meta.url === (await import("node:url")).pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
