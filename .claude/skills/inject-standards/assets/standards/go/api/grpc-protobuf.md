# gRPC and Protocol Buffers

## Schema style

- Files `lower_snake_case.proto`, in a versioned package: `org.service.v1`.
- Messages and services `PascalCase`; fields `lower_snake_case`; enum values
  `UPPER_SNAKE_CASE` prefixed with the enum name, and the zero value is
  `<ENUM>_UNSPECIFIED = 0`.
- Each RPC has its own request and response messages (`GetDeviceRequest`,
  `GetDeviceResponse`). Don't reuse messages across RPCs or use `google.protobuf.Empty` — you
  can't add fields later.
- Use `optional` on scalar fields when "not set" differs from the zero value.
- Resource-oriented methods and naming follow Google AIP (Get/List/Create/Update/Delete,
  `page_token` pagination, field masks for partial updates).

## Compatibility

- Never reuse or renumber a field number. Mark deleted fields and names `reserved`.
- Never change a field's type or move it in or out of a `oneof`.
- Add new fields; never repurpose existing ones.
- CI runs `buf lint` and `buf breaking` against the main branch.
- Generated code is never edited by hand. Regenerate with a pinned generator version and check
  in CI that it's up to date.

## Go implementation

- Return errors with `status.Error(codes.X, msg)`; pick codes carefully (`NotFound`,
  `InvalidArgument`, `FailedPrecondition`, `Unavailable` for retryable failures). Use
  `errdetails` for structured detail. Never put internal error text in the message.
- Every client call has a deadline. Servers pass the incoming ctx to everything they call.
- Logging, metrics, auth and panic recovery are interceptors, not per-handler code.
- Use the generated getters (`req.GetName()`) — they're nil-safe.
- Production servers use TLS (mTLS for service-to-service); no `insecure.NewCredentials()`
  outside tests and local development.

Sources: https://protobuf.dev/programming-guides/style/,
https://protobuf.dev/best-practices/dos-donts/, https://google.aip.dev/,
https://grpc.io/docs/guides/, https://buf.build/docs/breaking/
