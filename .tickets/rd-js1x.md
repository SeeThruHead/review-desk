---
id: rd-js1x
status: closed
deps: [rd-ojj7]
links: []
created: 2026-11-06T03:18:32Z
type: feature
priority: 1
assignee: Shane Keulen
parent: rd-wrpb
---
# Desk-to-desk comment protocol and round limit

Every agent comment posted through Review Desk carries the visible label (AI agent via Review Desk, round n of 3) and a hidden versioned marker with round and desk. Parse and format round-trip. Rounds counted per thread; at the limit the desk stops delivering agent replies on that thread and leaves it for Shane. Comments without the marker are human: always delivered (if trusted), never counted. Agents get a command to post through the desk so the label and marker are never hand-written.

## Acceptance Criteria

Round-trip property test; old marker versions keep decoding (fixtures); limit enforced in tests on both sides.


## Notes

**2026-11-06T05:45:22Z**

domain/Protocol.ts stamps the label and a versioned marker; round-trip property test; the desk refuses a fourth reviewer round (RoundLimitReached). Proved live: 6 GitHub threads and the Gitea threads settled by marker outcome.
