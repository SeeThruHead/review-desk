import { isAbsolute } from "node:path"
import { Effect, Option } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import type { Shell } from "../platform/Shell.ts"

export const ghSocket = (shell: Shell["Service"]): Effect.Effect<Option.Option<string>> =>
  shell.run("gh", ["config", "get", "http_unix_socket"]).pipe(
    Effect.map((path) => Option.some(path.trim()).pipe(Option.filter(isAbsolute))),
    Effect.orElseSucceed(() => Option.none<string>())
  )

export const originThrough = (api: string, socket: Option.Option<string>): string =>
  Option.isSome(socket) ? api.replace(/^https:/, "http:") : api

const over = (unix: string): BunFetchRequestInit => ({ unix })

export const sendThrough =
  (socket: Option.Option<string>) =>
  <E, R>(client: HttpClient.HttpClient.With<E, R>): HttpClient.HttpClient.With<E, R> =>
    Option.match(socket, {
      onNone: () => client,
      onSome: (path) =>
        client.pipe(HttpClient.transform(Effect.provideService(FetchHttpClient.RequestInit, over(path))))
    })
