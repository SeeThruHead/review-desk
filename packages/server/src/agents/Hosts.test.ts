import { describe, expect, it } from "@effect/vitest"
import { Effect, Ref, Schema } from "effect"
import {
  type HostEnv,
  type Run,
  type Step,
  agentProgramsWith,
  bracketed,
  bufferName,
  lastLines,
  statusOf
} from "./Host.ts"
import { enabledHosts, prefixesOf, shippedHosts, yieldToTerminals } from "./Hosts.ts"
import { InboxLine, claudeHost, inboxLine } from "./hosts/Claude.ts"
import { cmux, cmuxAgent, sidebarFields } from "./hosts/Cmux.ts"
import { executableHost, pluginFile, usablePlugins } from "./hosts/Executable.ts"
import { orca, orcaAgents } from "./hosts/Orca.ts"
import { rex, rexAgent, rexStatus, rexTarget, terminalBlocks } from "./hosts/Rex.ts"
import { t3Host } from "./hosts/T3.ts"
import { screenStatus, tmux, tmuxPanes } from "./hosts/Tmux.ts"
import { runOnSeat } from "./Remote.ts"

const answering =
  (answers: ReadonlyMap<string, string>): Run =>
  (step) => {
    const key = [step.command, ...step.args].join(" ")
    const answer = answers.get(key)

    return answer === undefined ? Effect.fail({ message: `nothing answers ${key}` }) : Effect.succeed(answer)
  }

const agentPrograms = agentProgramsWith(undefined)

const noFiles = {
  readText: (file: string) => Effect.fail({ message: `no file ${file}` }),
  list: (directory: string) => Effect.fail({ message: `no folder ${directory}` }),
  exists: () => Effect.succeed(false)
}

const envWith = (run: Run, files: HostEnv["files"] = noFiles): HostEnv => ({
  run,
  files,
  postLine: () => Effect.fail({ message: "no sockets here" }),
  agentPrograms
})

const json = Schema.encodeSync(Schema.fromJsonString(Schema.Unknown))

const session = (id: string, fields: object) => json({ sessionId: id, cwd: `/w/${id}`, ...fields })

const places = { claudeSessions: "/c", t3Projects: [] }

const spec = (name: string) => ({ name, command: ["/p/x"] as const })

const call = (block: string, method: string) => `rex block call -s s1 -b ${block} ${method}`

describe("what every host shares", () => {
  it("knows the usual agent programs and takes more from the config", () => {
    expect(agentPrograms.has("claude")).toBe(true)
    expect(agentPrograms.has("zsh")).toBe(false)
    expect(agentProgramsWith(["goose"]).has("goose")).toBe(true)
  })

  it("reads a host's word for what an agent is doing", () => {
    expect(["idle", "done", "working", "busy", "blocked", "asleep", null, undefined].map(statusOf)).toEqual([
      "idle",
      "idle",
      "working",
      "working",
      "blocked",
      "unknown",
      "unknown",
      "unknown"
    ])
  })

  it("keeps the last lines of a screen, pastes as one block and names a paste buffer safely", () => {
    expect(lastLines("a\nb\nc\n\n", 2)).toBe("b\nc")
    expect(bracketed("a\nb")).toBe("\u001b[200~a\nb\u001b[201~")
    expect(bufferName("%3")).toBe("review-desk-3")
  })

  it("asks every host by default, or only the ones the config names", () => {
    const hosts = shippedHosts({ claudeSessions: "/c/sessions", t3Projects: [] })

    expect(prefixesOf(hosts)).toEqual(["cmux", "orca", "rex", "tmux", "claude", "t3"])
    expect(enabledHosts(hosts, undefined)).toEqual(hosts)
    expect(prefixesOf(enabledHosts(hosts, ["tmux", "claude"]))).toEqual(["tmux", "claude"])
  })

  it("leaves out an agent from a yielding host where a terminal agent already works in that folder", () => {
    const claude = claudeHost(places.claudeSessions)
    const inPane = { pane: "tmux:%1", cwd: "/w/web", status: "idle" as const }
    const sessions = [
      { pane: "claude:s1", cwd: "/w/web", status: "idle" as const },
      { pane: "claude:s2", cwd: "/w/api", status: "working" as const }
    ]

    expect(
      yieldToTerminals([
        { host: claude, agents: sessions },
        { host: tmux, agents: [inPane] }
      ])
    ).toEqual([
      { host: "tmux", found: inPane },
      { host: "claude", found: sessions[1] }
    ])
  })

  it.effect("sends every step of a command host in order and keeps the last lines it read", () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const run: Run = (step) =>
        Ref.update(seen, (all) => [...all, [step.command, ...step.args].join(" ")]).pipe(Effect.as("a\nb\nc\n"))
      yield* tmux.send(envWith(run), { id: "%3", machine: null }, "hi")
      const screen = yield* tmux.read(envWith(run), { id: "%3", machine: null }, 2)

      const steps = yield* Ref.get(seen)

      expect(steps).toEqual([
        "tmux load-buffer -b review-desk-3 -",
        "tmux paste-buffer -p -d -b review-desk-3 -t %3",
        "tmux send-keys -t %3 Enter",
        "tmux capture-pane -p -t %3 -S -2"
      ])
      expect(screen).toBe("b\nc")
    })
  )
})

