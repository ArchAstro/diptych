#!/usr/bin/env node
/**
 * Run state for a diptych-overhaul harness (see references/run-state.md).
 *
 *   node run-state.mjs status  [--dir design-harness]   # what a new session reads first
 *   node run-state.mjs adopt   [--dir design-harness]   # write STATE.md for a harness that has none
 *   node run-state.mjs archive [--dir design-harness] [--name <slug>] [--dry-run]
 *
 * `status` exits 0 when a run is found and consistent, 1 when it has problems,
 * 3 when there is no run, 4 when a harness exists without STATE.md (run `adopt`). `archive` moves the working files into
 * <dir>/archive/<date>-<name>/ and leaves DESIGN_CONTRACTS.md in place.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const argv = process.argv.slice(2);
const command = argv[0];
const flag = (name) => { const i = argv.indexOf(`--${name}`); return i === -1 ? undefined : argv[i + 1] ?? true; };
const dir = typeof flag("dir") === "string" ? flag("dir") : "design-harness";
const STATE_MAX_LINES = 150;

const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
const field = (text, name) => { const m = text.match(new RegExp(`${name}:\\s*([^\\n]*?)(?:\\s{3,}|\\n|$)`)); return m ? m[1].trim() : null; };

function status() {
  const statePath = join(dir, "STATE.md");
  if (!existsSync(statePath)) {
    const leftovers = ["DESIGN_CONTRACTS.md", "state.json", "tickets", "PROTOCOL.md"].filter((f) => existsSync(join(dir, f)));
    if (leftovers.length) {
      console.log(JSON.stringify({ run: "unadopted", found: leftovers, hint: `A harness exists in ${dir}/ without STATE.md (an older run, or another agent's). Do not start Phase 0: run \`run-state.mjs adopt\`, correct the STATE.md it writes, commit it, then resume.` }, null, 2));
      process.exit(4);
    }
    const archive = join(dir, "archive");
    const past = existsSync(archive) ? readdirSync(archive) : [];
    console.log(JSON.stringify({ run: "none", archivedRuns: past, hint: past.length ? "A previous run was archived; start a fresh STATE.md and read the archive for its decisions." : "No run here. Create design-harness/STATE.md in Phase 0." }, null, 2));
    process.exit(3);
  }
  const state = readFileSync(statePath, "utf8");
  const problems = [];
  const lines = state.split("\n").length;
  if (lines > STATE_MAX_LINES) problems.push(`STATE.md is ${lines} lines (limit ${STATE_MAX_LINES}): move history to the journal.`);
  const next = field(state, "Next action");
  if (!next || next.startsWith("<")) problems.push("STATE.md has no usable `Next action:`.");
  const runStatus = field(state, "Status");
  const branch = field(state, "Branch");
  const current = git("rev-parse", "--abbrev-ref", "HEAD");
  if (branch && current && !branch.startsWith("<") && branch !== current) problems.push(`STATE.md names branch "${branch}" but HEAD is on "${current}".`);
  for (const required of ["PROTOCOL.md"]) {
    const phase = Number((field(state, "Phase") || "").match(/\d+/)?.[0] ?? 0);
    if (phase >= 3 && !existsSync(join(dir, required))) problems.push(`${required} is missing (required from Phase 3).`);
  }
  if (/\bSTALE\b/.test(state)) problems.push("Evidence is marked STALE in STATE.md: re-capture before relying on it.");
  const handoff = existsSync(join(dir, "HANDOFF.md"));
  if (handoff && runStatus !== "paused") problems.push("HANDOFF.md exists but Status is not `paused`: read it, then delete it.");

  let tickets = [];
  const jsonPath = join(dir, "state.json");
  if (existsSync(jsonPath)) {
    try {
      tickets = JSON.parse(readFileSync(jsonPath, "utf8")).tickets ?? [];
    } catch { problems.push("state.json does not parse."); }
    for (const t of tickets) {
      if (t.commit && git("cat-file", "-e", `${t.commit}^{commit}`) === null) problems.push(`Ticket ${t.id} lists commit ${t.commit}, which is not in this repository.`);
      if ((t.status === "verified" || t.status === "self-verified") && !t.commit) problems.push(`Ticket ${t.id} is ${t.status} with no commit.`);
    }
    const commits = tickets.map((t) => t.commit).filter(Boolean);
    const shared = commits.filter((c, i) => commits.indexOf(c) !== i);
    if (shared.length) problems.push(`Tickets share a commit (${[...new Set(shared)].join(", ")}): one ticket = one commit.`);
  }
  const dirty = git("status", "--porcelain", "--untracked-files=no");
  const untracked = (git("status", "--porcelain", "--", dir) ?? "").split("\n").filter((l) => l.startsWith("??")).map((l) => l.slice(3));
  if (untracked.length) problems.push(`Harness files are not in git (${untracked.slice(0, 5).join(", ")}): commit STATE.md, state.json and the tickets, or the next session and reviewers cannot see the run.`);
  console.log(JSON.stringify({
    run: runStatus ?? "unknown",
    phase: field(state, "Phase"),
    ticket: field(state, "Ticket"),
    openGate: field(state, "Open gate"),
    nextAction: next,
    handoff: handoff ? join(dir, "HANDOFF.md") : null,
    readOrder: ["STATE.md", handoff ? "HANDOFF.md" : null, "PROTOCOL.md", "the current ticket", "DESIGN_CONTRACTS.md"].filter(Boolean),
    tickets: tickets.map((t) => `${t.id}: ${t.status}`),
    selfVerified: tickets.filter((t) => t.status === "self-verified").map((t) => t.id),
    workingTreeDirty: Boolean(dirty),
    problems,
  }, null, 2));
  process.exit(problems.length ? 1 : 0);
}

function archive() {
  if (!existsSync(join(dir, "STATE.md"))) { console.error(`No ${dir}/STATE.md: nothing to archive.`); process.exit(3); }
  const dry = flag("dry-run") === true;
  const date = new Date().toISOString().slice(0, 10);
  const name = typeof flag("name") === "string" ? flag("name") : "overhaul";
  const dest = join(dir, "archive", `${date}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`);
  if (existsSync(dest)) { console.error(`${dest} already exists.`); process.exit(1); }
  const move = ["STATE.md", "state.json", "PROTOCOL.md", "tickets"].filter((f) => existsSync(join(dir, f)));
  const remove = ["HANDOFF.md"].filter((f) => existsSync(join(dir, f)));
  const keep = ["DESIGN_CONTRACTS.md"].filter((f) => existsSync(join(dir, f)));
  if (!dry) {
    mkdirSync(dest, { recursive: true });
    const statePath = join(dir, "STATE.md");
    const state = readFileSync(statePath, "utf8");
    writeFileSync(statePath, /^Status:.*$/m.test(state) ? state.replace(/^Status:.*$/m, "Status: complete") : `${state}\nStatus: complete\n`);
    for (const f of move) renameSync(join(dir, f), join(dest, f));
    for (const f of remove) rmSync(join(dir, f));
  }
  console.log(JSON.stringify({ dryRun: dry, archivedTo: dest, moved: move, deleted: remove, kept: keep,
    stillToDo: ["remove one-off scripts and superseded shot sets you created", "stop dev servers and headless browsers you started", "report what was archived, deleted and kept"] }, null, 2));
}

function adopt() {
  const statePath = join(dir, "STATE.md");
  if (existsSync(statePath)) { console.error(`${statePath} already exists: this run does not need adopting. Use \`status\`.`); process.exit(1); }
  if (!existsSync(dir)) { console.error(`No ${dir}/ directory: nothing to adopt.`); process.exit(3); }
  let tickets = [];
  try { tickets = JSON.parse(readFileSync(join(dir, "state.json"), "utf8")).tickets ?? []; } catch { /* no state.json: fall back to ticket files */ }
  const ticketDir = join(dir, "tickets");
  const files = existsSync(ticketDir) ? readdirSync(ticketDir).filter((f) => f.endsWith(".md")).sort() : [];
  const known = new Set(tickets.map((t) => String(t.id)));
  for (const f of files) { const id = f.replace(/\.md$/, ""); if (!known.has(id)) tickets.push({ id, status: "unknown" }); }
  const open = tickets.find((t) => !["verified", "self-verified", "closed", "done"].includes(t.status));
  const branch = git("rev-parse", "--abbrev-ref", "HEAD") ?? "<branch>";
  const base = git("merge-base", "HEAD", "origin/HEAD") ?? git("merge-base", "HEAD", "origin/main") ?? "<sha>";
  const head = git("rev-parse", "--short", "HEAD") ?? "<sha>";
  const today = new Date().toISOString().slice(0, 10);
  const missing = ["PROTOCOL.md", "DESIGN_CONTRACTS.md"].filter((f) => !existsSync(join(dir, f)));
  const state = `# Overhaul state
Skill: diptych-overhaul (adopted ${today}; the run predates STATE.md)   Started: unknown   Base commit: ${base}   Branch: ${branch}
Status: active

## Now
Phase: ${tickets.length ? "4 (Execute)" : "<confirm: no tickets found>"}   Ticket: ${open ? `${open.id} (${open.status})` : "none open"}   Open gate: <confirm from the journal: was G3 answered by the user?>
Next action: Confirm this adopted state against the journal and git log, re-capture the evidence at ${head}, then ${open ? `continue ${open.id}` : "open a follow-up ticket for the work you were asked to do"}.

## Gates
| Gate | Answer | Decided by | When |
|---|---|---|---|
| G0–G3 | <fill from the journal; write "not recorded" where there is no record> | <who> | <when> |

## Tickets (from state.json and tickets/)
${tickets.map((t) => `- ${t.id}: ${t.status}${t.commit ? ` (${t.commit})` : ""}`).join("\n") || "- none found"}

## Decisions (newest first, one line each)
- ${today} Run adopted from a harness without STATE.md (adopting session)

## Blockers / open questions
${missing.map((f) => `- ${f} is missing: write it before the next ticket`).join("\n") || "- none recorded"}

## Evidence freshness
| Evidence | Captured at | Still valid? |
|---|---|---|
| All earlier shots, probe reports and live runs | unknown | STALE: re-capture at ${head} |

## Environment
Dev server: <command, port>   Fixture switch: <param>   Capture: \`node <diptych-review>/scripts/capture.mjs --config ${dir}/capture.config.json --out design-journal/shots/<ticket>\`
`;
  writeFileSync(statePath, state);
  console.log(JSON.stringify({ wrote: statePath, tickets: tickets.length, currentTicket: open?.id ?? null, missing,
    stillToDo: ["fill the <...> fields from the journal and git log", "write PROTOCOL.md if missing", "commit the harness files", "run `status`, then resume"] }, null, 2));
}

if (command === "status") status();
else if (command === "adopt") adopt();
else if (command === "archive") archive();
else { console.error("usage: run-state.mjs status|adopt|archive [--dir design-harness] [--name <slug>] [--dry-run]"); process.exit(2); }
