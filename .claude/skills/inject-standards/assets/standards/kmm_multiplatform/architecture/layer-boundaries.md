# Layer boundaries

- Keep UI state and actions at the presentation layer. Use cases coordinate business operations through repositories; repositories own data access and map between domain types and transport or storage types.
- Depend on interfaces at data-source boundaries when they let shared code use different platform adapters or tests use fakes. Keep dependency direction toward the domain and avoid exposing framework, database, or network types to the UI.
- Inject the dispatchers, scopes, and other dependencies that a component needs. Keep their lifetimes and qualifiers in the composition root rather than creating hidden scopes in a repository.
