# WebSocket Services

Applies to WebSocket servers and clients built on `tungstenite` (directly, through
`tokio-tungstenite`, or through `axum::extract::ws`). Rules marked *(profile choice)* are this
profile's decisions where the sources leave the choice open.

## Handshake

- Production traffic uses `wss://` only (RFC 6455 §10.6; OWASP).
- Authenticate during the HTTP upgrade request, before upgrading, so failures return a normal
  `401`/`403`. Non-browser clients send credentials in a header; browsers send a token as the
  first message. Never put tokens in the URL query (OWASP).
- **Check the `Origin` header yourself.** Neither `axum::extract::ws` nor `tungstenite` checks
  it. Compare it against an explicit allowlist and reject with `403` (RFC 6455 §10.2; OWASP).
  A missing `Origin` (non-browser client) is not a reason to skip authentication.
- Name and version the protocol with a subprotocol, and reject connections that don't
  negotiate one you support.
- Leave `permessage-deflate` compression off unless a benchmark justifies it (OWASP).

## Limits

- **Lower the default size limits.** `tungstenite` defaults to a 64 MiB maximum message and a
  16 MiB maximum frame. Set `max_message_size` and `max_frame_size` to what the protocol
  needs; OWASP suggests 64 KB or less for typical messages (RFC 6455 §10.4).
- Rate limit incoming messages per connection, and cap connections per user and in total
  (OWASP).
- Every write has a timeout. A peer that stops reading must not block a sender forever.
- Slow consumers: give each connection a small bounded send queue. When it's full, close the
  connection with code 1008 instead of blocking or buffering without limit. *(profile choice)*

## Connection lifecycle

- Split the socket into a sink and a stream (`StreamExt::split`). Exactly one task reads and one
  task writes; others send to the writer through a channel. *(profile choice)*
- Keep reading at all times. Ping, pong and close frames are processed while reading.
- Detect dead peers with periodic pings and a timeout on the expected pong or on read
  inactivity (RFC 6455 §5.5.2; OWASP heartbeat).
- Each connection runs under a child `CancellationToken`. Server shutdown cancels it, and the
  connection closes with code 1001 (see concurrency/task-lifecycle).
- Long-lived connections re-check credentials and close with 1008 when they expire or are
  revoked. Keep a registry from identity to connections so logout closes all of them (OWASP).

## Messages and close codes

- Treat every message as untrusted: decode into typed structs, validate, reject unknown types,
  and authorize every action (RFC 6455 §10.7; OWASP).
- Close codes follow RFC 6455 §7.4 and the IANA registry:
  - 1000 normal
  - 1001 going away
  - 1003 or 1007 bad data
  - 1008 policy violation
  - 1009 too big
  - 1011 internal error
  - 1013 try again later

  Application codes use 4000–4999. Close reasons are short constants with no secrets.
- Log connect and disconnect (identity, remote address, origin, close code), auth failures and
  limit violations. Never log message contents or tokens (OWASP).
- Tests use a real listener on `127.0.0.1:0`. Cover these cases:
  - rejected origin
  - bad credentials
  - oversized message
  - message flood
  - slow reader
  - shutdown sending code 1001

Sources: https://www.rfc-editor.org/rfc/rfc6455,
https://www.iana.org/assignments/websocket/websocket.xhtml#close-code-number,
https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html,
https://docs.rs/tungstenite/latest/tungstenite/protocol/struct.WebSocketConfig.html,
https://docs.rs/axum/latest/axum/extract/ws/index.html
