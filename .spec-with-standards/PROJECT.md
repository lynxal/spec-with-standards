# Spec with Standards

## Purpose

Help developers shape and build small changes with relevant coding standards, using the same short skills in Claude Code and OpenCode.

## Scope

- Keep the project definition, milestones, glossary, decisions, tasks, and specs in `.spec-with-standards/`.
- Use a shared catalog where a project can combine any number of profiles and individual standards without copying rule text.
- Capture standalone or spec-linked tasks with a clear outcome and a way to verify it.
- Shape a small feature into a reviewable spec and record the IDs of the standards it relies on.
- Offer an optional knowledge base for one project, kept current from finished work. Leave memory shared across projects to other tools.
- Defer automatic standards discovery. Keep catalog maintenance in the refresh workflow.

## Stack

Markdown Agent Skills, a JSON catalog, and Git for local version control and catalog content hashes.
