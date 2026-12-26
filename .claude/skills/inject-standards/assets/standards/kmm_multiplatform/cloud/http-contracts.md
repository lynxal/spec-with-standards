# Shared HTTP contracts

- Keep request and response DTOs at the service boundary. Use explicit serialization names where wire fields differ; accept absent fields only when the contract allows them.
- Convert DTOs to domain types at the repository or mapping boundary. Map HTTP, timeout, connectivity, and parsing faults to the project's typed errors without swallowing coroutine cancellation.
- Test successful responses, known server errors, and unexpected or incomplete payloads using the project's HTTP test seam.