describe("cmux", () => {
  it("reads a workspace's sidebar for the agent, where it works and what it is doing", () => {
    expect(cmuxAgent("ws-1", sidebarFields("claude_code=Running tool\nfocused_cwd=/w/api\nnot a field\n=x"))).toEqual([
      { pane: "cmux:ws-1", cwd: "/w/api", status: "working" }
    ])
    expect(cmuxAgent("ws-2", sidebarFields("codex=Idle\ncwd=/w/web"))).toEqual([
      { pane: "cmux:ws-2", cwd: "/w/web", status: "idle" }
    ])
    expect(cmuxAgent("ws-3", sidebarFields("gemini=Needs input\ncwd=/w/x"))).toEqual([
      { pane: "cmux:ws-3", cwd: "/w/x", status: "blocked" }
    ])
    expect(cmuxAgent("ws-4", sidebarFields("cwd=/w/shell"))).toEqual([])
    expect(cmuxAgent("ws-5", sidebarFields("codex=Idle"))).toEqual([])
  })

  it.effect("lists every workspace, pastes as one block, presses enter and reads the screen", () =>
    Effect.gen(function* () {
      const run = answering(
        new Map([
          ["cmux --json --id-format uuids list-workspaces", json({ workspaces: [{ id: "a" }, { id: "b" }] })],
          ["cmux sidebar-state --workspace a", "claude_code=Idle\ncwd=/w/a"],
          ["cmux sidebar-state --workspace b", "cwd=/w/b"]
        ])
      )

      const found = yield* cmux.list(envWith(run))

      expect(found).toEqual([{ pane: "cmux:a", cwd: "/w/a", status: "idle" }])
      expect(cmux.steps({ id: "ws-1", machine: null }, "a\nb")).toEqual([
        { command: "cmux", args: ["set-buffer", "--name", "review-desk-ws1", "\u001b[200~a\nb\u001b[201~"] },
        { command: "cmux", args: ["paste-buffer", "--name", "review-desk-ws1", "--workspace", "ws-1"] },
        { command: "cmux", args: ["send-key", "--workspace", "ws-1", "enter"] }
      ])
      expect(cmux.screen({ id: "ws-1", machine: null }, 40)).toEqual({
        command: "cmux",
        args: ["read-screen", "--workspace", "ws-1"]
      })
    })
  )
})

