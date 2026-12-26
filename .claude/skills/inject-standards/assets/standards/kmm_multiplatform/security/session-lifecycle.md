# Authentication and session lifecycle

- Keep public authentication and refresh requests separate from the authenticated request path so they cannot recurse into token refresh.
- Centralize token storage and refresh state. Use platform-protected storage, avoid logging tokens, and prevent concurrent refreshes from publishing stale credentials.
- On sign-out or account switch, stop authenticated work and clear user-scoped caches and subscriptions before exposing the next session.
