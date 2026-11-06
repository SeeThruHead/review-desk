---
id: rd-7bjg
status: closed
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Port GitHub and Gitea polling from prwatch

Behaviour from prwatch's GitHub.ts, Gitea.ts, Changes.ts, Watcher.ts: cheap stamp probe, refetch only what moved, full fetch on an interval, diff against last seen (reviews, comments, threads, CI, merge queue, merged), first sight is a baseline. SQLite through effect/sql for state. Every external call timed out, retried per attempt.

## Acceptance Criteria

Decoding tested against recorded fixtures with no private data; change detection tests ported; polling one account against live GitHub in an isolated instance works.


## Notes

**2026-11-06T05:45:22Z**

forge/GitHub.ts (GraphQL) and forge/Gitea.ts (REST) read pull requests, reviews, threads, comments, files and CI; post inline comments, replies and top-level comments. Exercised live on both sandboxes.