describe("Orca", () => {
  it("keeps terminals that run a connected, writable agent", () => {
    const terminal = { handle: "o1", worktreePath: "/w/api", connected: true, writable: true, agentIdentity: "claude" }

    expect(
      orcaAgents([
        terminal,
        { ...terminal, handle: "o2", connected: false },
        { ...terminal, handle: "o3", writable: false },
        { handle: "o4", worktreePath: "/w/x", connected: true, writable: true }
      ])
    ).toEqual([{ pane: "orca:o1", cwd: "/w/api", status: "unknown" }])
  })

  it.effect("lists, sends with enter and reads the rendered screen with its CLI", () =>
    Effect.gen(function* () {
      const listed = {
        result: {
          terminals: [{ handle: "o1", worktreePath: "/w", connected: true, writable: true, agentIdentity: "codex" }]
        }
      }
      const run = answering(new Map([["orca terminal list --json", json(listed)]]))

      const found = yield* orca.list(envWith(run))

      expect(found).toEqual([{ pane: "orca:o1", cwd: "/w", status: "unknown" }])
      expect(orca.steps({ id: "o1", machine: null }, "hi")).toEqual([
        { command: "orca", args: ["terminal", "send", "--terminal", "o1", "--text", "hi", "--enter"] }
      ])
      expect(orca.screen({ id: "o1", machine: null }, 40)).toEqual({
        command: "orca",
        args: ["terminal", "read", "--terminal", "o1", "--screen"]
      })
    })
  )
})

describe("tmux", () => {
  it("keeps panes running a known agent program", () => {
    expect(tmuxPanes("%1\t/w/api\tclaude\n%2\t/w/web\tzsh\n\n%3\t/w/cli\tcodex", agentPrograms)).toEqual([
      { id: "%1", cwd: "/w/api" },
      { id: "%3", cwd: "/w/cli" }
    ])
  })

  it("tells from the bottom of the screen whether the agent is asking, working or waiting", () => {
    expect(screenStatus("old: esc to interrupt\n".repeat(1) + "\n".repeat(20) + "> ")).toBe("idle")
    expect(screenStatus("Bash(rm -rf build)\n Do you want to proceed?\n ❯ 1. Yes")).toBe("blocked")
    expect(screenStatus("✻ Thinking… (12s · esc to interrupt)")).toBe("working")
    expect(screenStatus("• Working (3s • Esc to interrupt)")).toBe("working")
    expect(screenStatus("> ")).toBe("idle")
  })

  it.effect("lists agent panes with what each is doing, unknown when the screen cannot be read", () =>
    Effect.gen(function* () {
      const run = answering(
        new Map([
          [
            "tmux list-panes -a -F #{pane_id}\t#{pane_current_path}\t#{pane_current_command}",
            "%1\t/w/api\tclaude\n%2\t/w/web\tcodex\n%3\t/w/x\tzsh"
          ],
          ["tmux capture-pane -p -t %1", "esc to interrupt"]
        ])
      )

      const found = yield* tmux.list(envWith(run))

      expect(found).toEqual([
        { pane: "tmux:%1", cwd: "/w/api", status: "working" },
        { pane: "tmux:%2", cwd: "/w/web", status: "unknown" }
      ])
    })
  )

  it("pastes as one block from stdin, presses enter and reads recent lines", () => {
    expect(tmux.steps({ id: "%3", machine: null }, "a\nb")).toEqual([
      { command: "tmux", args: ["load-buffer", "-b", "review-desk-3", "-"], stdin: "a\nb" },
      { command: "tmux", args: ["paste-buffer", "-p", "-d", "-b", "review-desk-3", "-t", "%3"] },
      { command: "tmux", args: ["send-keys", "-t", "%3", "Enter"] }
    ])
    expect(tmux.screen({ id: "%3", machine: null }, 40)).toEqual({
      command: "tmux",
      args: ["capture-pane", "-p", "-t", "%3", "-S", "-40"]
    })
  })
})

