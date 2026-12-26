import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Plugin, Skill } from "@opencode/plugin";
import { parse } from "yaml";

const skillsDirectory = fileURLToPath(new URL("./.claude/skills/", import.meta.url));

async function readSkill(id) {
  const path = join(skillsDirectory, id, "SKILL.md");
  const markdown = await readFile(path, "utf8");
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(markdown);
  if (!frontmatter) throw new Error(`Missing skill frontmatter: ${path}`);

  const metadata = parse(frontmatter[1]);
  if (metadata?.name !== id || typeof metadata.description !== "string" || !metadata.description.trim()) {
    throw new Error(`Expected a skill named "${id}" with a description: ${path}`);
  }

  return {
    id: Skill.ID.make(id),
    name: Skill.Name.make(id),
    description: metadata.description,
    path: Skill.Info.fields.path.make(path),
    content: markdown.slice(frontmatter[0].length).trim(),
  };
}

export default Plugin.define({
  id: "spec-with-standards",
  async setup(ctx) {
    const entries = await readdir(skillsDirectory, { withFileTypes: true });
    const directories = entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith("."));
    const skills = await Promise.all(directories.map((entry) => readSkill(entry.name)));

    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        if (!editor.get(skill.id)) editor.add(skill);
      }
    });

    // The TUI "/" menu lists commands, not skills, so expose each skill as a command too.
    let taken = new Set();
    try {
      const listed = await ctx.command.list();
      taken = new Set((listed?.data ?? listed ?? []).map((command) => command.name));
    } catch {}

    await ctx.command.transform((editor) => {
      for (const skill of skills) {
        if (taken.has(skill.id)) continue;
        editor.add({
          name: skill.id,
          description: skill.description.split("\n")[0].slice(0, 120),
          execute: async ({ sessionID, prompt, delivery }) => {
            await ctx.session.prompt({
              ...prompt,
              sessionID,
              text: `@${skill.id} ${prompt.text ?? ""}`.trim(),
              delivery,
            });
          },
        });
      }
    });
  },
});
