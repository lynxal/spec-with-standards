---
name: update-standards
description: Refresh a project's selected profiles and standards from the shared catalog and the project catalog. Report added, changed, moved, or missing standards by source.
---

# Update Standards

1. Find the workflow directory using [the project layout](../plan-project/references/layout.md). Read its `STANDARDS.md`, the latest shared `catalog.json`, and the project catalog when one is configured. Use [the catalog format](../inject-standards/references/catalog.md). If there is no saved selection, use `inject-standards` to set one first.
2. Resolve the saved profiles and IDs, deduplicate, and check the selected files. A missing profile, directly selected ID, profile member, or file is a blocking reference: report it and keep the previous receipt until the user decides. If a profile is still valid but no longer includes an ID, report that row as removed from the selection.
3. Recompute paths and Git blob hashes and compare each row with the previous receipt. Report additions, removals, path moves, and content changes by ID, grouped by source (shared or project). Show the difference between a moved file with the same ID and a missing ID; do not guess replacements.
4. Update just the resolved table after all references and hashes check out. If it is unchanged, leave the file untouched. Keep the table's existing column layout. The catalogs are the source; refreshing does not modify them or run a Git pull for the user.
