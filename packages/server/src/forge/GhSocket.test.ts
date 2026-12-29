import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import { CommandFailed, Shell } from "../platform/Shell.ts"
import { ghSocket, originThrough, sendThrough } from "./GhSocket.ts"

const shellAnswering = (answer: Effect.Effect<string, CommandFailed>) =>
  Shell.of({ run: () => answer, launch: () => Effect.void })

const sentWith = Effect.fnUntraced(function* (socket: Option.Option<string>) {
  const http = yield* HttpClient.HttpClient
  const response = yield* sendThrough(socket)(http).get("http://api.github.com/user")

  return yield* response.json
})

const answerWithTheSocket: typeof globalThis.fetch = Object.assign(
  (_url: unknown, init?: object) =>
    Promise.resolve(Response.json(init !== undefined && "unix" in init ? init.unix : "sent directly")),
  { preconnect: () => undefined }
)

describe("reaching GitHub the way gh does", () => {
  it.effect("uses the socket gh is configured with", () =>
    Effect.gen(function* () {
      const socket = yield* ghSocket(shellAnswering(Effect.succeed("/var/run/gh.sock\n")))

      expect(socket).toEqual(Option.some("/var/run/gh.sock"))
      expect(originThrough("https://api.github.com", socket)).toBe("http://api.github.com")
      const sent = yield* sentWith(socket)
      expect(sent).toBe("/var/run/gh.sock")
    }).pipe(Effect.provide(FetchHttpClient.layer), Effect.provideService(FetchHttpClient.Fetch, answerWithTheSocket))
  )

  it.effect("goes straight to GitHub when gh has no socket or isn't installed", () =>
    Effect.gen(function* () {
      const unset = yield* ghSocket(shellAnswering(Effect.succeed("\n")))
      const missing = yield* ghSocket(
        shellAnswering(Effect.fail(new CommandFailed({ command: "gh", exitCode: 127, stderr: "" })))
      )

      expect([unset, missing]).toEqual([Option.none(), Option.none()])
      expect(originThrough("https://api.github.com", unset)).toBe("https://api.github.com")
      const sent = yield* sentWith(unset)
      expect(sent).toBe("sent directly")
    }).pipe(Effect.provide(FetchHttpClient.layer), Effect.provideService(FetchHttpClient.Fetch, answerWithTheSocket))
  )
})
