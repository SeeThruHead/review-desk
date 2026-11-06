---
id: rd-u0ap
status: open
deps: [rd-21ys]
links: []
created: 2026-11-06T03:18:33Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Rust tray

tray-icon crate, macOS and Linux. Starts and supervises the server binary, shows the ready-for-you count and whether agents are working, opens the web UI, Quit. Accessory activation policy so there is no Dock icon. Subscribes to the RPC stream.

## Acceptance Criteria

Runs on the mini with no Dock icon; restarts a killed server; count matches the board.

