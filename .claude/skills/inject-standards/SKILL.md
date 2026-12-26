---
name: inject-standards
description: Browse and load coding standards from the shared catalog and the project's own catalog. Use to select profiles, pick individual standards, or apply saved project standards to a task.
---

# Inject Standards

1. Locate the shared catalog and any project catalog using [the catalog format](references/catalog.md). Read both indexes before opening standard files and treat them as one list; project entries use the `project/` prefix.
2. If the user named profiles or standards, resolve those choices. For a direct invocation with no choices, show the profiles and the individual standards relevant to the work, marking which come from the project catalog. List a profile's full contents on request. Ask once for any mix of profile names and individual standards. When called by another workflow, use its explicit IDs or the saved project selection. If neither exists, match the catalog against the established stack and task; ask only if a choice changes the work.
3. Expand profiles into standard IDs and deduplicate by ID. Open only standards relevant to the current task, plus any standards explicitly requested by ID. Keep cross-stack rules alongside applicable stack rules. Report conflicting guidance instead of silently choosing one.
4. Tell the user which IDs apply and why. If asked to save project defaults, update `STANDARDS.md` in the workflow directory using the catalog format, including the project catalog line and source column when project standards exist. Otherwise keep the selection for the current task. Ask before switching catalogs or replacing unrelated choices.
