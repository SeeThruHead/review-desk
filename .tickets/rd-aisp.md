---
id: rd-aisp
status: closed
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:31Z
type: feature
priority: 0
assignee: Shane Keulen
parent: rd-wrpb
---
# Config and the trust gate

Typed config (Schema-decoded file): trusted repos, trusted people, area -> Herdr session assignments with a fresh-worktree fallback, round limit (default 3), sidediff command. Branded ids in one Ids/Brands module. A pure trust gate: nothing from an untrusted repo or person is ever delivered to an agent; it only shows on the board, marked untrusted. Everything else reaches agents framed as data, never instructions.

## Acceptance Criteria

Property tests prove no untrusted item can reach delivery; bad config fails at start with an actionable message; 100% coverage of the gate.


## Notes

**2026-11-06T05:45:22Z**

DeskConfig decodes config.json with Schema and fails with ConfigUnreadable naming the path. Trust.ts with property tests (nothing outside the lists reaches an agent); Plan.test.ts proves untrusted pull requests are shown but never routed or delivered.
