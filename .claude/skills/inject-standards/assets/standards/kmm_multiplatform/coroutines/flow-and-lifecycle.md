# Flows and coroutine lifetimes

- Use a suspending function for a one-shot operation and a `Flow` for values that change over time. Use `StateFlow` for state with a current value and choose event replay deliberately to avoid replaying stale navigation or actions.
- Run work in a scope owned by the component or operation that should keep it alive. Cancel and release jobs when that owner ends. Inject dispatchers for blocking or platform-specific work and test them under a deterministic scheduler.
- Preserve cancellation when mapping exceptions or retrying. Bound retries and serialize access when the underlying resource cannot handle concurrent operations.
