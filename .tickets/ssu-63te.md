---
id: ssu-63te
status: closed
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


## Notes

**2026-11-07T09:07:42Z**

Proof (6a95261). Every board state (Busy, a row open, Quiet, Connecting, desk stopped, sidediff fails, Phone) screenshotted at 1440 and 390, light and dark, beside the same state on main: ~/tmp/ralph/ssu-h5je/ssu-63te/*-compare.png (28 pairs), read as contact sheets states-desktop.png and states-phone.png, plus each ticket's own comparisons. App UI code: main has stylex.create in 7 files under packages/web/src, the branch in none; the only raw markup left is Nothing (an empty aria-hidden span used as a placeholder). The header became an sth-ui Box. Checks: every ticket's typecheck/lint/format/logic/story runs; CI on sk/sth-ui at 6a95261 (dispatched) check + binaries green, with the full component suite and coverage gates. Look: roughly the same as main; differences recorded per ticket (sth-ui chevrons, grey Blockquote, solid no-agent dot, non-italic empty text, dark rows a shade lighter, stronger dark-mode alerts, stacking at 992px).
