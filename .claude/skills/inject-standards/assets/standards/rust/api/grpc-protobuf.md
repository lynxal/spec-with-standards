# gRPC and Protocol Buffers

Baseline: `tonic` with `prost`, code generated in `build.rs` with `tonic-build`. *(profile choice)*

## Protobuf schema

- Follow the protobuf style guide:
  - `lower_snake_case.proto` files and field names
  - `PascalCase` messages and services
  - `UPPER_SNAKE_CASE` enum values, prefixed with the enum name
  - zero value `<ENUM>_UNSPECIFIED = 0`
- Each RPC has its own request and response messages, even if they look the same today.
- Never reuse or renumber a field number or name. Mark removed fields `reserved`.
- `buf lint` and `buf breaking` run in CI against the main branch.
- Package names include a version: `example.devices.v1`.

## Server and client

- Return the right `tonic::Status` code (follow the gRPC status code guide):
  - `InvalidArgument` for bad input
  - `NotFound`
  - `AlreadyExists`
  - `PermissionDenied` vs `Unauthenticated`
  - `Unavailable` for retryable failures
  - `Internal` only for bugs
- Status messages never contain internal details.
- Every client call has a deadline (`Request::set_timeout` or a channel-level timeout). Servers
  respect cancellation when the client gives up.
- Authentication and logging live in interceptors or tower layers, not in each handler.
- TLS is on for every non-local connection (see security/crypto-and-secrets).
- Generated code is never edited; regenerate it from the `.proto` files.

Sources: https://protobuf.dev/programming-guides/style/,
https://protobuf.dev/best-practices/dos-donts/, https://grpc.io/docs/guides/status-codes/,
https://grpc.io/docs/guides/deadlines/, https://buf.build/docs/breaking/,
https://docs.rs/tonic/latest/tonic/
