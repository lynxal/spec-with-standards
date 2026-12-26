# Binary message handling

- Decode binary messages at a dedicated boundary. Check lengths and offsets before reading a field, and reject incomplete or malformed messages instead of assuming optional fields are present.
- Document byte order, ownership, and message framing. Compare byte arrays by content when they form part of equality, and avoid retaining mutable input across asynchronous work.
- Test representative messages, truncation, and unexpected frames with protocol fixtures.
