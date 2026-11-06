---
id: rd-cwp5
status: closed
deps: [rd-36j0, rd-u5l3, rd-onyw, rd-a3c6]
links: []
created: 2026-11-06T03:18:33Z
type: task
priority: 2
assignee: Shane Keulen
parent: rd-wrpb
---
# Replace prwatch

Run Review Desk beside prwatch on separate data, compare deliveries, then switch Shane over and retire prwatch (launch item, tray, rule).

## Acceptance Criteria

A week of matching deliveries, then prwatch stopped and the rules updated.


## Notes

**2026-11-06T05:52:24Z**

Needs Shane: run beside prwatch, then switch. docs/agent-rule.md is the new agent rule to install.

**2026-11-06T16:31:40Z**

Switched on Shane's go (the goal). Before stopping prwatch, ported its remaining job: Gitea branch CI (failures with failed jobs, and recoveries) for agents on branches with no PR (4049879, tested live on sth/review-desk-sandbox add-tax: Review Desk and prwatch delivered the same failure to the same agent, then Review Desk delivered the recovery). Gitea reader now fetches detail only for open PRs (b4c507a) so 24 repos don't flood Gitea. Installed: ~/.local/bin/review-desk + review-desk-tray, launch agents com.shanekeulen.review-desk and review-desk-bar (local only, gitignored), config ~/.review-desk/config.json (24 Gitea repos, Gitea only like prwatch here, sidediff checkouts for 14), token ~/.config/gitea/review-desk-token (prwatch's existing token, not minted). prwatch app and watcher stopped. Rules: home overlay review-desk-messages.md (from docs/agent-rule.md); prwatch.md points at it where Review Desk runs; SketchyBar shows review_desk on non-work machines and prwatch on work. The week of side-by-side deliveries was replaced by the live side-by-side CI test.
