import { SessionName } from "@review-desk/contract/Ids.ts"
import { Clock, Config, Context, Effect, FileSystem, Layer, Option, Path, Ref, Schema } from "effect"
import { createConnection } from "node:net"
import { DeskConfig } from "../config/DeskConfig.ts"
import { Shell } from "../platform/Shell.ts"
import { type Roster as Sightings, placeOf } from "../desk/Gone.ts"
import { parseAddress } from "./Address.ts"
import {
  type AgentHost,
  type Failure,
  type Files,
  type Found,
  type Relist,
  type HostEnv,
  type Run,
  type Status,
  agentProgramsWith
} from "./Host.ts"
import { type Listing, listingOf, missed, relistDue, unanswered } from "./Listing.ts"
import { type HostAnswer, type HostedAgent, enabledHosts, prefixesOf, shippedHosts, yieldToTerminals } from "./Hosts.ts"
import { type PluginSpec, executableHost, pluginFile, usablePlugins } from "./hosts/Executable.ts"
import { t3Host } from "./hosts/T3.ts"
import { type AgentTarget, type Location, type Machine, locateScript, parseLocations, runOnSeat } from "./Remote.ts"

export type LiveAgent = {
  readonly name: SessionName
  readonly machine: string | null
  readonly host: string
  readonly pane: string
  readonly cwd: string
  readonly status: Status
  readonly working: boolean
  readonly branch: Option.Option<string>
  readonly remote: Option.Option<string>
}

const shape = (found: Found, host: string, machine: string | null, where: Location): LiveAgent => ({
  name: SessionName.make(found.name ?? found.pane),
  machine,
  host,
  pane: found.pane,
  cwd: found.cwd,
  status: found.status,
  working: found.status === "working",
  branch: where.branch,
  remote: where.remote
})

