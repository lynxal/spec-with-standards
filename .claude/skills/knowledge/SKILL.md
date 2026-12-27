---
name: knowledge
description: Set up, sync, or add to the project's knowledge base of how things work now. Use to save a fact or document, or to turn notes from finished specs and tasks into topics.
---

# Knowledge

Find the workflow directory using [the project layout](../plan-project/references/layout.md). The knowledge base is its `knowledge/` directory. Read [the format](references/format.md) before writing. Pick the action from the request; with no request, list the topics and the pending notes, then stop.

## Where to write

Change the knowledge base only on the main branch, so parallel branches and worktrees never edit it at the same time. Use the remote's default branch, or `main` or `master` if there is no remote. A project without Git counts as the main branch. If the main branch accepts changes only through pull requests, a fresh branch made from it just for the sync also counts.

On any other branch, leave the knowledge base alone: `add` saves a pending note in the current spec or task, and `sync` lists what is pending and explains where to run it.

## Set up

If `knowledge/index.md` is missing, offer to create it from [the index template](assets/index.md) before the first `sync` or `add`. After approval, create it and refresh the project instructions block described in [the project layout](../plan-project/references/layout.md). In a project that already has code, offer one short overview topic written from the current code. Link existing documentation folders instead of copying them. Leave old specs alone unless the user asks for them.

## Sync

1. Find the pending notes in the spec and task files. If there are none, say so and stop.
2. Check each note against the current code and the existing topics. The code wins: correct or drop a note that no longer holds. Send choices to `DECISIONS.md` and terms to the `glossary` skill instead of repeating them here.
3. Show the proposed topic changes and the notes that add nothing, then wait for approval.
4. Write the topics first, then the index, then the status in each spec or task. Approved but unwritten notes stay `pending`, so an interrupted sync can be repeated.
5. Check that index links resolve and descriptions match their topics. Report the files changed and leave them uncommitted unless asked.

## Add

Update the topic that already covers the subject, or create one from [the topic template](assets/topic.md) and link it from the index. Check facts about the project against the code. Show the change and wait for approval. For a document already in the repository, link to it from a topic instead of copying it.
