---
id: ssu-vulm
status: closed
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

DeskLayout uses sth-ui's AppShell, Grid or SimpleGrid; Ready for you stays a fixed-width sidebar that does not change size, and moves above the list under 900 px as today. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T08:59:07Z**

Proof (0cb8bbf). Changes: DeskLayout is sth-ui Container (1600, px sm/xl, py lg) with Stack and Grid (gutter xl, align stretch, overflow visible): main column span 12 / auto, sidebar span 12 / content, order swapped below md so the sidebar sits above the list on phones; the sidebar is a 400px-wide sticky sth-ui Box holding ScrollAreaAutosize (max height viewport - 32px from md). ScrollArea state lives in the page Model (sidebar), message GotSidebarScroll, update delegates to ScrollArea.update and lifts its commands, subscriptions aggregate the board stream with ScrollArea's lifted subscriptions; update test covers it (resolves HideAfterDelay). No stylex left. First screenshots showed the sidebar scrolling away with the page; columns now stretch so sticky works (scrolled-compare.png). Checks: typecheck, lint, format; test:logic 8/8 at 100%; DeskLayout, Board, ReadyQueue stories 11/11 then 9/9 after the fix (sidebar 400px wide); CI on sk/sth-ui (0cb8bbf) check + binaries green. Screenshots read, main left / branch right: ~/tmp/ralph/ssu-h5je/ssu-vulm/busy-{1440,390}-{light,dark}-compare.png, busy-phone.png, scrolled-compare.png. Look: same; the stacking breakpoint is sth-ui's md (992px) instead of 900px.
