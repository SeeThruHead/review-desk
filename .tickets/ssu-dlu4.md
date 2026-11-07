---
id: ssu-dlu4
status: open
deps: []
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 0
assignee: Shane Keulen
parent: ssu-h5je
---
# Install sth-ui and render one screen with it

## Acceptance Criteria

The web package installs sth-ui from the Gitea registry, not a sibling checkout, and the board page renders with sth-ui components, styled. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T07:33:11Z**

Mostly done on main before this epic: e3d58f6 installs @seethruhead/sth-ui@0.1.0 from the Gitea registry (bunfig.toml scope @seethruhead), drops the sibling checkout and CI's sth-ui clone; CI green (check + binaries); PullRow and Board stories passed in Chrome (18 tests); live page screenshot ~/tmp/investigations/review-desk/shots/live-sth-ui-0.1.0.png. Left for this ticket: phone width and dark screenshots of the board, then close.
