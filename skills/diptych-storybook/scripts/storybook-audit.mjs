#!/usr/bin/env node
/**
 * Storybook detection + story coverage for an app (framework-agnostic, no deps).
 *
 *   node storybook-audit.mjs [--root .] [--src src] [--json] [--limit 40]
 *
 * Reports: whether Storybook is installed, version, framework, config dir,
 * addons, story format in use, story files, and component files with no story,
 * ordered by how often they are imported. Component detection is heuristic
 * (PascalCase files / exported PascalCase symbols in .tsx/.jsx/.vue/.svelte):
 * treat the list as a starting inventory, not ground truth.
 * Exit 0 always for reporting; pass --require to exit 1 when Storybook is absent.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i === -1 ? fallback : argv[i + 1]; };
const has = (name) => argv.includes(`--${name}`);
const root = resolve(opt("root", "."));
const SKIP = new Set(["node_modules", "dist", "build", "out", ".next", ".git", "coverage", "storybook-static", ".turbo", ".cache", "vendor", "target"]);
const COMPONENT_EXT = new Set([".tsx", ".jsx", ".vue", ".svelte"]);
const CODE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".vue", ".svelte", ".mdx"]);
const STORY = /\.(stories|story)\.(tsx?|jsx?|mjs|svelte|mdx)$/;
const TEST = /(\.(test|spec|e2e)\.|\/__tests__\/|\/__mocks__\/|\/e2e\/|\.d\.ts$)/;

function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    let st;
    try { st = statSync(full); } catch { continue; }
    if (st.isDirectory()) { if (name === ".storybook" || !name.startsWith(".")) walk(full, out); }
    else if (CODE_EXT.has(extname(name))) out.push(full);
  }
  return out;
}
const read = (f) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
const readJson = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };

// --- Storybook installation -------------------------------------------------
const pkg = readJson(join(root, "package.json")) ?? {};
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const sbDeps = Object.keys(deps).filter((d) => d === "storybook" || d.startsWith("@storybook/") || /storybook/.test(d));
const installed = readJson(join(root, "node_modules", "storybook", "package.json"))?.version ?? null;
const configDir = [".storybook", "config/storybook", ".config/storybook"].map((d) => join(root, d)).find(existsSync) ?? null;
const mainFile = configDir ? readdirSync(configDir).find((f) => /^main\.(c|m)?(j|t)sx?$/.test(f)) : null;
const previewFile = configDir ? readdirSync(configDir).find((f) => /^preview\.(c|m)?(j|t)sx?$/.test(f)) : null;
const mainSrc = mainFile ? read(join(configDir, mainFile)) : "";
const framework = sbDeps.find((d) => /^@storybook\/(react|vue3|svelte|sveltekit|angular|nextjs|preact|web-components|html|solid)(-vite|-webpack5)?$/.test(d))
  ?? mainSrc.match(/framework:\s*(?:\{\s*name:\s*)?["'`]([^"'`]+)["'`]/)?.[1] ?? null;
const ledger = [".storybook/storybook-ledger.md", "storybook-ledger.md"].map((f) => join(root, f)).find(existsSync) ?? null;

// --- Files -------------------------------------------------------------------
const srcRoot = resolve(root, opt("src", existsSync(join(root, "src")) ? "src" : "."));
const files = walk(srcRoot);
const storyFiles = files.filter((f) => STORY.test(f));
const isComponentFile = (f) => {
  if (!COMPONENT_EXT.has(extname(f)) || STORY.test(f) || TEST.test(f.replaceAll("\\", "/"))) return false;
  const base = basename(f, extname(f));
  if (/^[A-Z]/.test(base)) return true;
  if (extname(f) === ".vue" || extname(f) === ".svelte") return true;
  if (base === "index") return /export\s+(default\s+)?(function|const|class)\s+[A-Z]/.test(read(f));
  return false;
};
const componentFiles = files.filter(isComponentFile);
const nameOf = (f) => { const b = basename(f, extname(f)); return b === "index" ? basename(dirname(f)) : b; };

// --- Story format + which components stories cover ---------------------------
const formats = { csfFactory: 0, csf3Object: 0, csf2Template: 0, storiesOf: 0, mdx: 0 };
const covered = new Set();
let withPlay = 0;
let storyCount = 0;
for (const f of storyFiles) {
  const src = read(f);
  if (extname(f) === ".mdx") formats.mdx++;
  else if (/\.meta\(\s*\{/.test(src) && /\.story\(/.test(src)) formats.csfFactory++;
  else if (/storiesOf\(/.test(src)) formats.storiesOf++;
  else if (/\.bind\(\s*\{\s*\}\s*\)/.test(src)) formats.csf2Template++;
  else formats.csf3Object++;
  if (/\bplay\s*[:(=]/.test(src)) withPlay++;
  storyCount += (src.match(/^export\s+const\s+[A-Z]\w*/gm) ?? []).length;
  covered.add(nameOf(f).replace(/\.(stories|story)$/, ""));
  for (const m of src.matchAll(/component:\s*([A-Z]\w*)/g)) covered.add(m[1]);
  const beside = f.replace(STORY, "");
  covered.add(basename(beside));
}

