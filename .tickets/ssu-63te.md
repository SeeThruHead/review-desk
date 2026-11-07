---
id: ssu-63te
status: in_progress
deps: [ssu-vulm, ssu-wy0c, ssu-h2zt, ssu-agqq, ssu-ny43]
links: []
created: 2026-11-07T07:32:46Z
type: task
priority: 3
assignee: Shane Keulen
parent: ssu-h5je
---
# Whole page on sth-ui, checked against main

## Acceptance Criteria

Every board state (Busy, a row open, Quiet, Connecting, desk stopped, sidediff fails, phone) screenshotted at desktop and phone, light and dark, side by side with the same state on main; the app's own UI code reduced to thin compositions of sth-ui pieces with no styles of their own, and the page looking roughly as it does on main; the branch pushed to Gitea with CI green on it. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.

