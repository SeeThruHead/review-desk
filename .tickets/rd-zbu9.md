---
id: rd-zbu9
status: closed
deps: [rd-ojj7, rd-js1x]
links: []
created: 2026-11-06T03:18:31Z
type: feature
priority: 0
assignee: Shane Keulen
parent: rd-wrpb
---
# Pull request lifecycle state model

Pure state model for both roles (my PR, PR I review): waiting for review, requested, agent reviewing, agents talking (round n of limit, whose turn), ready for you (settled: every agent thread fixed, answered or dropped, or limit reached), human reviewed, merged. Derived from GitHub facts plus desk records (claims, protocol markers, triage).

## Acceptance Criteria

Story-style tests for every transition, including peers without Review Desk and human comments interleaved; ready-for-you never reached while an agent thread is open under the limit.


## Notes

**2026-11-06T05:45:22Z**

domain/Lifecycle.ts: every stage, both roles, peers without markers, human comments interleaved, the round limit. 100% coverage.
