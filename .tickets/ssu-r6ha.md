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
# An app theme for sth-ui that keeps today's look

18 light-dark(#hex) values in AgentStatus, Alert, PullRow, Section, Settled and ThreadBoard bypass sth-ui's theme. Shane: the app does not need sth-ui's default look; keep it looking roughly like today by adjusting sth-ui's theme rather than redesigning screens.

## Acceptance Criteria

src/theme holds one sth-ui theme for the app (palette, primary colour, radius, font sizes, spacing, component defaults) set through sth-ui's ThemeProvider, tuned so the page looks roughly as it does today in light and dark. No fixed colour values left in src/components; every colour, border and background comes from that theme's tokens. Later tickets adjust this theme, never per-component styles, to keep the look. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T07:39:20Z**

From ssu-dlu4: Storybook's first cold load once showed a StyleX 'Invalid empty selector' dev overlay from @stylexjs/unplugin collecting CSS (lightningcss), gone on reload. If theme work makes it repeat, look at the empty-selector rule in the collected CSS.
