---
id: ssu-63te
status: open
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

Every board state (Busy, a row open, Quiet, Connecting, desk stopped, sidediff fails, phone) screenshotted at desktop and phone, light and dark, side by side with the same state on main; no hand-rolled widget left anywhere in packages/web where sth-ui has one; the branch pushed to Gitea with CI green on it. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.

