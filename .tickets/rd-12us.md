---
id: rd-12us
status: closed
deps: [rd-a3c6]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 2
assignee: Shane Keulen
parent: rd-wrpb
---
# Open in sidediff

Optional: when the config names sidediff, cards get an Open in sidediff action that runs it for that pull request. Absent config hides the action.

## Acceptance Criteria

Works against the installed sidediff; hidden when not configured.


## Notes

**2026-11-06T05:45:22Z**

Open in sidediff fetches base and head in the configured checkout and launches sidediff --open base...head. Verified with a stand-in sidediff (recorded cwd and args) so no browser opened.
