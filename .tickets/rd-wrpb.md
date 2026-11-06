---
id: rd-wrpb
status: closed
deps: []
links: []
created: 2026-11-06T03:18:31Z
type: epic
priority: 0
assignee: Shane Keulen
---
# Review Desk v1: agentic code review desk that replaces prwatch

Agents do the first review rounds with each other over GitHub; Shane gets a triaged, ordered queue of what is ready for him. Bun + Effect v4 server, FoldKit + sth-ui web UI, Rust tray. Works with peers running prwatch, Review Desk or nothing. Uses Claude Code sessions in Herdr (Claude subscription), never API tokens. Brief: ~/tmp/investigations/review-desk/kickoff.md plus the decisions in the architecture doc.


## Notes

**2026-11-06T16:31:40Z**

All tickets closed: spikes and decision, skeleton, UI, server, tray, e2e on GitHub and Gitea, 8 h memory soak (flat), branch CI, and the switch from prwatch on the Mac mini.
