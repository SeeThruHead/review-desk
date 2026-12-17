import { describe, expect, it } from "@effect/vitest"
import { Option } from "effect"
import { callerAddress, parseAddress, shippedHostNames } from "./Address.ts"

const none = {
  t3Thread: Option.none(),
  cmuxWorkspace: Option.none(),
  orcaTerminal: Option.none(),
  rexBlock: Option.none(),
  tmuxPane: Option.none(),
  claudeSession: Option.none()
}

describe("where a message for an agent goes", () => {
  it("reads every host by its prefix", () => {
    expect(parseAddress("tmux:%3", shippedHostNames)).toEqual(Option.some({ host: "tmux", id: "%3" }))
    expect(parseAddress("rex:session:01/block:02", shippedHostNames)).toEqual(
      Option.some({ host: "rex", id: "session:01/block:02" })
    )
    expect(parseAddress("claude:5f1c", shippedHostNames)).toEqual(Option.some({ host: "claude", id: "5f1c" }))
    expect(parseAddress("t3:mcp:launch:ab", shippedHostNames)).toEqual(Option.some({ host: "t3", id: "mcp:launch:ab" }))
    expect(parseAddress("zellij:main/1", [...shippedHostNames, "zellij"])).toEqual(
      Option.some({ host: "zellij", id: "main/1" })
    )
  })

  it("names no host for an address without a known prefix, such as a retired host's pane", () => {
    expect(parseAddress("zellij:main/1", shippedHostNames)).toEqual(Option.none())
    expect(parseAddress("w1:p2", shippedHostNames)).toEqual(Option.none())
  })

  it("takes the caller's own terminal, preferring its T3 Code thread, then the others", () => {
    expect(callerAddress({ ...none, cmuxWorkspace: Option.some("ws") })).toEqual(Option.some("cmux:ws"))
    expect(callerAddress({ ...none, orcaTerminal: Option.some("o1") })).toEqual(Option.some("orca:o1"))
    expect(callerAddress({ ...none, rexBlock: Option.some({ session: "session:01", block: "block:02" }) })).toEqual(
      Option.some("rex:session:01/block:02")
    )
    expect(callerAddress({ ...none, tmuxPane: Option.some("%7") })).toEqual(Option.some("tmux:%7"))
    expect(callerAddress({ ...none, claudeSession: Option.some("abc") })).toEqual(Option.some("claude:abc"))
    expect(
      callerAddress({ ...none, t3Thread: Option.some("mcp:launch:ab"), claudeSession: Option.some("abc") })
    ).toEqual(Option.some("t3:mcp:launch:ab"))
    expect(callerAddress(none)).toEqual(Option.none())
  })
})
