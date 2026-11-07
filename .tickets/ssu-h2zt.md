---
id: ssu-h2zt
status: closed
deps: [ssu-dlu4]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 2
assignee: Shane Keulen
parent: ssu-h5je
---
# Queue sections and empty states on sth-ui

Section and Nothing build their own list frame and empty text.

## Acceptance Criteria

Section's frame, heading count and list come from sth-ui (Paper, Title, Badge, List or Stack), and the empty states use sth-ui's EmptyState. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T08:40:33Z**

Proof (50dce2c). Changes: Section is an sth-ui Box (component section, aria-label kept) with sth-ui Title, Badge and Text, no stylex; its empty state is sth-ui EmptyState (xs, left) 'Nothing here'; the empty Ready for you sidebar is sth-ui EmptyState (sm, left). Its list frame went in ssu-wy0c (the Accordion draws it). Checks: typecheck, lint, format; Section, ReadyQueue, Board stories 12/12 in Chrome; CI on sk/sth-ui (50dce2c) check + binaries green. Real behaviour: the Quiet board in Storybook from the branch beside main. Screenshots read, main left / branch right: ~/tmp/ralph/ssu-h5je/ssu-h2zt/quiet-desktop.png (light over dark) and quiet-phone.png. Look: same; the empty text is a little smaller and not italic (EmptyState's own type).
