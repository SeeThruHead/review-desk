---
id: ssu-r6ha
status: open
deps: [ssu-dlu4]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 1
assignee: Shane Keulen
parent: ssu-h5je
---
# Theme tokens instead of fixed colours

18 light-dark(#hex) values in AgentStatus, Alert, PullRow, Section, Settled and ThreadBoard bypass sth-ui's theme.

## Acceptance Criteria

No fixed colour values left in src/components or src/theme; every colour, border and background comes from sth-ui's theme tokens, so light and dark follow the theme. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.

