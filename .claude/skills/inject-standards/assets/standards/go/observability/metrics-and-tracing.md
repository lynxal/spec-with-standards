# Metrics, Tracing and Profiling Endpoints

## Rules

- Pick one stack per project and record it in the tech stack: OpenTelemetry Go SDK (traces +
  metrics), or the Prometheus client (metrics only).
- Instrument at the boundaries with existing instrumentation (`otelhttp`, `otelgrpc`, database
  instrumentation) rather than hand-written spans everywhere.
- Every inbound endpoint and outbound dependency gets rate, errors and duration (a histogram).
  Resources (pools, queues, workers) get utilization and saturation.
- Export Go runtime metrics (`runtime/metrics`, or the collector your stack provides).
- Labels have low cardinality: never user IDs, device IDs, request IDs, raw URLs or error
  strings as label values.
- Trace context flows through `ctx`. Logs include `trace_id` and `span_id` so they link to traces.
- Metric names follow the chosen stack's conventions (OpenTelemetry semantic conventions or
  Prometheus naming: `_total`, `_seconds`, `_bytes`).

## Exposure

- Metrics and health endpoints are served on an internal listener or behind authentication,
  never on the public API port without protection.
- `net/http/pprof` registers handlers on `http.DefaultServeMux` when imported. Never serve
  `DefaultServeMux` publicly. Mount pprof handlers on a separate mux bound to `127.0.0.1` or an
  authenticated admin listener, and only when needed.
- For hard-to-reproduce latency problems, the runtime trace flight recorder
  (`runtime/trace.FlightRecorder`, Go 1.25) can capture the last few seconds on demand.

Sources: https://opentelemetry.io/docs/languages/go/, https://pkg.go.dev/runtime/metrics,
https://pkg.go.dev/net/http/pprof, https://prometheus.io/docs/practices/naming/,
https://go.dev/doc/diagnostics
