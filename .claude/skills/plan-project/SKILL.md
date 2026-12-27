---
name: plan-project
description: Set up or update a project's definition, milestones, decisions, and tasks. Use to start a project, adopt an existing repository, migrate Agent OS, or refresh project scope.
---

# Plan Project

1. Identify the project root and resolve its workflow directory using [the project layout](references/layout.md). Read the relevant instructions, project files, and stack manifests. On a general planning run, offer to move an existing root-level Spec with Standards layout into `.spec-with-standards/`.
   - On first setup or an explicit Agent OS migration request, check for a project-level Agent OS installation. If found, follow [the migration guide](references/migrate-agent-os.md) to offer a choice before moving or removing anything. For a targeted update in an established project, change only the requested files and any affected links.
2. Capture the project's purpose, audience, scope, and known stack. Ask only about decisions that materially change the project; use the host's question tool if available.
3. Use [the project template](assets/PROJECT.md) for the project definition and [the milestone template](assets/MILESTONES.md) for milestones. Keep them in separate files. Draft milestones from the agreed scope; preserve existing milestones unless asked to change them. For a milestone-only request, update `MILESTONES.md` without redoing project planning.
4. Create `GLOSSARY.md` if absent. For terms agreed during planning, use the `glossary` skill to add or update only those entries.
5. Create `DECISIONS.md` if absent using [the decision index template](assets/DECISIONS.md). Record material, agreed decisions and their rationale in separate files as described in [the project layout](references/layout.md). Keep open questions out of the index.
6. Create `TASKS.md` if absent using [the task index template](assets/TASKS.md). Use `shape-task` for work the user requested or agreed to track. Follow [the project layout](references/layout.md) for the instructions block that points both agents to these documents.
7. On first setup or a general planning run, if there is no knowledge base, offer once to set one up with the `knowledge` skill. Skip it if the user declines.
8. Check the resulting links and diff. If the same inputs are used again, leave the files unchanged. Report the files changed and any decisions still open.

In a read-only or plan session, present the proposed file changes and let the user approve them in a write-enabled session.
