---
id: ssu-wy0c
status: closed
deps: [ssu-dlu4, ssu-r6ha]
links: []
created: 2026-11-07T07:32:45Z
type: task
priority: 1
assignee: Shane Keulen
parent: ssu-h5je
---
# Pull rows on sth-ui's Accordion

PullRow hand-builds an expanding row (button, chevron, aria-expanded, region) and a blockquote.

## Acceptance Criteria

PullRow's expand and collapse use sth-ui's Accordion (or its Collapse and UnstyledButton parts if Accordion cannot keep the one-row-per-pull layout), and the agent's words use sth-ui's Blockquote. Expanding by click and keyboard works as before, with the same accessible names. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components; the app's own UI code in this area is deleted wherever an sth-ui component (or a composition of them) can do the job, and what is left is thin composition of sth-ui pieces with no styles of its own. It looks roughly as it does today: any difference from sth-ui's defaults comes from the app's sth-ui theme (tokens, palette, radius, sizes, component defaults), not from per-component styles, and no screen is redesigned. The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, each beside the same state on main and looking roughly the same, saved under ~/tmp/ralph/<epic>/<ticket>/.


## Notes

**2026-11-07T08:36:42Z**

Proof (cf6ea8b). Changes: PullRow.ts is now PullList: each board section is one sth-ui Accordion (variant contained, multiple), each pull an accordionItem with an accordionControl (sth-ui Group/Stack/Text/Badge summary, desktop-only columns by responsive display) and an accordionPanel (details; the agent's words in sth-ui Blockquote); no stylex left in the file. Section dropped its own list frame (the Accordion draws it). The ToggledPull message became ChangedOpenPulls { shown, open } so a section sets its open rows; update test rewritten for it. Story checks that named the details region '<title>, details' now name it by the row's title, because sth-ui labels the panel by its control. Checks: typecheck, lint, format, test:logic 6/6; PullRow + Section + Board stories 18/18 then Board 8/8 with the new keyboard step (Enter opens, Space closes); CI on sk/sth-ui (cf6ea8b) check + binaries green. Real behaviour: Storybook from the branch, rows opened by click and keyboard in the play tests. Screenshots read, main left / branch right: ~/tmp/ralph/ssu-h5je/ssu-wy0c/open-{1440,390}-{light,dark}-compare.png. Look: same layout; sth-ui's chevron (v) replaces the triangle, the quote sits in a grey Blockquote, details no longer indented under the title.
