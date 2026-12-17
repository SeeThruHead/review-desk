import { Option } from "effect"

export const shippedHostNames = ["cmux", "orca", "rex", "tmux", "claude", "t3"] as const

export type ShippedHostName = (typeof shippedHostNames)[number]

export type Address = { readonly host: string; readonly id: string }

export const parseAddress = (text: string, prefixes: ReadonlyArray<string>): Option.Option<Address> =>
  Option.map(Option.fromUndefinedOr(prefixes.find((prefix) => text.startsWith(`${prefix}:`))), (host) => ({
    host,
    id: text.slice(host.length + 1)
  }))

export type CallerEnv = {
  readonly t3Thread: Option.Option<string>
  readonly cmuxWorkspace: Option.Option<string>
  readonly orcaTerminal: Option.Option<string>
  readonly rexBlock: Option.Option<{ readonly session: string; readonly block: string }>
  readonly tmuxPane: Option.Option<string>
  readonly claudeSession: Option.Option<string>
}

export const callerAddress = (env: CallerEnv): Option.Option<string> =>
  Option.firstSomeOf([
    Option.map(env.t3Thread, (id) => `t3:${id}`),
    Option.map(env.cmuxWorkspace, (id) => `cmux:${id}`),
    Option.map(env.orcaTerminal, (id) => `orca:${id}`),
    Option.map(env.rexBlock, ({ session, block }) => `rex:${session}/${block}`),
    Option.map(env.tmuxPane, (id) => `tmux:${id}`),
    Option.map(env.claudeSession, (id) => `claude:${id}`)
  ])
