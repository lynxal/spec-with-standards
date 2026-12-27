---
name: shape-task
description: Create or update a standalone or spec-linked task in tasks/ and TASKS.md. Use for bugs, chores, work from a spec, or ideas to track for later.
---

# Shape Task

1. Find the workflow directory using [the project layout](../plan-project/references/layout.md). Read the request, the task index there, and relevant project files. Reuse the matching task or ask only if more than one task plausibly matches. Use [the task template](../plan-project/assets/task.md).
2. Write the outcome and how to verify it. If the user wants to capture a rough idea, record the open question instead of guessing or starting a spec. A standalone task does not need a spec.
3. If the task belongs to a spec, link to one primary spec and retain its acceptance criteria and standard IDs there. Link back from the spec's `plan.md` or its existing inline plan. Replace a matching checklist item with a plain linked list item and keep its verification notes.
4. Use `inject-standards` in task mode. For standalone work, record the applicable IDs in the task. For linked work, start with the spec's applicable IDs and agreed exceptions; list only task-specific additions in the task. Flag any conflict with the spec.
5. Save the task before linking it from `TASKS.md` or a plan. Use `todo` for new tasks and preserve existing status unless the user asks for a change. Use relative links, repair missing links on retry, and leave an identical task and index unchanged. When marking work `done` in a project with `knowledge/index.md`, add its [knowledge note](../knowledge/references/format.md#notes-from-finished-work) if it is missing. Stop after shaping; in a read-only session present the proposed edits without writing.
