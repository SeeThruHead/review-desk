---
id: rd-ojj7
status: closed
deps: []
links: []
created: 2026-11-06T03:18:31Z
type: chore
priority: 0
assignee: Shane Keulen
parent: rd-wrpb
---
# Skeleton: workspace, tooling, hooks, CI on Gitea

Bun workspace (server, web, shared contract) and a Cargo crate for the tray. moon tasks wrapping package scripts, TypeScript 7 with @effect/tsgo patched in, strict tsconfig, oxlint type-aware with a house rules plugin, oxfmt, vitest with @effect/vitest, lefthook (pre-commit format/lint/typecheck, commit-msg AI-attribution check, pre-push tests). Effect pinned to sth-ui's version, sth-ui consumed from ~/code/sth-ui. Repo sth/review-desk on gitea.sthloc.vip with Actions CI running the same check. AGENTS.md with commands, how it starts, modules, what the linter enforces, what reviewers check. No sth-app-kit.

## Acceptance Criteria

bun run check passes locally; CI green on Gitea; lint plugin rules have fixtures; attribution hook tested; no employer names or internal hostnames in the repo.


## Notes

**2026-11-06T05:52:23Z**

Workspace (lint, contract, domain, web, server packages and the tray crate), moon tasks over package scripts, TypeScript 7 with tsgo, oxlint house rules with fixtures, oxfmt, lefthook with the attribution hook, AGENTS.md. CI green on Gitea (run 1835).