// --- Usage counts (how many files import each component) ----------------------
const sources = files.filter((f) => !STORY.test(f) && !TEST.test(f.replaceAll("\\", "/"))).map((f) => [f, read(f)]);
const usage = (name, self) => {
  const re = new RegExp(`import[^;]*\\b${name}\\b[^;]*from|<${name}[\\s/>]`);
  let n = 0;
  for (const [f, src] of sources) if (f !== self && re.test(src)) n++;
  return n;
};
const BLOCKERS = [
  ["network", /\b(useQuery|useMutation|useSWR|fetch\(|axios\.|\.subscribe\(|useSubscription)\b/],
  ["router", /\b(useNavigate|useParams|useLocation|useRouter|useSearchParams|<Link\b|NavLink)\b/],
  ["global store", /\b(useSelector|useDispatch|useStore|useAtom|useRecoilState)\b/],
  ["auth/context", /\buse(Auth|Session|CurrentUser|Viewer|Permissions?|FeatureFlags?)\b/],
  ["time/random", /\b(Date\.now\(|new Date\(\)|Math\.random\(|setInterval\(|crypto\.randomUUID\()/],
  ["browser API", /\b(IntersectionObserver|ResizeObserver|matchMedia|navigator\.(clipboard|geolocation|mediaDevices|onLine)|localStorage|sessionStorage)\b/],
  ["portal", /\bcreatePortal\(/],
  ["socket", /\b(WebSocket|EventSource)\b/],
];
const limit = Number(opt("limit", "40"));
const uncoveredAll = componentFiles.filter((f) => !covered.has(nameOf(f)));
const uncovered = uncoveredAll
  .map((f) => {
    const src = read(f);
    return {
      component: nameOf(f),
      file: relative(root, f),
      importedBy: usage(nameOf(f), f),
      lines: src.split("\n").length,
      likelyBlockedBy: BLOCKERS.filter(([, re]) => re.test(src)).map(([n]) => n),
    };
  })
  .sort((a, b) => b.importedBy - a.importedBy || b.lines - a.lines);

const report = {
  storybook: {
    present: Boolean(configDir || sbDeps.length),
    declaredVersion: deps.storybook ?? null,
    installedVersion: installed,
    framework,
    configDir: configDir ? relative(root, configDir) : null,
    main: mainFile, preview: previewFile,
    addons: sbDeps.filter((d) => /addon|msw/.test(d)),
    ledger: ledger ? relative(root, ledger) : null,
  },
  stories: { files: storyFiles.length, exportedStories: storyCount, withPlayFunction: withPlay, formats },
  components: {
    detected: componentFiles.length,
    withStories: componentFiles.length - uncoveredAll.length,
    withoutStories: uncoveredAll.length,
    coverage: componentFiles.length ? Number(((componentFiles.length - uncoveredAll.length) / componentFiles.length).toFixed(3)) : null,
  },
  uncovered: uncovered.slice(0, limit),
  notes: [
    "Component detection is heuristic; classify by type per references/component-taxonomy.md.",
    "Read the docs for the installed major version before writing stories; match the story format already in use.",
    ledger ? "A ledger exists: read it and continue from its Next: line." : "No ledger yet: create .storybook/storybook-ledger.md from references/storybook-setup.md §5.",
  ],
};

if (has("json")) console.log(JSON.stringify(report, null, 2));
else {
  const s = report.storybook;
  console.log(`Storybook: ${s.present ? `present (declared ${s.declaredVersion ?? "?"}, installed ${s.installedVersion ?? "not in node_modules"}, framework ${s.framework ?? "?"}, config ${s.configDir ?? "none"})` : "NOT INSTALLED"}`);
  if (s.addons.length) console.log(`Addons: ${s.addons.join(", ")}`);
  console.log(`Ledger: ${s.ledger ?? "none"}`);
  console.log(`Stories: ${report.stories.files} files, ${report.stories.exportedStories} stories, ${report.stories.withPlayFunction} files with play; formats ${JSON.stringify(formats)}`);
  const c = report.components;
  console.log(`Components: ${c.withStories}/${c.detected} have stories${c.coverage === null ? "" : ` (${Math.round(c.coverage * 100)}%)`}`);
  console.log(`\nWithout stories, most-imported first (top ${Math.min(limit, uncovered.length)} of ${uncovered.length}):`);
  for (const u of uncovered.slice(0, limit)) console.log(`  ${String(u.importedBy).padStart(3)}×  ${u.component.padEnd(32)} ${String(u.lines).padStart(5)} lines  ${u.likelyBlockedBy.join(", ") || "-"}  ${u.file}`);
}
process.exit(has("require") && !report.storybook.present ? 1 : 0);
