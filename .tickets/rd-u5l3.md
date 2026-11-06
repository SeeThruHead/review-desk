---
id: rd-u5l3
status: open
deps: [rd-7bjg, rd-qtkk, rd-aisp, rd-js1x]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Author-side delivery: reviews, comments and CI to the branch's agent

prwatch parity: new reviews, comments, threads and CI results on my pull requests go to the agent working on that branch, through the trust gate and the round limit, with the message text from prwatch's Message.ts improved.

## Acceptance Criteria

Every change kind delivered once; untrusted and over-limit items not delivered and shown on the board instead.

