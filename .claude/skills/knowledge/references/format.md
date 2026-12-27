# Knowledge format

The knowledge base follows [Open Knowledge Format](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 0.3: a directory of Markdown files that people and agents can read without tools.

## What belongs here

| Place | Holds |
| --- | --- |
| Spec or task | What was planned to change. Stays as history. |
| Decision | What was chosen and why. |
| Glossary | What a term means. |
| Knowledge | How things work now, lessons learned, and reference notes. |

Save what would take real effort to find out again. Skip anything that is easy to read from the code. Describe what exists; leave planned or missing features to specs and tasks. Never save passwords, tokens, keys, or personal data; name where they are kept instead.

## Files

- `index.md` lists every topic. The name is lowercase because the format reserves it. Its frontmatter holds `okf_version`, `title`, and `description`; keep any other keys already there.
- Every other `.md` file is one topic about one subject. Use a short lowercase name such as `order-retries.md`. Split a topic when it covers two subjects.
- Do not use the name `log.md`, which the format also reserves. Git keeps the history.
- Add subdirectories only when the index becomes hard to scan. A subdirectory's own `index.md` has no frontmatter.

Topic frontmatter:

- `type` is required. Prefer `Overview`, `Component`, `Integration`, `Lesson`, `Runbook`, or `Reference`; use another short name if none fits.
- `title` and `description` are expected. Write the description so an agent can decide whether to open the file: "Which exchange errors are retried, and how often" is better than "About retries". Repeat it in the index.
- `sources` lists what the topic came from. Use a full URL for web pages. Describe repository files and specs in words, such as `repository file src/exchange/retry.rs`, because a path here must stay inside the knowledge base.

When something changes, edit its topic in place. When a topic no longer applies, propose deleting it and its index entry, and fix links to it.

## Notes from finished work

A note keeps what was learned next to the work, in the `spec.md` of the feature. For a single-file spec use that file; for a task without a spec use the task file. When tasks of one spec are built on separate branches, use each task's own file so the branches do not conflict. Add the section when the work is finished:

```markdown
## Knowledge

Status: pending

- Order retries live in the exchange adapter, not the engine.
```

- `pending`: waiting for a sync.
- `added`: now in the knowledge base. Replace the notes with links to the topics.
- `nothing to add`: the work taught nothing worth keeping.

Only a status line inside a `## Knowledge` section counts. If later work on the same spec teaches something new, add the new note and set the status back to `pending`. A missing section means the work is unfinished or older than the knowledge base, so it is not pending.

A note on the main branch belongs to merged work. Until it is synced, use it as a hint that is newer than the topics.
