---
id: ssu-ny43
status: open
deps: [ssu-dlu4]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 2
assignee: Shane Keulen
parent: ssu-h5je
---
# Status, notices and badges on sth-ui

AgentStatus draws its own dot; Alert, Connecting, Checks, Verdict and Relations wrap or imitate sth-ui pieces.

## Acceptance Criteria

AgentStatus uses sth-ui's Indicator or ThemeIcon, Alert uses sth-ui's Alert, Connecting uses sth-ui's Loader, and Checks, Verdict and Relations use sth-ui's Badge or Pill without custom styles. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.

