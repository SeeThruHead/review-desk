---
id: rd-qtkk
status: open
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Herdr host: agents, sessions, delivery

Port prwatch's Herdr host: list agents and panes with working directories and busy state, deliver with herdr agent prompt, start a fresh agent on a worktree when needed. The only module that runs processes. Find the agent on a pull request's branch for author-side delivery.

## Acceptance Criteria

Tests against recorded herdr output; delivery demoed to a scratch Herdr agent in an isolated instance, never Shane's running sessions.

