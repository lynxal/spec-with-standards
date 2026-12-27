# Project layout

## Find the workflow directory

Resolve the project root first. Use `.spec-with-standards/` at that root for the files below; create it only when writing a workflow file. Check this hidden directory explicitly. Keep paths inside the project unless the user supplied a different location.

For existing work, honor the current layout. A previous `spec-with-standards` managed instructions block with root-level links, a root `STANDARDS.md` in this pack's format, or a matching existing spec or task can show that the project uses the old layout. When updating work, check the previous root-level indexes and folders if there is no match in the new directory. Use the existing files and their companion indexes until the user approves moving them. A generic root file name by itself does not identify a Spec with Standards project. If both layouts contain the same work, use the existing instruction links where they clearly identify the active copy; ask before creating a second copy or merging ambiguous files.

## Files inside the workflow directory

- `PROJECT.md` holds the agreed definition, audience, scope, and stack. Update only affected sections. Preserve unknown sections and the project's wording where the meaning has not changed.
- `MILESTONES.md` holds project outcomes, what proves each is reached, and links to supporting specs or standalone tasks. Mark proposed milestones as draft and omit dates unless there is a real deadline.
- `GLOSSARY.md` holds domain terms. The `glossary` skill owns entry edits.
- `DECISIONS.md` indexes agreed decisions. Add one Markdown link per decision. Keep the decision and its rationale in `decisions/<slug>.md` using [the decision template](../assets/decision.md). Read the index and check existing files before adding an entry. If an existing file is unindexed, link it instead of creating a duplicate. Write a new decision file before linking it, preserve unrelated entries, and leave an identical decision untouched. When a new decision replaces an old one, mark the old entry as superseded in the index and link to its file from the new decision.
- `TASKS.md` is the task index and the only place that tracks status (`todo`, `in progress`, `blocked`, `done`). Create it from [the task index template](../assets/TASKS.md) if missing. Task details live in `tasks/<slug>.md`. The `shape-task` skill creates or updates tasks; preserve filenames and unrelated rows. Add a new row only after its target file exists; on a retry, link an already-created task rather than creating a second file.
- Optional project standards selections live in `STANDARDS.md`. Project-only rules live in `standards/` with their own `catalog.json`, as described in [the catalog format](../../inject-standards/references/catalog.md#project-catalog). New features use `specs/<slug>/spec.md` and `plan.md` unless the project already keeps them elsewhere.
- The optional knowledge base lives in `knowledge/`, with an `index.md` and one file per topic. The `knowledge` skill owns it and changes it only on the main branch. Finished specs and tasks hold notes for it, as described in [the knowledge format](../../knowledge/references/format.md#notes-from-finished-work). Without `knowledge/index.md`, skip these notes and reminders.

## Move an existing root-level layout

Offer the move on a general `plan-project` run and skip it for unrelated targeted updates. Preview the exact paths that belong to this pack, where they will move, and any destination conflicts. Move only with approval. Keep unrelated project files and agent configurations in place. If resuming a partial move, verify the existing destination before reusing it; never overwrite a different file.

When updating milestones or migrating, move an existing `## Milestones` section out of `PROJECT.md` into `MILESTONES.md`. Preserve its text, links, and status, and reconcile with any existing milestone file before removing the old section. Stop for clarification if entries disagree. Fix links to `PROJECT.md#milestones` and other moved files, including relative links from within them. Paths to an external standards catalog still resolve from the project root, so leave the saved catalog value unchanged.

## Instructions both agents can find

Use this block for the default layout. For a project that keeps its legacy layout, use the actual paths instead. Keep agent instructions in the files the host discovers; only the workflow documents move.

```markdown
<!-- spec-with-standards:begin -->
## Project workflow

- Read [PROJECT.md](.spec-with-standards/PROJECT.md) for scope, [MILESTONES.md](.spec-with-standards/MILESTONES.md) for milestones, and [GLOSSARY.md](.spec-with-standards/GLOSSARY.md) for project terms.
- Check [DECISIONS.md](.spec-with-standards/DECISIONS.md) for prior decisions relevant to the work.
- To resume work, read [TASKS.md](.spec-with-standards/TASKS.md), then open the relevant task file.
- When `.spec-with-standards/STANDARDS.md` exists, read it to find the selected standards. For work from a spec, load the standards that spec names.
- When `.spec-with-standards/knowledge/index.md` exists, read it and open only the topics relevant to the work. When you finish a spec or a task without one, add its `## Knowledge` note. On the main branch, if a spec or task has a pending note, offer once to run the `knowledge` skill's sync.
<!-- spec-with-standards:end -->
```

Keep an existing canonical block in its current file if both agents can reach it. For first setup, use the root `AGENTS.md` if present. Otherwise use the root `CLAUDE.md` if present; OpenCode reads it as a fallback. If neither exists, create `AGENTS.md`. When a root README is the only existing entry point, use the block there and put a marked pointer in `AGENTS.md`: `Read the Project workflow section in README.md.` Use the README's actual filename. On rerun, keep this arrangement; the new `AGENTS.md` is a pointer, not a new home for the block.

When the canonical block is outside `CLAUDE.md`, make sure Claude Code can reach it even if an ancestor has Claude-specific instructions. If an existing Claude instructions file already imports the canonical file (directly or through another import), leave it alone. Otherwise add a marked `@AGENTS.md` import to the Claude entry point (use `@../AGENTS.md` inside `.claude/CLAUDE.md`), or create a root `CLAUDE.md` shim if neither exists.

Before editing, inspect the markers in all affected files and compare the exact desired text. Replace a single well-formed block in place, or append it if missing. If the canonical file changes, replace or remove only previously managed blocks to keep one canonical block and the needed pointers. If markers are malformed or duplicated, report the paths and ask before repairing them. Preserve everything outside the markers, including any existing imports. Avoid writing through a symlink outside the project. Do not rewrite identical content.
