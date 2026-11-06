---
id: rd-a3c6
status: closed
deps: [rd-zbu9, rd-21ys]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 0
assignee: Shane Keulen
parent: rd-wrpb
---
# Board UI in FoldKit and sth-ui

Built straight in sth-ui components, no mockups. Columns for the lifecycle; the Ready for you queue first, ordered and grouped by verdict; cards show verdict and reason, round n of 3, which session has it and whether it is working now, what the agents settled, stack and conflict links, untrusted marker, Open on GitHub and Open in sidediff. Both roles on one board. First on shared sample data, then live. Storybook stories with play tests, foldkit story/scene tests.

## Acceptance Criteria

Screenshots at desktop and phone widths shown to Shane; stories for every component and page state; tests pass.


## Notes

**2026-11-06T05:45:22Z**

Board built story-first in sth-ui: 15 component and page story files with play tests (desktop and the Phone story), 100% component coverage, foldkit story tests for update. Screenshots in the end-to-end report.
