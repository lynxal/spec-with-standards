# Spec with Standards

A lightweight spec-driven development plugin for **Claude Code** and **OpenCode**. Start with a task when the outcome is clear. Write a spec when you need to agree on behavior before building. Both can use the same standards library across stacks.

Tasks, specs, milestones, and decisions are ordinary Markdown files you can review and commit with your code.

## Install in a project

The plugin is enabled only in projects where you install it. Both versions ship the same seven skills, templates, and standards catalog.

### OpenCode 2.6.1+

Add the Git package to `plugins` in the **target project's** `opencode.jsonc` (or `opencode.json`):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["git+https://github.com/lynxal/spec-with-standards.git#main"]
}
```

OpenCode installs the npm-style package from Git and registers its skills. Invoke one with `@shape-task` or `@plan-project`. To pin the plugin, replace `main` with a full commit hash. For local development, use an absolute path to this checkout instead of the Git package URL.

### Claude Code

Run these commands from the target project:

```bash
claude plugin marketplace add lynxal/spec-with-standards --scope project
claude plugin install spec-with-standards@lynxal-sdd --scope project
```

Invoke a skill with `/spec-with-standards:shape-task` or `/spec-with-standards:plan-project`. For a local trial, run `claude --plugin-dir /path/to/spec-with-standards` from the target project.

The workflows below use OpenCode's `@skill-name` syntax. In Claude Code, use `/spec-with-standards:skill-name` instead.

## Typical workflows

### Start a project or add a milestone

```text
@plan-project Set up a Rust desktop app for tracking workshop repairs. The first milestone is reached when a volunteer can add a repair job and find it again after restarting the app.
```

This creates or updates the project definition, milestones, glossary, decision index, and task index in `.spec-with-standards/`. Run `plan-project` again to add a milestone or record a decision. Keep milestones in `MILESTONES.md` as outcomes you can verify, with links to the specs or tasks that contribute.

### Track a small change without a spec

```text
@shape-task Fix keyboard navigation in the search dialog. Verify that Tab reaches every control and Escape returns focus to the opener.
```

The task gets a file in `.spec-with-standards/tasks/`, an entry in the `TASKS.md` index, and IDs for any relevant standards. You can also capture a rough idea with an open question and shape a spec for it later.

### Shape a feature and split the work when needed

```text
@shape-spec Design CSV report export for the current filters. Define what gets exported and what happens when there are no results.
```

Review the feature's `spec.md` and `plan.md` before asking the agent to implement. The skill looks for existing patterns and asks for a decision or visual only when it changes what needs to be built.

Keep small implementation steps in `plan.md`. If a piece of work needs its own status, review, or handoff, track it separately:

```text
@shape-task Add CSV serialization as a task under .spec-with-standards/specs/csv-report-export/spec.md.
```

Each tracked task has one primary spec when applicable. The plan links back to the task, and `TASKS.md` tracks its status. A milestone can group several specs when the work is bigger than one feature.

### Reuse standards across stacks

For a Rust app with a web UI:

```text
@inject-standards Select the rust, ui, and accessibility profiles, plus web/accessibility/accessibility. Save this selection as project defaults.
```

Profiles are lists of references, so you can combine whole profiles with individual rules. Rust desktop and Svelte web projects can share the same accessibility rules, while a backend-only task can skip them. The [bundled catalog](.claude/skills/inject-standards/assets/standards/catalog.json) includes Go, Rust, PostgreSQL, ESP-IDF, Svelte, Vue, web, security, a portable Kotlin Multiplatform profile, and shared UI and accessibility rules. Go and Rust share the PostgreSQL and security standards; Svelte and Vue share the web standards.

Save a selection in `.spec-with-standards/STANDARDS.md` to reuse it across sessions. After the catalog changes, run `update-standards` to see which selected rules were added, removed, moved, or changed. Refreshing uses Git to compare file contents. See the [catalog format](.claude/skills/inject-standards/references/catalog.md) to use your own standards directory instead.

### Add project-only standards

A project can keep its own rules next to the shared catalog. Put them in `.spec-with-standards/standards/` with a `catalog.json` in the same format, and start every ID with `project/`:

```json
{
  "profiles": {},
  "standards": {
    "project/docs-and-hints": {
      "description": "Every user-visible change updates its docs page, hint, and help in the same change",
      "file": "docs-and-hints.md"
    }
  }
}
```

```text
@inject-standards Select the rust profile and project/docs-and-hints. Save this selection as project defaults.
```

`inject-standards` lists project rules with the shared ones, and specs record their IDs the same way. `STANDARDS.md` names both catalogs, and its resolved table has a `Source` column. `update-standards` reports changes to shared and project rules separately, so the shared rules keep receiving updates. Projects without a project catalog keep their existing `STANDARDS.md` format.

### Keep a project knowledge base

The knowledge base is optional. It holds how the project works now, lessons learned, and reference notes, in Markdown files that follow the [Open Knowledge Format](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). Specs stay as the history of what was planned.

```text
@knowledge sync
@knowledge add The exchange limits requests per API key, not per IP address.
```

`plan-project` offers to set it up in a new project. In an existing project, the first `sync` or `add` does, and `sync` can write a short overview from the current code.

1. **When a feature is finished**, the agent adds a short `## Knowledge` note to its spec, or to the task if there is no spec.
2. **After it is merged**, the agent sees the pending note on the main branch and offers to sync. You can also run `sync` yourself.
3. **`sync` checks the notes against the code**, shows the proposed changes, and writes them after you approve.

