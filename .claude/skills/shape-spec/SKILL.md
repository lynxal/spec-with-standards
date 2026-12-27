---
name: shape-spec
description: Turn a small feature idea into a short, reviewable spec that uses applicable stack, shared, and project standards.
---

# Shape Spec

1. Start with the request and any answers the user already gave. Find the workflow directory using [the project layout](../plan-project/references/layout.md). Read relevant instructions, project docs, and tasks. Look for similar behavior in the code and check supplied visuals and relevant design files.
   - If the workflow directory has `knowledge/index.md`, read it, open the relevant topics, and read pending notes in [other finished work](../knowledge/references/format.md#notes-from-finished-work). On the main branch, offer once to sync pending notes with the `knowledge` skill, then continue with the spec whatever the answer.
2. Use `inject-standards` in task mode to load applicable standards from the project's selection or the IDs the user provides. This includes project standards (`project/...`) alongside shared ones. Record only the IDs you used; flag conflicts that affect the spec.
3. Go straight to the draft if the request and project context settle the work. Follow existing conventions or state a safe, reversible default. Ask a focused question only if an unresolved choice materially changes behavior, scope, or acceptance criteria and neither evidence nor a safe default settles it. Skip routine questions about similar code, product context, or confirming applicable standards.
   - Ask for a screenshot, mockup, or design link when the layout, visual state, or fidelity matters to acceptance and the available references do not settle it. Name the specific screen or state you need. If no visual exists, ask for the missing design decision in words. Skip the visual question when existing UI patterns or supplied references are enough.
4. Within the workflow directory, use `specs/<slug>/spec.md` for the goal, scope, acceptance criteria, and standard IDs, and `specs/<slug>/plan.md` for the implementation checklist. Use the [spec](assets/spec.md) and [plan](assets/plan.md) templates. Link useful visuals and references from the spec; add `references.md` only when there is enough material to keep separately.
   - Reuse the existing spec for the same work, and respect any explicit path or project layout. Preserve an existing single-file spec's inline plan. If a folder already exists for the feature, complete what's missing there rather than creating a duplicate.
   - If the request came from an existing task or the user wants a separately tracked task, use `shape-task` to link it to the spec and plan.
5. Present the spec for review and stop before implementation. In a read-only or plan session, present the draft in chat and preserve it in the repository when the user authorizes a write-enabled step.
