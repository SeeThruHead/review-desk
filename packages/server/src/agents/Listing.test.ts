import { describe, expect, it } from "@effect/vitest"
import { listingOf, missed, relistDue, unanswered } from "./Listing.ts"

const relist = { staleAfterMillis: 30 * 60_000, demandAfterMillis: 3 * 60_000 }

const minutes = (count: number) => count * 60_000

const thread = { pane: "t3:mcp:a", cwd: "/w/web", status: "idle" as const }

const fresh = listingOf([thread], 0)

const due = (listing: Parameters<typeof relistDue>[0]["listing"], at: number, wanted: ReadonlyArray<string> = []) =>
  relistDue({ listing, nowMillis: minutes(at), relist, host: "t3", wanted })

describe("when a host that lists lazily is asked again", () => {
  it("lists the first time and once its listing is stale, and not on an ordinary poll in between", () => {
    expect(due(undefined, 0)).toBe(true)
    expect(due(fresh, 1)).toBe(false)
    expect(due(fresh, 29)).toBe(false)
    expect(due(fresh, 30)).toBe(true)
  })

  it("lists again for a wanted agent of its own it has not listed, but not within a few minutes of the last listing", () => {
    expect(due(fresh, 2, ["t3:mcp:b"])).toBe(false)
    expect(due(fresh, 3, ["t3:mcp:b"])).toBe(true)
    expect(due(fresh, 3, ["t3:mcp:a", "hc:t4", "builder"])).toBe(false)
  })

  it("lists again after a message to one of its agents failed", () => {
    expect(due(missed(fresh), 2)).toBe(false)
    expect(due(missed(fresh), 3)).toBe(true)
  })

  it("keeps the agents it last listed when the host stops answering, and waits before asking again", () => {
    const silent = unanswered(fresh, minutes(5))

    expect(silent).toEqual({ atMillis: minutes(5), found: [thread], answered: false, missed: false })
    expect(unanswered(undefined, 0).found).toEqual([])
    expect(due(silent, 6, ["t3:mcp:b"])).toBe(false)
    expect(due(silent, 8, ["t3:mcp:b"])).toBe(true)
  })
})