describe("Rex", () => {
  const where = { session: "session:01", block: "block:02", label: null }

  it("keeps terminal blocks with their labels", () => {
    expect(
      terminalBlocks("s", [
        { block_id: "b1", flavor: "terminal", label: "api" },
        { block_id: "b2", flavor: "terminal" },
        { block_id: "b3", flavor: "terminal", label: null },
        { block_id: "b4", flavor: "browser" }
      ])
    ).toEqual([
      { session: "s", block: "b1", label: "api" },
      { session: "s", block: "b2", label: null },
      { session: "s", block: "b3", label: null }
    ])
  })

  it("takes a block whose program is an agent, from the foreground or the child, where that program works", () => {
    expect(rexAgent(where, { foreground: { argv0: "/opt/bin/claude", cwd: "/w/api" } }, "idle", agentPrograms)).toEqual(
      [{ pane: "rex:session:01/block:02", cwd: "/w/api", status: "idle" }]
    )
    expect(
      rexAgent(
        { ...where, label: "auth" },
        { foreground: { argv0: "zsh", cwd: "/w" }, child: { argv0: "codex", cwd: "/w/cli" } },
        "working",
        agentPrograms
      )
    ).toEqual([{ pane: "rex:session:01/block:02", cwd: "/w/cli", status: "working", name: "auth" }])
    expect(rexAgent(where, { foreground: { argv0: "zsh", cwd: "/w" } }, "idle", agentPrograms)).toEqual([])
    expect(rexAgent(where, { foreground: { cwd: "/w" }, child: null }, "idle", agentPrograms)).toEqual([])
    expect(rexAgent(where, { foreground: { argv0: "claude" } }, "idle", agentPrograms)).toEqual([])
  })

  it("reads what the program reported through the Program Status Protocol", () => {
    expect(rexStatus({})).toBe("unknown")
    expect(rexStatus({ records: [{ state: "working", id: "build" }] })).toBe("unknown")
    expect(rexStatus({ records: [{ state: "working" }] })).toBe("working")
    expect(rexStatus({ records: [{ state: "idle" }, { state: "blocked", id: null }] })).toBe("blocked")
    expect(rexStatus({ records: [{ state: "done" }] })).toBe("idle")
  })

  it("addresses a block in its session, or by its id alone", () => {
    expect(rexTarget("session:01/block:02")).toEqual({ session: "session:01", block: "block:02" })
    expect(rexTarget("block:02")).toEqual({ session: "", block: "block:02" })
    expect(rex.screen({ id: "block:02", machine: null }, 40)).toEqual({
      command: "rex",
      args: ["capture", "-b", "block:02", "--trim", "--unwrap"]
    })
  })

  it("pastes as one block from stdin and presses enter", () => {
    expect(rex.steps({ id: "session:01/block:02", machine: null }, "a\nb")).toEqual([
      { command: "rex", args: ["send", "-s", "session:01", "-b", "block:02"], stdin: "\u001b[200~a\nb\u001b[201~" },
      { command: "rex", args: ["send-key", "-s", "session:01", "-b", "block:02", "enter"] }
    ])
  })

  it.effect("lists agents across sessions without starting a server, skipping blocks it cannot read", () =>
    Effect.gen(function* () {
      const run = answering(
        new Map([
          ["rex --autostart=false ls --json", json({ sessions: [{ session_id: "s1" }] })],
          [
            "rex block ls -s s1 --json",
            json({
              blocks: [
                { block_id: "b1", flavor: "terminal" },
                { block_id: "b2", flavor: "terminal" },
                { block_id: "b3", flavor: "terminal" },
                { block_id: "b4", flavor: "terminal" }
              ]
            })
          ],
          [call("b1", "process"), json({ foreground: { argv0: "claude", cwd: "/w/api" } })],
          [call("b1", "program_status"), json({ records: [{ state: "working" }] })],
          [call("b2", "process"), json({ foreground: { argv0: "codex", cwd: "/w/cli" } })],
          [call("b3", "process"), json({ foreground: { argv0: "zsh", cwd: "/w" } })]
        ])
      )

      const found = yield* rex.list(envWith(run))

      expect(found).toEqual([
        { pane: "rex:s1/b1", cwd: "/w/api", status: "working" },
        { pane: "rex:s1/b2", cwd: "/w/cli", status: "unknown" }
      ])
    })
  )
})

