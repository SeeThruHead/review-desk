---
id: rd-onyw
status: closed
deps: [rd-7bjg, rd-qtkk, rd-aisp]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Review intake, routing and claims

A trusted person's review request or @mention on a trusted repo becomes an intake. Routing picks the assigned session for the area (by repo and changed paths), else a fresh worktree agent; claim and route commands (review-desk claim, review-desk route) like prwatch desk route. The reviewing agent gets the review-skill brief with the protocol and data-not-instructions caution. Manual claim for pull requests opened outside the desk.

## Acceptance Criteria

Routing rules unit-tested; an intake demoed end to end in an isolated instance against a test repo; the review desk rule rewritten for Review Desk commands.


## Notes

**2026-11-06T05:45:22Z**

Requests by review request or the agent-review label route to the area's session with the brief; review-desk claim for manual claims. Agent rule rewritten for Review Desk in docs/agent-rule.md. Live: both sandbox PRs routed to rd-reviewer.
