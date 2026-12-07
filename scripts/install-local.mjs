#!/usr/bin/env node
/**
 * Sync this checkout's skills into the local agent skill directories, so the
 * agents on this machine run what is in the repo and not an older install.
 *
 *   node scripts/install-local.mjs            # copy skills/diptych-* into ~/.agents/skills, link into ~/.claude/skills
 *   node scripts/install-local.mjs --check    # exit 1 and list what is missing or stale; change nothing
 *   node scripts/install-local.mjs --dry-run  # print what would change
 *
 * Only directories named diptych-* that exist in this repo are touched.
 * Everyone else installs with `npx skills add archastro/diptych`.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "skills");
const AGENTS = join(homedir(), ".agents", "skills");
const CLAUDE = join(homedir(), ".claude", "skills");
const check = process.argv.includes("--check");
const dry = check || process.argv.includes("--dry-run");

const files = (dir, base = dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p, base) : [relative(base, p)];
  }).sort();
const same = (a, b) => {
  if (!existsSync(b)) return false;
  const fa = files(a);
  const fb = files(b);
  return fa.length === fb.length && fa.every((f, i) => f === fb[i] && readFileSync(join(a, f)).equals(readFileSync(join(b, f))));
};

const skills = readdirSync(SRC).filter((n) => n.startsWith("diptych-") && existsSync(join(SRC, n, "SKILL.md")));
const changes = [];
for (const name of skills) {
  const from = join(SRC, name);
  const to = join(AGENTS, name);
  const linked = existsSync(to) && lstatSync(to).isSymbolicLink();
  if (linked) {
    changes.push(`${name}: ${to} is a symlink; left alone`);
  } else if (!same(from, to)) {
    changes.push(`${name}: ${existsSync(to) ? "stale" : "missing"} in ${AGENTS}`);
    if (!dry) {
      rmSync(to, { recursive: true, force: true });
      mkdirSync(AGENTS, { recursive: true });
      cpSync(from, to, { recursive: true });
    }
  }
  if (existsSync(CLAUDE)) {
    const link = join(CLAUDE, name);
    let present = true;
    try { lstatSync(link); } catch { present = false; }
    if (!present) {
      changes.push(`${name}: not linked in ${CLAUDE}`);
      if (!dry) symlinkSync(join("..", "..", ".agents", "skills", name), link);
    }
  }
}
const real = changes.filter((c) => !c.endsWith("left alone"));
for (const c of changes) console.log(`${dry ? "would fix" : "fixed"}  ${c}`);
console.log(`${skills.length} skills in the repo; ${real.length ? `${real.length} ${dry ? "out of date" : "updated"}` : "all installed copies match"}.${real.length && !dry ? " Restart the agent session to load them." : ""}`);
process.exit(check && real.length ? 1 : 0);