describe("Claude Code sessions", () => {
  const files = {
    readText: (file: string) =>
      file === "/c/s1.json"
        ? Effect.succeed(session("s1", { status: "busy", messagingSocketPath: "/sock/1" }))
        : file === "/c/s2.json"
          ? Effect.succeed(session("s2", { messagingSocketPath: "/sock/gone" }))
          : file === "/c/s3.json"
            ? Effect.succeed(session("s3", {}))
            : Effect.succeed("not json"),
    list: () => Effect.succeed(["s1.json", "s2.json", "s3.json", "s4.json", "notes.txt"]),
    exists: (file: string) => Effect.succeed(file === "/sock/1")
  }
  const claude = claudeHost("/c")

  it.effect("lists the sessions that have a live inbox, with what each is doing", () =>
    Effect.gen(function* () {
      const found = yield* claude.list(envWith(answering(new Map()), files))

      expect(claude.yieldsToTerminals).toBe(true)
      expect(found).toEqual([{ pane: "claude:s1", cwd: "/w/s1", status: "working" }])
    })
  )

  it.effect("hands a message to the session's inbox as one user line, and has no screen to read", () =>
    Effect.gen(function* () {
      const posted = yield* Ref.make<ReadonlyArray<string>>([])
      const env = {
        ...envWith(answering(new Map()), files),
        postLine: (socket: string, line: string) => Ref.update(posted, (all) => [...all, `${socket} ${line}`])
      }
      yield* claude.send(env, { id: "s1", machine: null }, "hello")
      const missing = yield* Effect.flip(claude.send(env, { id: "s2", machine: null }, "hello"))
      const screen = yield* Effect.flip(claude.read(env, { id: "s1", machine: null }, 10))

      const lines = yield* Ref.get(posted)

      expect(lines).toEqual([`/sock/1 ${inboxLine("hello")}`])
      expect(missing.message).toBe("the session has no inbox socket")
      expect(screen.message).toBe("a Claude Code session has no screen")
    })
  )

  it("writes the message as a user line the inbox can read", () => {
    expect(Schema.decodeSync(Schema.fromJsonString(InboxLine))(inboxLine("hello"))).toEqual({
      type: "user",
      message: { role: "user", content: "hello" }
    })
  })
})

const thread = (threadId: string, fields: object) => ({ threadId, title: threadId, status: "completed", ...fields })

const listing = (project: string) => `t3 thread list --project ${project} --json`

describe("T3 Code threads", () => {
  const web = json([
    thread("mcp:w1", { status: "running" }),
    thread("mcp:w2", { title: null }),
    thread("mcp:w3", { settled: true }),
    thread("mcp:w4", { archived: true }),
    thread("workflow:w5", { createdBy: "system" }),
    thread("mcp:w6", { parentThreadId: "mcp:w1" })
  ])
  const t3 = t3Host(["/w/web", "/w/api"])

  it.effect(
    "lists each project's open top-level threads in its folder, running ones as working, and leaves out settled, archived, workflow and child threads",
    () =>
      Effect.gen(function* () {
        const found = yield* t3.list(
          envWith(
            answering(
              new Map([
                [listing("/w/web"), web],
                [listing("/w/api"), json([thread("mcp:a1", {})])]
              ])
            )
          )
        )

        expect(found).toEqual([
          { pane: "t3:mcp:w1", cwd: "/w/web", status: "working", name: "mcp:w1" },
          { pane: "t3:mcp:w2", cwd: "/w/web", status: "idle" },
          { pane: "t3:mcp:a1", cwd: "/w/api", status: "idle", name: "mcp:a1" }
        ])
      })
  )

  it.effect("keeps the projects that answered when one is not a T3 Code project", () =>
    Effect.gen(function* () {
      const found = yield* t3.list(envWith(answering(new Map([[listing("/w/web"), web]]))))

      expect(found.map((agent) => agent.pane)).toEqual(["t3:mcp:w1", "t3:mcp:w2"])
    })
  )

  it.effect("does not answer when T3 Code lists nothing at all or the config names no projects", () =>
    Effect.gen(function* () {
      const none = envWith(answering(new Map()))
      const silent = yield* Effect.flip(t3.list(none))
      const unconfigured = yield* Effect.flip(t3Host([]).list(none))

      expect(silent).toEqual({ message: "T3 Code listed no threads for any project the config names" })
      expect(unconfigured).toEqual({ message: "the config names no T3 Code projects (t3Projects)" })
    })
  )

  it.effect("sends a message on stdin, so the thread gets it as its next turn", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<Step>>([])
      const run: Run = (step) =>
        Effect.as(
          Ref.update(sent, (steps) => [...steps, step]),
          ""
        )

      yield* t3.send(envWith(run), { id: "mcp:w1", machine: null }, "[review-desk] hi")
      const steps = yield* Ref.get(sent)

      expect(steps).toEqual([
        { command: "t3", args: ["thread", "send", "--mode", "auto", "mcp:w1", "-"], stdin: "[review-desk] hi" }
      ])
    })
  )

  it.effect("reads the end of a thread's latest messages", () =>
    Effect.gen(function* () {
      const text = yield* t3.read(
        envWith(answering(new Map([["t3 thread show mcp:w1 --messages 3", "one\ntwo\nthree\n"]]))),
        { id: "mcp:w1", machine: null },
        2
      )

      expect(text).toBe("two\nthree")
    })
  )

  it.effect("lists and sends to a thread on another machine by running t3 there through sth-seat", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<Step>>([])
      const listed = `sth-seat run devbox -n -- ${listing("/w/web")}`
      const devbox = answering(new Map([[listed, web]]))
      const run: Run = (step) =>
        Effect.andThen(
          Ref.update(sent, (steps) => [...steps, step]),
          Effect.orElseSucceed(devbox(step), () => "")
        )
      const onDevbox = envWith(runOnSeat("devbox", run))

      const found = yield* t3Host(["/w/web"]).list(onDevbox)
      yield* t3.send(onDevbox, { id: "mcp:w1", machine: "devbox" }, "[review-desk] hi")
      const steps = yield* Ref.get(sent)

      expect(found.map((agent) => agent.pane)).toEqual(["t3:mcp:w1", "t3:mcp:w2"])
      expect(steps.at(-1)).toEqual({
        command: "sth-seat",
        args: ["run", "devbox", "--", "t3", "thread", "send", "--mode", "auto", "mcp:w1", "-"],
        stdin: "[review-desk] hi"
      })
    })
  )
})

