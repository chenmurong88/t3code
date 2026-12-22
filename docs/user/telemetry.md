# Product usage data and diagnostics

This build is permanently locked to **Off** and sends no product usage events, automatic error
reports, crash counts, or performance summaries. The server creates no install identifier, reads
no provider sign-in files for identity, and contacts no analytics or ingest endpoint. The web and
desktop clients create no analytics device identifier and attach no client analytics parameters to
WebSocket connections.

## Relay connection diagnostics

This build sends no relay connection traces from the server, desktop app, or the web app it
serves.

## Agent feedback

Agent feedback lets agents draft reports about T3 Code issues or missing capabilities. Reports can
still be reviewed and saved locally on your machine (`t3 feedback list [--json]`), but this build
never transmits them to T3 or any third party; approved report cards settle as not sent.

## Mobile app diagnostics

The upstream iOS and Android apps have their own separate crash-reporting and connection-trace
switches under **Settings → About T3 Code → Diagnostics**. This fork's server does not receive or
forward mobile reports, and server settings do not control upstream mobile builds.

## Agent activity for mobile notifications

**Settings → Sharing & access → Publish agent activity** sends project and thread titles, model
names, and turn status to the T3 Connect relay for
[mobile notifications and live activities](./mobile-notifications.md). This is not telemetry, and
turning telemetry off does not disable it. Turn it off on the host if you don't want it.

## Export diagnostics to your own OpenTelemetry receiver

To send traces, metrics, or logs to an OpenTelemetry receiver that you run, open
**Settings → Maintenance → Diagnostics** (per environment), enter OTLP HTTP endpoints (for example
`http://localhost:4318/v1/traces`), save, and restart the server. Use **Test** to check the
connection.

`T3CODE_OTLP_*_URL` and the standard `OTEL_EXPORTER_OTLP_*` variables override saved settings. For
auth and protobuf, use `T3CODE_OTLP_HEADERS` / `T3CODE_OTLP_PROTOCOL=http/protobuf` or the standard
`OTEL_EXPORTER_OTLP_*` equivalents.

Saved endpoints are sent without headers. For a receiver that needs auth headers, set its endpoint
with `T3CODE_OTLP_*_URL` plus `T3CODE_OTLP_HEADERS`, or with `OTEL_EXPORTER_OTLP_ENDPOINT` /
`OTEL_EXPORTER_OTLP_<SIGNAL>_ENDPOINT` plus the matching `OTEL_EXPORTER_OTLP_[<SIGNAL>_]HEADERS`.
