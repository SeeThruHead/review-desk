---
id: rd-ukvt
status: open
deps: [rd-u0ap]
links: []
created: 2026-11-06T03:18:33Z
type: chore
priority: 2
assignee: Shane Keulen
parent: rd-wrpb
---
# Packaging and install

bun build --compile for macOS arm64 and Linux x64/arm64, ad-hoc signed on macOS, tray built per platform, release from Gitea CI. Own data dir and config dir; never touches prwatch's files.

## Acceptance Criteria

Binaries built in CI; install on the mini runs from the release.