describe("a host plugin someone drops in", () => {
  const zellij = executableHost({ name: "zellij", command: ["/p/zellij-host", "--quiet"] })

  it("takes a file in the plugins folder as a plugin named after it, skipping hidden files", () => {
    expect(pluginFile("/home/plugins", "zellij.sh")).toEqual([{ name: "zellij", command: ["/home/plugins/zellij.sh"] }])
    expect(pluginFile("/home/plugins", "wezterm")).toEqual([{ name: "wezterm", command: ["/home/plugins/wezterm"] }])
    expect(pluginFile("/home/plugins", ".DS_Store")).toEqual([])
  })

  it("refuses a plugin with a bad name, a shipped host's name, or a name already taken", () => {
    expect(usablePlugins([spec("zellij"), spec("Zel lij"), spec("tmux"), spec("zellij"), spec("wezterm")])).toEqual({
      usable: [spec("zellij"), spec("wezterm")],
      refused: [
        { name: "Zel lij", reason: "a plugin name is lowercase letters, digits and dashes, starting with a letter" },
        { name: "tmux", reason: "a shipped host already has that name" },
        { name: "zellij", reason: "another plugin already has that name" }
      ]
    })
  })

  it.effect("lists through the executable's list command, telling it the agent programs", () =>
    Effect.gen(function* () {
      const told = yield* Ref.make("")
      const run: Run = (step) =>
        Ref.set(told, step.env?.["REVIEW_DESK_AGENT_PROGRAMS"] ?? "").pipe(
          Effect.as(
            json({
              agents: [
                { id: "main/1", cwd: "/w/api", status: "working", name: "auth" },
                { id: "main/2", cwd: "/w/web" }
              ]
            })
          )
        )
      const found = yield* zellij.list(envWith(run))

      expect(found).toEqual([
        { pane: "zellij:main/1", cwd: "/w/api", status: "working", name: "auth" },
        { pane: "zellij:main/2", cwd: "/w/web", status: "unknown" }
      ])
      const programs = yield* Ref.get(told)

      expect(programs.split(",")).toContain("claude")
      expect(zellij.title).toBe("the zellij plugin")
    })
  )

  it("sends the message on stdin and reads with the number of lines", () => {
    expect(zellij.steps({ id: "main/1", machine: null }, "a\nb")).toEqual([
      { command: "/p/zellij-host", args: ["--quiet", "send", "main/1"], stdin: "a\nb" }
    ])
    expect(zellij.screen({ id: "main/1", machine: null }, 40)).toEqual({
      command: "/p/zellij-host",
      args: ["--quiet", "read", "main/1", "40"]
    })
  })
})
