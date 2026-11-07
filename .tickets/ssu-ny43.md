---
id: ssu-ny43
status: in_progress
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

AgentStatus uses sth-ui's Indicator or ThemeIcon, Alert uses sth-ui's Alert, Connecting uses sth-ui's Loader, and Checks, Verdict and Relations use sth-ui's Badge or Pill without custom styles. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T08:01:02Z**

Alert already moved to sth-ui's Alert in ssu-r6ha (70d4eca). Connecting already uses ui.Loader; Checks and Verdict already plain ui.Badge with no styles of their own.
