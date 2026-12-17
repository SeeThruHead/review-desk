import { describe, expect, it } from "@effect/vitest"
import { pickAgent, targetFor } from "./Targets.ts"

describe("which agent a message goes to", () => {
  const agents = [
    { name: "infra", pane: "t3:mcp:i1", machine: "devbox" },
    { name: "auth", pane: "t3:mcp:a1", machine: null },
    { name: "claude", pane: "tmux:%1", machine: null },
    { name: "claude", pane: "t3:mcp:c4", machine: "devbox" }
  ]

  it("sends to the one agent with that name or address, on whichever machine it runs", () => {
    expect(targetFor("infra", agents)).toEqual({ _tag: "Target", target: { machine: "devbox", pane: "t3:mcp:i1" } })
    expect(targetFor("t3:mcp:a1", agents)).toEqual({ _tag: "Target", target: { machine: null, pane: "t3:mcp:a1" } })
  })

  it("refuses a name two agents share instead of picking one", () => {
    expect(targetFor("claude", agents)).toEqual({
      _tag: "Refused",
      reason: "2 agents are called claude (tmux:%1, devbox t3:mcp:c4); name one by its address"
    })
    expect(pickAgent("claude", agents)._tag).toBe("Refused")
  })

  it("falls back to the name on this machine when no running agent has it", () => {
    expect(targetFor("ui-kit", agents)).toEqual({ _tag: "Target", target: { machine: null, pane: "ui-kit" } })
  })
})
