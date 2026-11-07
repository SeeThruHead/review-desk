---
id: ssu-agqq
status: closed
deps: [ssu-dlu4]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 2
assignee: Shane Keulen
parent: ssu-h5je
---
# Thread board and settled threads on sth-ui

ThreadBoard lays out its three columns by hand; Settled hand-builds a disclosure.

## Acceptance Criteria

ThreadBoard's columns use sth-ui's SimpleGrid with Card or Paper for each thread; Settled's show-and-hide uses sth-ui's Spoiler, Collapse or Accordion. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T08:47:31Z**

Proof (100da19). Changes: ThreadBoard is sth-ui SimpleGrid (1 column on phones, 3 from sm) of Stack columns, each thread an sth-ui Paper (withBorder, xs padding) holding Code and Text, lists as Stacks with role list/listitem and the same names ('Open, 2'); no stylex. SettledList is an sth-ui Accordion (one item, chevron left) of Group/Badge/Code/Text items; open state moved into the page Model (settledOpen, message ToggledSettled, update test added) and PullCard takes settledOpen/onSettledChange. Settled stories split into Collapsed (click logs 'opened') and Open (items shown) because the stories hold no state; the collapsed check is 'not visible' as before. Checks: typecheck, lint, format; test:logic 7/7 at 100% coverage; Settled, ThreadBoard, PullCard, ReadyQueue, PullRow, Board stories 36/36 in Chrome; CI on sk/sth-ui (100da19) check + binaries green. Real behaviour: Storybook from the branch, the board with a row open, settled threads opened. Screenshots read: ~/tmp/ralph/ssu-h5je/ssu-agqq/open-{1440,390}-{light,dark}-compare.png (main left), settled-compare.png (main's shot stayed closed; branch open). Look: same layout; settled toggle uses sth-ui's chevron, is a little taller and has a divider; paths use sth-ui Code.
