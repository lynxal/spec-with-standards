# Source sets and platform adapters

- Keep shared behavior and public interfaces in `commonMain`. Isolate SDKs, native APIs, and host configuration in platform source sets or adapter modules.
- Use `expect`/`actual` for small platform differences and keep the expected API narrow. Prefer an injected interface when there are several implementations or when tests need a fake.
- Verify that every supported target has a working implementation. Make an intentionally unsupported capability explicit instead of returning success from a stub.
