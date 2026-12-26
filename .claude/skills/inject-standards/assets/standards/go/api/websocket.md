# WebSocket Services

Applies to WebSocket servers and clients. Builds on api/http-services (the handshake is an HTTP
request) and security/secure-coding. Rules marked *(profile choice)* are this profile's decisions
where the sources leave the choice open.

## Library

- Use `github.com/coder/websocket`. `nhooyr.io/websocket` is the same library under its old
  import path; its last release was v1.8.17 (Aug 2024). Move to the new path — Coder kept the API
  and changed only the import path.
- Don't use `golang.org/x/net/websocket`; its own docs point to more actively maintained
  packages.
- One WebSocket library per module. *(profile choice)*

## Handshake

- Production traffic uses `wss://` only. TLS settings follow security/crypto-and-secrets.
- Authenticate the handshake **before** `websocket.Accept`, so failures return a normal HTTP
  `401`/`403`. Any HTTP mechanism works (header token, mTLS, cookie).
- Non-browser clients send credentials in a handshake header (`DialOptions.HTTPHeader`).
  Browsers can't set headers, so they send the token as the first message (see Sessions).
  Never put tokens in the URL query; it ends up in access logs.
- Origin: `Accept` rejects cross-origin browser requests by default. Allow extra origins only
  through an explicit `OriginPatterns` list. Never use `"*"` or `InsecureSkipVerify: true`.
  A request with no `Origin` header (non-browser clients) passes this check, so the Origin
  check never replaces authentication.
- Cookie-authenticated browser endpoints also use `SameSite=Lax` or `Strict` cookies, and a CSRF
  token if the app already has one.
- Name and version the protocol with a subprotocol (`Subprotocols: []string{"example.v1"}`).
  After `Accept`, close with `StatusPolicyViolation` if `c.Subprotocol()` is not one you
  support.
- Leave compression off (the library default). Enable it only after a benchmark, and never for
  messages that mix secrets with attacker-controlled data.

## Connection lifecycle

```go
func (s *Server) handleWS(w http.ResponseWriter, r *http.Request) {
	id, err := s.auth.Authenticate(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	c, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		Subprotocols:   []string{"example.v1"},
		OriginPatterns: s.cfg.AllowedOrigins,
	})
	if err != nil {
		return // Accept has already written the HTTP error response.
	}
	defer c.CloseNow()

	if c.Subprotocol() != "example.v1" {
		c.Close(websocket.StatusPolicyViolation, "unsupported subprotocol")
		return
	}
	c.SetReadLimit(64 << 10)

	// Not r.Context(): after Accept the connection is hijacked. s.connCtx is
	// cancelled from http.Server.RegisterOnShutdown.
	ctx, cancel := context.WithCancel(s.connCtx)
	defer cancel()

	err = s.serve(ctx, id, c)
	// ...log the outcome with websocket.CloseStatus(err)
}
```

- `defer c.CloseNow()` right after a successful `Accept` or `Dial`, so every path releases the
  connection. Call `c.Close(code, reason)` for an orderly close handshake.
- Don't use `r.Context()` for the connection's lifetime. Give each connection its own context,
  cancelled when the session ends or the server shuts down.
- `http.Server.Shutdown` neither closes nor waits for WebSocket connections. Register a
  function with `RegisterOnShutdown` that tells connections to close (`StatusGoingAway`), and
  wait for their goroutines before the process exits (see concurrency/goroutine-lifecycle).
- Any error from a `Conn` method closes the connection, **including an expired context**. So a
  context deadline on `Read` works as an idle timeout. Don't use short deadlines to poll.

## Reading and writing

- Exactly one goroutine reads (`Read`/`Reader`). Writes may come from several goroutines, but
  only one `Writer` can be open at a time.
- Always keep a read going; control frames (ping, pong, close) are handled only while reading.
  If the peer should send no data, call `c.CloseRead(ctx)`.
- `c.Ping` needs that concurrent reader, because the pong arrives through it.
- Read every `Reader` to EOF, and close every `Writer`, or the connection hangs.
- Set the message size limit explicitly with `SetReadLimit` (library default 32 KiB; OWASP
  suggests 64 KB or less). Never set `-1` on a connection that reads messages into memory.
