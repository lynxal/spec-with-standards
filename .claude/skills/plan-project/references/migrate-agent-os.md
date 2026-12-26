# Adopt an Agent OS project

## Detect and offer

Look for project files under `agent-os/` or `.agent-os/` (`product/`, `specs/`, `standards/`, or an Agent OS configuration) and commands, skills, or settings that explicitly identify Agent OS under `.claude/` or `.opencode/`. A mention in prose alone is not an installation. Stay inside the project; never migrate a user's global Agent OS installation.

Show what you found and offer these paths. If the scope is not already explicit, ask the user to choose before proceeding.

- **Adopt in place:** use the existing product docs to fill the new project files, keep spec paths, and make custom standards selectable from their existing directory.
- **Migrate selected specs:** also move the agreed spec folders into the workflow directory's `specs/` and update their links. Leave other specs, including completed history, where they are unless selected.

For a move or cleanup, preview the exact source and destination paths, any conflicts, and the exact legacy files proposed for removal. Check Git status first if available. Apply only the approved moves and edits; removal must be explicitly approved for the listed paths. A general request to migrate does not authorize deletion. Do not repeat the offer on ordinary updates after adoption just because legacy files remain.

## Adopt

Use the existing `product/mission.md` and `tech-stack.md` when filling `PROJECT.md`. Use agreed roadmap outcomes in `MILESTONES.md`. Write both in the resolved workflow directory (normally `.spec-with-standards/`) and preserve existing project documents.

If the project has custom standards and no catalog, first compare them with the bundled catalog. Compute `git hash-object --no-filters` for each Markdown rule (skip backups and unrelated files) and for each bundled standard file. A rule matches when the bundled catalog has a file with the same hash, wherever its path.

- **Mostly bundled:** when the matched rules are covered by one or a few bundled profiles and only a few rules have no match, propose selecting those bundled profiles and moving only the unmatched rules into the [project catalog](../../inject-standards/references/catalog.md#project-catalog). Name the profiles, the count of matched rules, and each unmatched file with its proposed `project/` ID. Also name any bundled profile members the project did not have, since selecting the profile makes them available.
- **Mostly custom:** otherwise, offer to create `catalog.json` in the existing `standards/` directory: index the rules with their relative paths, use the `index.yml` descriptions where available, and create a profile for the effective project rules.

Use the `index.yml` description for each project entry when available. Moving a rule needs approval like any other move; keep the rest of the old standards directory and its index intact. A project rule kept outside the standards system, such as one linked from agent instructions, can join the project catalog the same way when the user approves. Save the approved selection via `inject-standards`; preserve an existing catalog or selection unless the user asks to change it.

## Move approved specs

- Map a selected folder such as `agent-os/specs/2026-04-09-1030-report-export/` to `.spec-with-standards/specs/report-export/` in the default layout. Strip a known Agent OS date prefix when forming the slug. If the destination exists, stop for a decision unless it is clearly a partial migration of that same spec.
- Keep `spec.md` when present; otherwise rename `shape.md` to `spec.md`. Keep `plan.md`; use `tasks.md` as `plan.md` only when it contains the implementation checklist and no separate plan exists. Preserve additional files, including `standards.md`, `references.md`, and `visuals/`. Keep existing decisions, historical snapshots, and completed checks. Retire a legacy instruction to save or recreate the old spec folder if it would send future work back to the old path.
- Update Markdown links affected by the move, in both the moved files and their callers. Fix relative paths to visuals and other project files, keep link fragments, and link the spec to its plan where both exist. Check target paths before moving. If resuming a partial migration, reconcile the known mapping rather than creating a second copy or overwriting files.
- Use `shape-task` only for work the user wants tracked separately. Keep known status in `TASKS.md` and link tasks to the correct spec; leave small checklist items in `plan.md`.

## Retire old commands only after verification

Check that moved specs, plans, visuals, tracked tasks, and the selected standards still resolve. Then remove only the approved project-local Agent OS artifacts, such as the exact files listed under `.claude/commands/agent-os/` or a confirmed Agent OS skill or configuration entry. The host may require separate permission to edit its config directories. If that permission is denied or unavailable, leave those files in place and report the exact paths still pending. Keep custom or ambiguous files until the user identifies them. Never bulk-delete the old tree or remove the data it still contains. Report what moved, what was retired, and what remains at the old paths.
