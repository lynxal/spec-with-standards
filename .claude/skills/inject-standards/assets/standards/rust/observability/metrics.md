# Metrics and Distributed Tracing

## Rules

- Use OpenTelemetry (`opentelemetry` and `opentelemetry-otlp`, bridged from `tracing` with
  `tracing-opentelemetry`) or Prometheus, one choice per service. *(profile choice)*
- Instrument at boundaries: incoming requests, outgoing calls, queue consumers, and database
  access, not inside every function.
- Services expose the RED metrics (rate, errors, duration) for each endpoint. Resources (pools,
  queues, worker sets) expose the USE metrics (utilization, saturation, errors).
- Labels have low, bounded cardinality: route templates, status classes, operation names. Never
  user IDs, device IDs, raw paths or error messages.
- Durations are histograms in seconds. Counters end in `_total`. Follow the naming conventions
  of the backend you use.
- Propagate trace context (W3C `traceparent`) on outgoing HTTP and gRPC calls, and include the
  trace ID in log events, so logs and traces join up.
- Serve metrics and profiling endpoints on an internal listener, never on the public port.
- Metric collection must not block or fail requests. If the exporter is down, drop data rather
  than slow the service.

Sources: https://opentelemetry.io/docs/languages/rust/,
https://opentelemetry.io/docs/specs/semconv/general/metrics/,
https://docs.rs/tracing-opentelemetry, https://prometheus.io/docs/practices/naming/,
https://prometheus.io/docs/practices/instrumentation/, https://www.w3.org/TR/trace-context/,
https://sre.google/sre-book/monitoring-distributed-systems/
