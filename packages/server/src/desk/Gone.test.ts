import { describe, expect, it } from "@effect/vitest"
import { shippedHostNames } from "../agents/Address.ts"
import { type Holder, type Roster, absences, placeOf, sightingOf, unknownRoster } from "./Gone.ts"

const roster = (fields: Partial<Roster>): Roster => ({
  agents: [{ name: "auth", machine: null, pane: "t3:mcp:a1" }],
  reached: [placeOf(null, "t3"), placeOf("devbox", "t3")],
  complete: true,
  prefixes: shippedHostNames,
  ...fields
})

const watcher: Holder = { _tag: "Pane", key: "gitea:you/tether@devbox/t3:mcp:w9", machine: "devbox", pane: "t3:mcp:w9" }
const reviewer: Holder = { _tag: "Session", key: "github:acme/api#7", session: "auth" }

const grace = 30 * 60 * 1000
const now = 10_000_000

describe("whether a claim's agent is still there", () => {
  it("sees an agent by its name or its address", () => {
    expect(sightingOf(reviewer, roster({}))).toBe("present")
    expect(sightingOf({ ...reviewer, session: "t3:mcp:a1" }, roster({}))).toBe("present")
    expect(sightingOf({ ...watcher, machine: null, pane: "t3:mcp:a1" }, roster({}))).toBe("present")
  })

  it("calls a terminal gone only when its machine's host answered without it", () => {
    expect(sightingOf(watcher, roster({}))).toBe("gone")
    expect(sightingOf(watcher, roster({ reached: [placeOf(null, "t3")] }))).toBe("unknown")
    expect(sightingOf({ ...watcher, machine: null, pane: "tmux:%3" }, roster({}))).toBe("unknown")
    expect(
      sightingOf({ ...watcher, machine: null, pane: "tmux:%3" }, roster({ reached: [placeOf(null, "tmux")] }))
    ).toBe("gone")
  })

  it("calls a terminal of a host the desk no longer has gone once every machine answered", () => {
    const retired = { ...watcher, machine: null, pane: "w1:p1" }

    expect(sightingOf(retired, roster({}))).toBe("gone")
    expect(sightingOf(retired, roster({ complete: false }))).toBe("unknown")
  })

  it("calls a named agent gone only when every machine answered", () => {
    expect(sightingOf({ ...reviewer, session: "ui-kit" }, roster({}))).toBe("gone")
    expect(sightingOf({ ...reviewer, session: "ui-kit" }, roster({ complete: false }))).toBe("unknown")
  })

  it("knows nothing when the agents could not be listed at all", () => {
    expect(sightingOf(watcher, unknownRoster)).toBe("unknown")
    expect(sightingOf(reviewer, unknownRoster)).toBe("unknown")
  })
})

describe("releasing a claim once its agent has been gone past the grace period", () => {
  it("starts counting when the agent is first missed, and releases nothing yet", () => {
    expect(absences([watcher], roster({}), new Map(), now, grace)).toEqual({
      missing: new Map([[watcher.key, now]]),
      expired: []
    })
  })

  it("keeps counting from the first miss while the agent stays gone", () => {
    const before = new Map([[watcher.key, now - 60_000]])

    expect(absences([watcher], roster({}), before, now, grace).missing).toEqual(before)
  })

  it("releases the claim when the agent has been gone for the whole grace period", () => {
    const before = new Map([[watcher.key, now - grace]])

    expect(absences([watcher], roster({}), before, now, grace)).toEqual({ missing: new Map(), expired: [watcher] })
  })

  it("forgets the miss when the agent comes back", () => {
    const before = new Map([[reviewer.key, now - grace]])

    expect(absences([reviewer], roster({}), before, now, grace)).toEqual({ missing: new Map(), expired: [] })
  })

  it("neither releases nor starts counting while it cannot tell, but keeps an earlier miss", () => {
    const before = new Map([[watcher.key, now - grace]])

    expect(absences([watcher], unknownRoster, before, now, grace)).toEqual({ missing: before, expired: [] })
    expect(absences([watcher], unknownRoster, new Map(), now, grace)).toEqual({ missing: new Map(), expired: [] })
  })
})
