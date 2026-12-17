import type { AgentHost, Found } from "./Host.ts"
import { claudeHost } from "./hosts/Claude.ts"
import { cmux } from "./hosts/Cmux.ts"
import { orca } from "./hosts/Orca.ts"
import { rex } from "./hosts/Rex.ts"
import { t3Host } from "./hosts/T3.ts"
import { tmux } from "./hosts/Tmux.ts"

export type HostPlaces = { readonly claudeSessions: string; readonly t3Projects: ReadonlyArray<string> }

export const shippedHosts = (places: HostPlaces): ReadonlyArray<AgentHost> => [
  cmux,
  orca,
  rex,
  tmux,
  claudeHost(places.claudeSessions),
  t3Host(places.t3Projects)
]

export const enabledHosts = (
  hosts: ReadonlyArray<AgentHost>,
  chosen: ReadonlyArray<string> | undefined
): ReadonlyArray<AgentHost> => (chosen === undefined ? hosts : hosts.filter((host) => chosen.includes(host.name)))

export const prefixesOf = (hosts: ReadonlyArray<AgentHost>): ReadonlyArray<string> => hosts.map((host) => host.name)

export type HostAnswer = { readonly host: AgentHost; readonly agents: ReadonlyArray<Found> }

export type HostedAgent = { readonly host: string; readonly found: Found }

const hostedBy = (answer: HostAnswer): ReadonlyArray<HostedAgent> =>
  answer.agents.map((found) => ({ host: answer.host.name, found }))

export const yieldToTerminals = (answers: ReadonlyArray<HostAnswer>): ReadonlyArray<HostedAgent> => {
  const terminals = answers.filter((one) => !one.host.yieldsToTerminals).flatMap(hostedBy)
  const yielding = answers
    .filter((one) => one.host.yieldsToTerminals)
    .flatMap(hostedBy)
    .filter((agent) => !terminals.some((terminal) => terminal.found.cwd === agent.found.cwd))

  return [...terminals, ...yielding]
}
