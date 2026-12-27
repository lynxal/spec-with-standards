# Update the knowledge base on the main branch

## Decision

Finished work leaves a note in its own spec or task file. The `knowledge` skill turns pending notes into topics later, on the main branch, after the user approves. The agent suggests this in a local session; nothing runs on a server.

## Rationale

Features are often built at the same time in separate worktrees. If each one edited the knowledge base, the shared index and topics would conflict. Each feature has its own spec file, so notes merge cleanly, and the update describes the combined code. The knowledge base can be slightly behind until the next sync, so `shape-spec` also reads pending notes.
