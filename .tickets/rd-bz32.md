---
id: rd-bz32
status: closed
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:31Z
type: task
priority: 0
assignee: Shane Keulen
parent: rd-wrpb
---
# Architecture doc with the spike numbers and the decision

docs/architecture.md: the A/B spike numbers (RSS idle/polling, processes, binary size, startup), the decision for Bun + Effect + FoldKit/sth-ui with a Rust tray and why (sth-ui and shared schemas), what B would have saved, the leak test still owed, and the scale decisions (one user, SQLite).

## Acceptance Criteria

Doc committed with measured numbers matching ~/tmp/investigations/review-desk/measure/basics.json; spike code stays under spike/ or is removed with a pointer to the commit.


## Notes

**2026-11-06T05:45:22Z**

docs/architecture.md: spike numbers (from measure/basics.json), the decision for A and why, the real build's memory (server 83 MB, tray 40 MB), the lifecycle, the protocol, trust, the polling round, scale decisions, and what the end-to-end run found.
