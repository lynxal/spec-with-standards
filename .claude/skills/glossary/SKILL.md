---
name: glossary
description: Add or update an agreed project term in GLOSSARY.md. Use for definitions, preferred names, and aliases.
---

# Glossary

1. Find the workflow directory using [the project layout](../plan-project/references/layout.md). Read its `GLOSSARY.md` if present. Match the term against existing names and aliases, ignoring case and surrounding whitespace. Preserve the entry format.
2. If more than one entry matches, or the definition would change without a clear decision, ask a focused question. Never silently merge distinct concepts.
3. For a new file, start with `# Glossary`. For new entries use `## Term`, a short definition, and an optional `Aliases:` line unless the existing file uses another format. For a match, change only the requested entry; preserve spelling, aliases, and links unless the user agreed to change them.
4. Re-read before writing. Skip an identical update. Verify that the term resolves to one entry and report the change.

If a repeat request uses an alias as its term, update the canonical entry without adding a heading for the alias.
