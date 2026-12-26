# UI state and navigation

- Expose immutable screen state from its state holder and send user interactions back as actions. Keep shared composables independent of networking, persistence, and platform navigation.
- Represent loading, failure, and content states explicitly where they affect behavior. Distinguish durable screen state from one-off effects.
- Use typed route arguments with the project's navigation framework. Pass identifiers or small values, and guard against duplicate navigation triggered by rapid input.