export class AgentsUnavailable extends Schema.TaggedError<AgentsUnavailable, { readonly brand: unique symbol }>()(
  "AgentsUnavailable",
  { reason: Schema.String }
) {
  override get message() {
    return `no terminal host answered: ${this.reason}`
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

export class ReadFailed extends Schema.TaggedError<ReadFailed, { readonly brand: unique symbol }>()("ReadFailed", {
  agent: Schema.String,
  reason: Schema.String
}) {
  override get message() {
    return `could not read ${this.agent}'s terminal: ${this.reason}`
  }
}

const sendTimeout = "5 seconds"

const postLine = (socketPath: string, line: string) =>
  Effect.callback<void, Error>((resume) => {
    const connection = createConnection(socketPath)
    connection.once("error", (error) => resume(Effect.fail(error)))
    connection.once("connect", () => connection.end(line, () => resume(Effect.void)))

    return Effect.sync(() => connection.destroy())
  }).pipe(Effect.timeout(sendTimeout))

const failed = (target: AgentTarget) => (error: Failure) =>
  new PromptFailed({ agent: target.pane, reason: error.message })

const unreadable = (target: AgentTarget) => (error: Failure) =>
  new ReadFailed({ agent: target.pane, reason: error.message })

type Place = { readonly label: string | null; readonly env: HostEnv; readonly hosts: ReadonlyArray<AgentHost> }

type MachinePlace = Place & { readonly machine: Machine }

type Asked = { readonly host: AgentHost; readonly found: Option.Option<ReadonlyArray<Found>> }

type Heard = { readonly agents: ReadonlyArray<LiveAgent>; readonly reached: ReadonlyArray<string> }

const nowhere: Location = { branch: Option.none(), remote: Option.none() }

const answersOf = (asked: ReadonlyArray<Asked>): ReadonlyArray<HostAnswer> =>
  asked.flatMap((one) => (Option.isSome(one.found) ? [{ host: one.host, agents: one.found.value }] : []))

const cwdsOf = (agents: ReadonlyArray<HostedAgent>): ReadonlyArray<string> => [
  ...new Set(agents.map((agent) => agent.found.cwd))
]

export type Roster = Omit<Sightings, "agents"> & { readonly agents: ReadonlyArray<LiveAgent> }

export class Agents extends Context.Service<
  Agents,
  {
    readonly list: Effect.Effect<ReadonlyArray<LiveAgent>, AgentsUnavailable>
    readonly roster: (wanted: Iterable<string>) => Effect.Effect<Roster, AgentsUnavailable>
    readonly prompt: (target: AgentTarget, text: string) => Effect.Effect<void, PromptFailed>
    readonly read: (target: AgentTarget, lines: number) => Effect.Effect<string, ReadFailed>
  }
>()("review-desk/server/Agents") {
  static readonly layer = Layer.effect(
    Agents,
    Effect.gen(function* () {
      const shell = yield* Shell
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const config = yield* DeskConfig
      const home = yield* Config.String("HOME").pipe(Config.withDefault("."))
      const claudeHome = yield* Config.String("CLAUDE_CONFIG_DIR").pipe(Config.withDefault(path.join(home, ".claude")))

      const run: Run = (step) =>
        shell.run(step.command, step.args, {
          ...(step.stdin === undefined ? {} : { stdin: step.stdin }),
          ...(step.env === undefined ? {} : { env: step.env })
        })

      const files: Files = {
        readText: (file) => fs.readFileString(file),
        list: (directory) => fs.readDirectory(directory),
        exists: (file) => fs.exists(file).pipe(Effect.orElseSucceed(() => false))
      }

      const env: HostEnv = { run, files, postLine, agentPrograms: agentProgramsWith(config.agentCommands) }

      const pluginsDirectory = path.join(config.home, "plugins")
      const dropped = yield* files.list(pluginsDirectory).pipe(
        Effect.map((names) => names.toSorted().flatMap((name) => pluginFile(pluginsDirectory, name))),
        Effect.orElseSucceed((): ReadonlyArray<PluginSpec> => [])
      )
      const plugins = usablePlugins([...(config.plugins ?? []), ...dropped])
      yield* Effect.forEach(plugins.refused, (one) =>
        Effect.logWarning(`left out the ${one.name} plugin: ${one.reason}`)
      )
      yield* Effect.forEach(plugins.usable, (one) => Effect.logInfo(`loaded the ${one.name} host plugin`))

      const places = { claudeSessions: path.join(claudeHome, "sessions"), t3Projects: config.t3Projects ?? [] }
      const everyHost = [...shippedHosts(places), ...plugins.usable.map(executableHost)]
      const askedHosts = enabledHosts(everyHost, config.hosts)
      const prefixes = prefixesOf(everyHost)
      const thisMachine: Place = { label: null, env, hosts: everyHost }
      const otherMachines: ReadonlyArray<MachinePlace> = (config.machines ?? []).map((machine) => ({
        label: machine.label,
        machine,
        env: { ...env, run: runOnSeat(machine.seat, run) },
        hosts: [t3Host(machine.t3Projects)]
      }))

      const git = (cwd: string, args: ReadonlyArray<string>) =>
        shell.run("git", ["-C", cwd, ...args]).pipe(
          Effect.map((out) => out.trim()),
          Effect.option
        )

      const listNow = (place: Place, host: AgentHost) =>
        host.list(place.env).pipe(
          Effect.tapError((error) =>
            Effect.logDebug(`${host.title} on ${place.label ?? "this machine"} did not answer: ${error.message}`)
          ),
          Effect.option
        )

      const listingsRef = yield* Ref.make<ReadonlyMap<string, Listing>>(new Map())

      const listingKey = (place: Place, host: AgentHost) => placeOf(place.label, host.name)

      const keepListing = (key: string, listing: Listing) =>
        Ref.update(listingsRef, (all) => new Map([...all, [key, listing]]))

      const relisted = Effect.fnUntraced(function* (place: Place, host: AgentHost, before: Listing | undefined) {
        const found = yield* listNow(place, host)
        const nowMillis = yield* Clock.currentTimeMillis
        const listing = Option.match(found, {
          onNone: () => unanswered(before, nowMillis),
          onSome: (agents) => listingOf(agents, nowMillis)
        })
        yield* keepListing(listingKey(place, host), listing)

        return listing
      })

      const listLazily = Effect.fnUntraced(function* (input: {
        readonly place: Place
        readonly host: AgentHost
        readonly relist: Relist
        readonly wanted: ReadonlyArray<string>
      }) {
        const before = (yield* Ref.get(listingsRef)).get(listingKey(input.place, input.host))
        const nowMillis = yield* Clock.currentTimeMillis
        const due = relistDue({
          listing: before,
          nowMillis,
          relist: input.relist,
          host: input.host.name,
          wanted: input.wanted
        })
        const listing = yield* Option.match(
          Option.filter(Option.fromNullishOr(before), () => !due),
          { onNone: () => relisted(input.place, input.host, before), onSome: Effect.succeed }
        )

        return listing.answered ? Option.some(listing.found) : Option.none()
      })

      const ask = (place: Place, wanted: ReadonlyArray<string>) => (host: AgentHost) =>
        (host.relist === undefined
          ? listNow(place, host)
          : listLazily({ place, host, relist: host.relist, wanted })
        ).pipe(Effect.map((found): Asked => ({ host, found })))

      const answersIn = (place: Place, hosts: ReadonlyArray<AgentHost>, wanted: ReadonlyArray<string>) =>
        Effect.map(Effect.forEach(hosts, ask(place, wanted), { concurrency: 6 }), answersOf)

      const markMissed = (place: Place, host: AgentHost) =>
        Ref.update(listingsRef, (all) => {
          const key = listingKey(place, host)
          const listing = all.get(key)

          return listing === undefined ? all : new Map([...all, [key, missed(listing)]])
        })

      const locateHere = Effect.fnUntraced(function* (agent: HostedAgent) {
        const [branch, remote] = yield* Effect.all(
          [
            git(agent.found.cwd, ["rev-parse", "--abbrev-ref", "HEAD"]),
            git(agent.found.cwd, ["remote", "get-url", "origin"])
          ],
          { concurrency: 2 }
        )

        return shape(agent.found, agent.host, null, { branch, remote })
      })

      const here = Effect.fnUntraced(function* (wanted: ReadonlyArray<string>) {
        const answered = yield* answersIn(thisMachine, askedHosts, wanted)
        const agents = yield* Effect.forEach(yieldToTerminals(answered), locateHere, { concurrency: 4 })

        return { agents, reached: answered.map((one) => placeOf(null, one.host.name)) }
      })

      const locateOn = (machine: Machine, cwds: ReadonlyArray<string>) =>
        cwds.length === 0
          ? Effect.succeed("")
          : shell.run("sth-seat", ["run", machine.seat, "-n", "--", locateScript(cwds)])

      const there = Effect.fnUntraced(function* (place: MachinePlace, wanted: ReadonlyArray<string>) {
        const answered = yield* answersIn(place, place.hosts, wanted)
        if (answered.length === 0) return yield* Effect.fail({ message: "no terminal host answered there" })
        const hosted = yieldToTerminals(answered)
        const where = yield* Effect.map(locateOn(place.machine, cwdsOf(hosted)), parseLocations)

        return {
          agents: hosted.map((agent) =>
            shape(agent.found, agent.host, place.label, where.get(agent.found.cwd) ?? nowhere)
          ),
          reached: answered.map((one) => placeOf(place.label, one.host.name))
        }
      })

      const heardFrom = (wanted: ReadonlyArray<string>) => (place: MachinePlace) =>
        there(place, wanted).pipe(
          Effect.tapError((error) => Effect.logWarning(`agents on ${place.label}: ${error.message}`)),
          Effect.option
        )

      const elsewhere = (wanted: ReadonlyArray<string>) =>
        Effect.forEach(otherMachines, heardFrom(wanted), { concurrency: 2 })

      const roster = (wanted: Iterable<string>) => {
        const names = [...wanted]

        return Effect.all([here(names), elsewhere(names)], { concurrency: 2 }).pipe(
          Effect.map(([local, remote]): Roster => {
            const heard: ReadonlyArray<Heard> = [local, ...remote.flatMap(Option.toArray)]

            return {
              agents: heard.flatMap((one) => one.agents),
              reached: heard.flatMap((one) => one.reached),
              complete: remote.every(Option.isSome),
              prefixes
            }
          }),
          Effect.withSpan("Agents.roster")
        )
      }

      const list = Effect.map(roster([]), (found) => found.agents)

      const placeFor = (label: string | null): Effect.Effect<Place, Failure> =>
        label === null
          ? Effect.succeed(thisMachine)
          : Effect.fromOption(Option.fromUndefinedOr(otherMachines.find((place) => place.label === label))).pipe(
              Effect.mapError(() => ({ message: `the config's machines name no ${label}` }))
            )

      const hostFor = Effect.fnUntraced(function* (target: AgentTarget) {
        const place = yield* placeFor(target.machine)
        const address = yield* Effect.fromOption(parseAddress(target.pane, prefixes)).pipe(
          Effect.mapError(() => ({ message: `${target.pane} names no terminal host this desk knows` }))
        )
        const host = yield* Effect.fromOption(
          Option.fromUndefinedOr(place.hosts.find((one) => one.name === address.host))
        ).pipe(Effect.mapError(() => ({ message: `no ${address.host} host on ${place.label ?? "this machine"}` })))

        return { place, host, target: { id: address.id, machine: target.machine } }
      })

      const prompt = Effect.fn("Agents.prompt")(function* (target: AgentTarget, text: string) {
        yield* Effect.annotateCurrentSpan("agent", target.pane)
        const found = yield* hostFor(target).pipe(Effect.mapError(failed(target)))
        yield* found.host.send(found.place.env, found.target, text).pipe(
          Effect.tapError(() => markMissed(found.place, found.host)),
          Effect.mapError(failed(target))
        )
      })

      const read = Effect.fn("Agents.read")(function* (target: AgentTarget, lines: number) {
        const found = yield* hostFor(target).pipe(Effect.mapError(unreadable(target)))

        return yield* found.host.read(found.place.env, found.target, lines).pipe(Effect.mapError(unreadable(target)))
      })

      return Agents.of({ list, roster, prompt, read })
    })
  )
}
