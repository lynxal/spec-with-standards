# Real-time state

- Give the connection one lifecycle owner. Make start and stop safe to repeat, register handlers once, and release handlers and subscriptions when the owner ends.
- Decode messages into typed values at the network boundary. Keep subscriptions and remembered state scoped to the active account or session.
- Bound reconnect backoff and define how state is refreshed after a connection gap. Test duplicate delivery, reconnects, and sign-out while a connection is active.
