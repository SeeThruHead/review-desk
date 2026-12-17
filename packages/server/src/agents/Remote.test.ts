import { describe, expect, it } from "@effect/vitest"
import { Option } from "effect"
import { locateScript, onSeat, parseLocations } from "./Remote.ts"

describe("finding agents' checkouts on another machine", () => {
  it("asks for every checkout's branch and remote in one shell command, quoting each path", () => {
    expect(locateScript(["/home/you/code/infra", "/home/you/it's here"])).toBe(
      `for d in '/home/you/code/infra' '/home/you/it'"'"'s here'; do printf '%s\\t%s\\t%s\\n' "$d" "$(git -C "$d" rev-parse --abbrev-ref HEAD 2>/dev/null)" "$(git -C "$d" remote get-url origin 2>/dev/null)"; done`
    )
  })

  it("reads one line per checkout, and a checkout git cannot read has no branch or remote", () => {
    const found = parseLocations(
      "/home/you/code/infra\tmain\tssh://git@gitea.example:2223/you/infra.git\n/nonexistent\t\t\n/half\tmain\nnoise\n"
    )

    expect(found.get("/home/you/code/infra")).toEqual({
      branch: Option.some("main"),
      remote: Option.some("ssh://git@gitea.example:2223/you/infra.git")
    })
    expect(found.get("/nonexistent")).toEqual({ branch: Option.none(), remote: Option.none() })
    expect(found.get("/half")).toEqual({ branch: Option.some("main"), remote: Option.none() })
    expect(found.size).toBe(3)
  })
})

describe("running a host's command on another machine", () => {
  it("runs it through sth-seat as a program and its arguments, passing input only when the command has some", () => {
    expect(onSeat("devbox", { command: "t3", args: ["thread", "show", "mcp:w1"] })).toEqual({
      command: "sth-seat",
      args: ["run", "devbox", "-n", "--", "t3", "thread", "show", "mcp:w1"]
    })
    expect(onSeat("devbox", { command: "t3", args: ["thread", "send", "mcp:w1", "-"], stdin: "hi" })).toEqual({
      command: "sth-seat",
      args: ["run", "devbox", "--", "t3", "thread", "send", "mcp:w1", "-"],
      stdin: "hi"
    })
  })
})
