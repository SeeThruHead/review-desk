---
id: ssu-wy0c
status: open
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

PullRow's expand and collapse use sth-ui's Accordion (or its Collapse and UnstyledButton parts if Accordion cannot keep the one-row-per-pull layout), and the agent's words use sth-ui's Blockquote. Expanding by click and keyboard works as before, with the same accessible names. Same behaviour as today (every existing story's play test still passes, by role and name). Built from @seethruhead/sth-ui components and theme tokens; no hand-rolled widget left in this area where sth-ui has one (custom app components are fine when sth-ui has nothing equivalent). The repo's checks green: bun run check through moon, coverage gates included (component suites run one file at a time locally, the full suite in CI on the pushed branch). Screenshots of every state this area touches at desktop (1440) and phone (390) width, light and dark, saved under ~/tmp/ralph/<epic>/<ticket>/.