Only the main branch changes the knowledge base, so features built in parallel worktrees do not conflict over it. Everything runs in your local session. Run `@knowledge` alone to list the topics and pending notes.

## Migrate from Agent OS

1. **Install the plugin** using the [project install instructions](#install-in-a-project).
2. **Run `plan-project`.** It detects a project-local Agent OS setup and offers to adopt it in place or move selected specs. It uses the existing mission and tech stack to fill `PROJECT.md` and the roadmap to draft `MILESTONES.md`.
3. **Review the proposed changes.** A selected folder can move from `agent-os/specs/2026-04-09-1030-report-export/` to `.spec-with-standards/specs/report-export/`, with `shape.md` becoming `spec.md` and `plan.md` staying alongside it. It preserves standards snapshots and visuals, updates links, and leaves unselected history in place.
4. **Choose your standards and retire old commands.** `plan-project` compares your standards with the bundled catalog. If most match, it proposes the matching bundled profiles and moves only the rules that differ into the project catalog. Otherwise it creates a catalog next to the existing Markdown files. After checking the migration, `plan-project` can remove the exact project-local Agent OS commands or skills you approved. The agent may ask for permission to edit its configuration directory.

```text
@plan-project Detect Agent OS in this repository and preview a migration. Keep completed specs in place and show me the current specs I could move.
```

### Keep custom standards manually

Agent OS’s `index.yml` and profiles need to be expressed as a [standards catalog](.claude/skills/inject-standards/references/catalog.md). You can put `catalog.json` next to the existing rules in `agent-os/standards/` and keep the Markdown files where they are. For example, if that directory contains `api/response-format.md`, its catalog can start with:

```json
{
  "profiles": {
    "project": {
      "description": "Standards from this project's Agent OS setup",
      "standards": ["api/response-format"]
    }
  },
  "standards": {
    "api/response-format": {
      "description": "API response envelope and error format",
      "file": "api/response-format.md"
    }
  }
}
```

Use the old index descriptions to fill the catalog. For shared profiles from `~/agent-os/profiles/`, keep the rules in one catalog directory and put the effective standard IDs in each profile’s list, including the IDs it used to inherit. Profiles can reference the same rule without copying it; give differing rules distinct IDs. To use bundled profiles with a few custom rules, keep the shared catalog as `bundled` and put only the custom rules in a [project catalog](#add-project-only-standards).

```text
@inject-standards Use agent-os/standards/catalog.json. Select the project profile and save it as project defaults.
```

This saves the catalog and selection in `.spec-with-standards/STANDARDS.md`. Run `update-standards` whenever the selected catalog changes.

## Skill reference

| Skill | Use it for |
| --- | --- |
| [`plan-project`](.claude/skills/plan-project/SKILL.md) | Start or update a project's definition, milestones, decisions, and indexes. |
| [`shape-task`](.claude/skills/shape-task/SKILL.md) | Capture or update standalone and spec-linked tasks with a verifiable outcome. |
| [`shape-spec`](.claude/skills/shape-spec/SKILL.md) | Write the spec and implementation plan for a feature that needs shaping. |
| [`inject-standards`](.claude/skills/inject-standards/SKILL.md) | Select profiles and individual standards, then load what applies to the work. |
| [`update-standards`](.claude/skills/update-standards/SKILL.md) | Refresh the project's saved selection from its catalog. |
| [`glossary`](.claude/skills/glossary/SKILL.md) | Add or update an agreed project term and its aliases. |
| [`knowledge`](.claude/skills/knowledge/SKILL.md) | Set up the project knowledge base, sync notes from finished work, or add a fact. |

## Project files

```text
.spec-with-standards/
  PROJECT.md                # Purpose, audience, scope, and stack
  MILESTONES.md             # Project outcomes and how to verify them
  GLOSSARY.md               # Shared project terms
  DECISIONS.md              # Index of agreed decisions
  decisions/<decision>.md   # One decision and its rationale
  TASKS.md                  # Task index and status
  tasks/<task>.md           # Task outcome, verification, and links
  specs/<feature>/spec.md   # Feature behavior, acceptance criteria, and standards
  specs/<feature>/plan.md   # Implementation steps and linked tasks
  STANDARDS.md              # Optional saved catalog and standards selection
  standards/catalog.json    # Optional project-only standards (`project/` IDs)
  knowledge/index.md        # Optional knowledge base index
  knowledge/<topic>.md      # How one part of the project works now
```

`plan-project` adds links to the project's existing agent instructions. The other skills create task and spec files as you need them.

For a project using an earlier root-level layout, run `@plan-project Preview moving our workflow files into .spec-with-standards/`. It offers to move the existing files, split the milestones out of `PROJECT.md`, and repair links. Existing single-file specs can be moved as-is, and existing projects keep their paths until you approve the move.

## Credits

Inspired by [Agent OS](https://github.com/buildermethods/agent-os) by Builder Methods. The bundled catalog includes the Agent OS `default` profile, used under its [MIT license](.claude/skills/inject-standards/assets/standards/AGENT-OS-LICENSE.txt).

Some ESP-IDF snippets are adapted from [LVGL](https://github.com/lvgl/lvgl) demos (MIT, Copyright (c) 2021 LVGL Kft) and [ESP-IDF](https://github.com/espressif/esp-idf) examples (CC0-1.0), or show settings from Espressif's ST7789 driver (Apache-2.0).

## License

[MIT](LICENSE)
