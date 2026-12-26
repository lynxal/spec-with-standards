# Analytics event contracts

- Use stable event names and typed fields where the analytics API supports them. Track an event at the layer that owns its meaning: presentation for interactions, domain for outcomes, and data sources for infrastructure.
- Attach screen lifecycle events to the actual screen lifecycle to avoid duplicate events on recomposition.
- Keep credentials, personal data, and raw payloads out of analytics. Check event names and fields in the project's verification environment before release.
