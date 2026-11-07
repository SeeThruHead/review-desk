---
id: ssu-vulm
status: open
deps: [ssu-dlu4]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 2
assignee: Shane Keulen
parent: ssu-h5je
---
# Page layout on sth-ui

DeskLayout builds its own grid and sticky sidebar; DeskHeader and ReadyQueue sit in it.

## Acceptance Criteria

DeskLayout uses sth-ui's AppShell, Grid or SimpleGrid; Ready for you stays a fixed-width sidebar that does not change size, and moves above the list under 900 px as today. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.

