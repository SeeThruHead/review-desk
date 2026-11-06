import { SessionName } from "@review-desk/contract/Ids.ts"
import { Context, Effect, Layer, Option, Schema } from "effect"
import { Shell } from "../platform/Shell.ts"

const HerdrAgent = Schema.Struct({
  agent: Schema.String,
  agent_status: Schema.String,
  cwd: Schema.String,
  pane_id: Schema.String,
  name: Schema.optionalKey(Schema.NullOr(Schema.String))
})

const AgentList = Schema.Struct({ result: Schema.Struct({ agents: Schema.Array(HerdrAgent) }) })

export type LiveAgent = {
  readonly name: SessionName
  readonly pane: string
  readonly cwd: string
  readonly working: boolean
  readonly branch: Option.Option<string>
  readonly remote: Option.Option<string>
}

export class AgentsUnavailable extends Schema.TaggedError<AgentsUnavailable, { readonly brand: unique symbol }>()(
  "AgentsUnavailable",
  { reason: Schema.String }
) {
  override get message() {
    return `Herdr did not answer: ${this.reason}`
  }
}

export class PromptFailed extends Schema.TaggedError<PromptFailed, { readonly brand: unique symbol }>()(
  "PromptFailed",
  {
    agent: Schema.String,
    reason: Schema.String
  }
) {
  override get message() {
    return `could not hand the message to ${this.agent}: ${this.reason}`
  }
}

export class Agents extends Context.Service<
  Agents,
  {
    readonly list: Effect.Effect<ReadonlyArray<LiveAgent>, AgentsUnavailable>
    readonly prompt: (agent: string, text: string) => Effect.Effect<void, PromptFailed>
  }
>()("review-desk/server/Agents") {
  static readonly layer = Layer.effect(
    Agents,
    Effect.gen(function* () {
      const shell = yield* Shell

      const git = (cwd: string, args: ReadonlyArray<string>) =>
        shell.run("git", ["-C", cwd, ...args]).pipe(
          Effect.map((out) => out.trim()),
          Effect.option
        )

      const locate = Effect.fnUntraced(function* (agent: typeof HerdrAgent.Type) {
        const [branch, remote] = yield* Effect.all(
          [git(agent.cwd, ["rev-parse", "--abbrev-ref", "HEAD"]), git(agent.cwd, ["remote", "get-url", "origin"])],
          {
            concurrency: 2
          }
        )

        return {
          name: SessionName.make(agent.name ?? agent.pane_id),
          pane: agent.pane_id,
          cwd: agent.cwd,
          working: agent.agent_status === "working",
          branch,
          remote
        }
      })

      const list = shell.run("herdr", ["agent", "list"]).pipe(
        Effect.flatMap(Schema.decodeUnknownEffect(Schema.fromJsonString(AgentList))),
        Effect.flatMap(({ result }) => Effect.forEach(result.agents, locate, { concurrency: 4 })),
        Effect.mapError((error) => new AgentsUnavailable({ reason: error.message })),
        Effect.withSpan("Agents.list")
      )

      const prompt = Effect.fn("Agents.prompt")(function* (agent: string, text: string) {
        yield* Effect.annotateCurrentSpan("agent", agent)
        yield* shell
          .run("herdr", ["agent", "prompt", agent, text])
          .pipe(Effect.mapError((error) => new PromptFailed({ agent, reason: error.message })))
      })

      return Agents.of({ list, prompt })
    })
  )
}
