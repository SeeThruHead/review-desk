---
id: rd-ri3d
status: closed
deps: [rd-7bjg]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Pull request relationships and reading order

Computed from forge data without an agent: stacked (base is another open PR's branch), conflicting (GitHub says so, or overlapping changed files), depends on (must merge after). Ready-for-you queue ordered by verdict, then stack order, then age.

## Acceptance Criteria

Pure functions with property tests (ordering is total and stable, stacks never ordered child before parent).


## Notes

**2026-11-06T05:45:22Z**

domain/Relations.ts: stacked, conflicting and stated dependencies; readyOrder by verdict, stack depth, age, with tests including a stacking loop.
