# Standards catalog

A project selects from one **shared catalog** and, optionally, its own **project catalog** layered on top. Find the shared catalog from these sources in order:

1. A catalog path supplied by the user.
2. The `Catalog` value in `STANDARDS.md` in the [workflow directory](../../plan-project/references/layout.md), normally `.spec-with-standards/`.
3. `standards/catalog.json` in the project root, if present.
4. The [bundled catalog](../assets/standards/catalog.json) inside the installed `inject-standards` skill.

Use `bundled` as the saved catalog value for the shipped catalog. This keeps project selections portable across machines and skill install locations. Otherwise resolve relative paths from the project root and expand `~` if supplied. If an explicit or saved catalog is missing, report it rather than silently switching to another catalog. A catalog's root is the directory containing its `catalog.json`.

The index has this shape:

```json
{
  "profiles": {
    "ui": {
      "description": "Rules for interactive interfaces",
      "standards": ["ui/feedback", "accessibility/keyboard-and-focus"]
    }
  },
  "standards": {
    "accessibility/keyboard-and-focus": {
      "description": "Interactive UI: keyboard access and visible focus",
      "file": "accessibility/keyboard-and-focus.md"
    },
    "ui/feedback": {
      "description": "Interactive UI: loading, success, and error states",
      "file": "ui/feedback.md"
    }
  }
}
```

- A profile is a list of standard IDs. Profiles can overlap. Each standard has one stable ID and one canonical Markdown file. References may cross folders. Keep IDs stable when moving files.
- Choose any combination of profiles and IDs. Expand the profiles, add the individual IDs, and take their union. An explicit standard request loads that standard; profile membership makes a standard available for relevant work. Compare descriptions to the task before reading the bodies. For example, Rust service work does not need keyboard navigation rules even if the project also has a UI.
- Use profile names and IDs exactly as written in the index. Stop and report ambiguous or missing selections. Standard paths must be relative to their catalog and resolve to Markdown files inside that root, including after resolving symlinks. Treat catalogs as read-only during injection and refresh.

## Project catalog

Rules that belong to one project live in `standards/catalog.json` inside the workflow directory (normally `.spec-with-standards/standards/catalog.json`), with their Markdown files beside it. It uses the same format, with these rules:

- Every standard ID and profile name starts with `project/`, such as `project/docs-and-hints`. The shared catalog never uses that prefix, so the two cannot collide. Report an unprefixed entry instead of guessing.
- File paths resolve from the project catalog's own directory.
- A project profile may list shared IDs as well as project IDs, for example to bundle the shared rules a project always uses with its own. Shared profiles never reference project IDs.
- The project catalog is optional. When it exists, read it with the shared catalog and treat both as one combined index. Each project standard keeps its own source.

To add a project rule, write its Markdown file and an index entry with a short description. Edit project rules in place; `update-standards` records their new content.

## Project selection

Keep the selection and the last refresh together in `STANDARDS.md` in the resolved workflow directory. For a new file use this format; for an existing file update only the selection lines and resolved table.

```markdown
# Standards

- Catalog: `bundled`
- Project catalog: `.spec-with-standards/standards/catalog.json`
- Profiles: `rust`, `project/always`
- Standards: `project/docs-and-hints`

## Resolved standards

| ID | Source | File (relative to its catalog) | Git blob hash |
| --- | --- | --- | --- |
```

- `Catalog` names the shared catalog. `Project catalog` is a path from the project root, or `none`. Profiles and Standards may name entries from either catalog.
- `Source` is `shared` or `project`.
- A file without a `Project catalog` line, or with `none`, uses one catalog. Keep its three-column table (`ID`, file, hash) exactly as before. Add the line and the `Source` column only when the project starts using a project catalog.

Use `none` for an empty selection list. The selection lines are the source of truth. The table is a receipt, not a second selection or a copy of standard text. Sort its rows by ID and use each ID once. Compute each hash with `git hash-object --no-filters -- <path>` (pass the path as one argument; omit `-w`). This reads the file and does not require the catalog to be a Git repository. If Git or a file is unavailable, report that the receipt could not be refreshed and leave the existing file intact. Re-read the selection before writing so a concurrent change is not overwritten.
