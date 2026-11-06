---
id: rd-03jo
status: open
deps: [rd-21ys]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Triage verdicts from the reviewing agent

A command the reviewing agent runs to report its verdict to the desk: needs your architectural eye / worth a real look / probably safe, skim it, with a one-line reason and the threads it settled. Stored and shown; re-reported verdicts replace the old one.

## Acceptance Criteria

Command decodes input with Schema and rejects bad input with an actionable message; verdict shows on the card.

