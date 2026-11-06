---
id: rd-21ys
status: open
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Contract and live stream: Effect RPC between server, web and CLI

One shared contract module; RPC over HTTP with a streaming board subscription used by the web UI, the tray and the CLI. Public contract only grows.

## Acceptance Criteria

Contract fixtures decode; stream survives client reconnects without growth (covered by the soak ticket).


## Notes

**2026-11-06T03:21:35Z**

Spike A did not exit on SIGTERM while a browser held the RPC stream open (BunHttpServer waits for open connections). Shutdown must end live streams and exit promptly; the tray's restart depends on it.
