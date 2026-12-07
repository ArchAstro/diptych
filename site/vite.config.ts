import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const research = fileURLToPath(new URL("../research", import.meta.url));

/** Research index (titles, word counts) computed at build time so note bodies can lazy-load. */
function researchIndex(): Plugin {
  const id = "virtual:research-index";
  return {
    name: "research-index",
    resolveId: (s) => (s === id ? "\0" + id : null),
    load(s) {
      if (s !== "\0" + id) return null;
      const docs = readdirSync(research)
        .filter((f) => /^\d+-.*\.md$/.test(f))
        .sort()
        .map((f) => {
          const body = readFileSync(join(research, f), "utf8");
          this.addWatchFile(join(research, f));
          const slug = f.replace(/\.md$/, "");
          return {
            slug,
            number: slug.split("-")[0],
            title: (body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? slug).replace(/^\d+\s*[—–:.-]\s*/, ""),
            words: body.split(/\s+/).filter(Boolean).length,
          };
        });
      return `export default ${JSON.stringify(docs)};`;
    },
  };
}

const skillsDir = fileURLToPath(new URL("../skills", import.meta.url));

/** Skill names and descriptions read from each SKILL.md frontmatter, so the Skills page cannot drift. */
function skillsIndex(): Plugin {
  const id = "virtual:skills-index";
  return {
    name: "skills-index",
    resolveId: (s) => (s === id ? "\0" + id : null),
    load(s) {
      if (s !== "\0" + id) return null;
      const skills = readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => {
          const file = join(skillsDir, d.name, "SKILL.md");
          const body = readFileSync(file, "utf8");
          this.addWatchFile(file);
          const fm = body.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
          const description = (fm.match(/^description:\s*(.+)$/m)?.[1] ?? "").trim().replace(/^["']|["']$/g, "");
          return { name: d.name, description };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
      return `export default ${JSON.stringify(skills)};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), researchIndex(), skillsIndex()],
  base: "./",
  resolve: { alias: { "@research": research } },
  server: { fs: { allow: [".."] } },
});