- `websocket.NetConn` (tunnelling a byte stream) turns the read limit off, because reads stream
  into the caller's buffer. The protocol running inside the tunnel must apply its own limits.
- Put a timeout on every write (`context.WithTimeout` around `Write`). A peer that stops
  reading must not block a sender forever.
- Slow consumers: give each connection a small buffered send queue. When the queue is full,
  close that connection with `StatusPolicyViolation` instead of blocking the producer or
  growing memory. This follows the library's chat example.
- Text messages must be valid UTF-8; use `MessageBinary` for anything else.

## Liveness

- Detect dead peers in one of two ways. Either rely on TCP keepalive (the library says this is
  enough for most cases), or call `c.Ping` with a timeout on a fixed interval. Use `Ping` when
  traffic passes through proxies or the application must notice a dead peer quickly.
- Proxies and load balancers in front of the service must support the HTTP/1.1 upgrade, and
  their idle timeout must be longer than the ping interval.

## Messages

- Treat every message as untrusted input: decode into a typed struct, validate it, and reject
  unknown message types (see security/secure-coding).
- Authorize every action a message requests. An open connection is not permission for
  everything.
- Messages that trigger state changes carry a nonce or timestamp. The server rejects messages
  it has already seen, so they can't be replayed.
- Rate limit incoming messages per connection (the library examples use `golang.org/x/time/rate`).
  Cap open connections per user (or per IP when there's no identity) and in total.

## Sessions

- Browser clients that authenticate with a first message: until that message is validated,
  accept nothing else and send no protected data. Put a deadline on it, and close with
  `StatusPolicyViolation` on failure or timeout.
- Long-lived connections must not outlive their credentials. Check expiry and revocation while
  the connection is open, and close with `StatusPolicyViolation` when they're no longer valid.
- Keep a registry from identity to open connections, so logout or revocation can close all of
  them at once.
- Tunnelling another service (SSH, VNC) over WebSocket needs its own authentication and access
  control inside the tunnel, on top of the WebSocket layer.

## Close codes

- Use the codes from RFC 6455 section 7.4 and the IANA registry:

  | Situation | Code |
  |---|---|
  | normal end | `StatusNormalClosure` (1000) |
  | server shutdown | `StatusGoingAway` (1001) |
  | bad or unsupported data | `StatusUnsupportedData` (1003) / `StatusInvalidFramePayloadData` (1007) |
  | auth, policy, rate or slow-consumer violation | `StatusPolicyViolation` (1008) |
  | message too large | `StatusMessageTooBig` (1009) — set by the library |
  | server bug | `StatusInternalError` (1011) |
  | overloaded, retry later | `StatusTryAgainLater` (1013) |

- Application-specific codes use 4000–4999. Document them with the protocol.
- Reasons are short constant strings (max 125 bytes) with no secrets, IDs or error details.
- Read the peer's code with `websocket.CloseStatus(err)`.

## Logging and testing

- Log connect and disconnect (identity, remote address, origin, close code, duration), auth
  failures, and limit violations. Never log message contents, tokens or session IDs
  (see observability/logging).
- Test against a real `httptest.Server`; the library has no in-memory test pipe yet. Cover:
  - rejected origin
  - missing or bad credentials
  - oversized message
  - message flood
  - slow reader
  - credential expiry while connected
  - server shutdown closing connections with 1001

Sources: https://www.rfc-editor.org/rfc/rfc6455 (sections 5.5, 7.4, 10.2, 10.4–10.7),
https://www.iana.org/assignments/websocket/websocket.xhtml#close-code-number,
https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html,
https://pkg.go.dev/github.com/coder/websocket, https://coder.com/blog/websocket,
https://github.com/coder/websocket/blob/master/internal/examples/chat/chat.go,
https://pkg.go.dev/golang.org/x/net/websocket, https://pkg.go.dev/net/http#Server.Shutdown,
https://pkg.go.dev/net/http#Hijacker
