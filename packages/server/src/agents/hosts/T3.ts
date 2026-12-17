import { Effect, Option, Schema } from "effect"
import { type AgentHost, type Found, type HostEnv, decodeJson, lastLines } from "../Host.ts"

export const T3Thread = Schema.Struct({
  threadId: Schema.String,
  title: Schema.optionalKey(Schema.NullOr(Schema.String)),
  status: Schema.String,
  settled: Schema.optionalKey(Schema.Boolean),
  archived: Schema.optionalKey(Schema.Boolean),
  createdBy: Schema.optionalKey(Schema.NullOr(Schema.String)),
  parentThreadId: Schema.optionalKey(Schema.NullOr(Schema.String))
})

export type T3Thread = typeof T3Thread.Type

export const T3Threads = Schema.Array(T3Thread)

const isProjectAgent = (thread: T3Thread): boolean => {
  if (thread.settled === true) return false
  if (thread.archived === true) return false
  if (thread.createdBy === "system") return false

  return !thread.parentThreadId
}

const threadStatus = (status: string): Found["status"] => (status === "running" ? "working" : "idle")

export const threadAgents =
  (project: string) =>
  (threads: ReadonlyArray<T3Thread>): ReadonlyArray<Found> =>
    threads.filter(isProjectAgent).map((thread) => ({
      pane: `t3:${thread.threadId}`,
      cwd: project,
      status: threadStatus(thread.status),
      ...(thread.title ? { name: thread.title } : {})
    }))

const projectThreads = (env: HostEnv, project: string) =>
  env.run({ command: "t3", args: ["thread", "list", "--project", project, "--json"] }).pipe(
    decodeJson(T3Threads),
    Effect.map(threadAgents(project)),
    Effect.tapError((error) => Effect.logDebug(`T3 Code has no threads for ${project}: ${error.message}`)),
    Effect.option
  )

const recentMessages = "3"

const noProjects = { message: "the config names no T3 Code projects (t3Projects)" }

const silent = { message: "T3 Code listed no threads for any project the config names" }

export const answered = (
  listed: ReadonlyArray<Option.Option<ReadonlyArray<Found>>>
): Effect.Effect<ReadonlyArray<Found>, { readonly message: string }> =>
  listed.some(Option.isSome) ? Effect.succeed(listed.flatMap(Option.getOrElse(() => []))) : Effect.fail(silent)

const threadsIn = (env: HostEnv, projects: ReadonlyArray<string>) =>
  projects.length === 0
    ? Effect.fail(noProjects)
    : Effect.forEach(projects, (project) => projectThreads(env, project), { concurrency: 4 }).pipe(
        Effect.flatMap(answered)
      )

export const t3Host = (projects: ReadonlyArray<string>): AgentHost => ({
  name: "t3",
  title: "T3 Code",
  yieldsToTerminals: false,
  relist: { staleAfterMillis: 30 * 60_000, demandAfterMillis: 3 * 60_000 },
  list: (env) => threadsIn(env, projects),
  send: (env, target, text) =>
    Effect.asVoid(env.run({ command: "t3", args: ["thread", "send", "--mode", "auto", target.id, "-"], stdin: text })),
  read: (env, target, lines) =>
    Effect.map(env.run({ command: "t3", args: ["thread", "show", target.id, "--messages", recentMessages] }), (text) =>
      lastLines(text, lines)
    )
})
