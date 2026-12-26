# Shared storage and migrations

- Keep storage records distinct from domain entities where their shapes differ. Expose storage through typed mappings and reactive queries rather than exposing generated database types to UI code.
- Version schema changes and test upgrades from supported existing databases. Use transactions where a multi-step change must succeed or fail together.
- Choose a current-value stream for durable state and event delivery for transient updates. Define replay and buffering so subscribers do not miss required updates or handle old events twice.
