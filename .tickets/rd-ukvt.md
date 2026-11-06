---
id: rd-ukvt
status: closed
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


## Notes

**2026-11-06T05:52:23Z**

packages/server/tools/compile.ts builds review-desk with the web page embedded (Bun.embeddedFiles), ad-hoc signed on macOS. CI run 1835 built darwin-arm64, linux-x64 and linux-arm64 and attached them as the review-desk-binaries artifact. The tray is built per machine with cargo.
