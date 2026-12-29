import { Effect, FileSystem, Layer, Option } from "effect"
import { HttpClient } from "effect/http"
import { DeskConfig } from "../config/DeskConfig.ts"
import { Shell } from "../platform/Shell.ts"
import { Forges } from "./Forge.ts"
import { ghSocket, originThrough, sendThrough } from "./GhSocket.ts"
import { giteaClient } from "./Gitea.ts"
import { gitHubClient } from "./GitHub.ts"

const usesForge = (config: DeskConfig["Service"], forge: "github" | "gitea"): boolean =>
  config.repos.some((repo) => repo.forge === forge)

const gitHubFrom = Effect.fnUntraced(function* (
  config: DeskConfig["Service"],
  command: string,
  args: ReadonlyArray<string>
) {
  const shell = yield* Shell
  const http = yield* HttpClient.HttpClient
  const token = yield* shell.run(command, args)
  const socket = command === "gh" ? yield* ghSocket(shell) : Option.none<string>()

  return yield* gitHubClient(
    originThrough(config.github.api, socket),
    token.trim(),
    config.intakeLabel,
    config.pollSeconds,
    config.github.login ?? "@me"
  ).pipe(Effect.provideService(HttpClient.HttpClient, sendThrough(socket)(http)))
})

export const ForgesLive = Layer.effect(
  Forges,
  Effect.gen(function* () {
    const config = yield* DeskConfig
    const fs = yield* FileSystem.FileSystem
    const [command, ...args] = config.github.tokenCommand
    const github =
      usesForge(config, "github") && command !== undefined ? yield* gitHubFrom(config, command, args) : null
    const gitea =
      (usesForge(config, "gitea") || config.gitea?.discoverOwned === true) && config.gitea !== null
        ? yield* fs
            .readFileString(config.gitea.tokenFile)
            .pipe(Effect.flatMap((token) => giteaClient(config.gitea?.url ?? "", token.trim())))
        : null

    const giteaHost = config.gitea === null ? null : new URL(config.gitea.url).host

    return Forges.of({ github, gitea, giteaHost })
  })
)
