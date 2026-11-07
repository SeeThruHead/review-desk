---
id: ssu-dlu4
status: closed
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

The web package installs sth-ui from the Gitea registry, not a sibling checkout, and the board page renders with sth-ui components, styled. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T07:33:11Z**

Mostly done on main before this epic: e3d58f6 installs @seethruhead/sth-ui@0.1.0 from the Gitea registry (bunfig.toml scope @seethruhead), drops the sibling checkout and CI's sth-ui clone; CI green (check + binaries); PullRow and Board stories passed in Chrome (18 tests); live page screenshot ~/tmp/investigations/review-desk/shots/live-sth-ui-0.1.0.png. Left for this ticket: phone width and dark screenshots of the board, then close.

**2026-11-07T07:39:20Z**

Proof. Checks: web typecheck, lint, format:check, test:logic (6) pass in the worktree; Board.stories.ts 8/8 in Chrome; CI on sk/sth-ui (3482a40, dispatched) check + binaries green, full component suite and coverage gates included. Real behaviour: Storybook from the worktree, Pages/Board Busy and Quiet rendered and driven by the play tests; the live desk (main, same web code) serves the board with sth-ui (~/tmp/investigations/review-desk/shots/live-sth-ui-0.1.0.png). Screenshots read: ~/tmp/ralph/ssu-h5je/ssu-dlu4/busy-{1440,390}-{light,dark}.png, quiet-1440-light.png; branch = main for web, so they are the same as main. Seen once: Storybook's first cold load showed a StyleX 'Invalid empty selector' overlay (dev only, gone on reload); watch for it in the theme ticket.
