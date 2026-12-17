import type { AgentTarget } from "./Remote.ts"

type Reachable = { readonly name: string; readonly pane: string; readonly machine: string | null }

export type Picked<A> =
  | { readonly _tag: "One"; readonly agent: A }
  | { readonly _tag: "None" }
  | { readonly _tag: "Refused"; readonly reason: string }

const placeText = (agent: Reachable): string => (agent.machine === null ? agent.pane : `${agent.machine} ${agent.pane}`)

export const pickAgent = <A extends Reachable>(wanted: string, agents: ReadonlyArray<A>): Picked<A> => {
  const matches = agents.filter((agent) => agent.name === wanted || agent.pane === wanted)
  const only = matches[0]
  if (matches.length > 1)
    return {
      _tag: "Refused",
      reason: `${matches.length} agents are called ${wanted} (${matches.map(placeText).join(", ")}); name one by its address`
    }
  if (only !== undefined) return { _tag: "One", agent: only }

  return { _tag: "None" }
}

export type Targeted =
  | { readonly _tag: "Target"; readonly target: AgentTarget }
  | { readonly _tag: "Refused"; readonly reason: string }

export const targetOf = (wanted: string, picked: Picked<Reachable>): Targeted => {
  if (picked._tag === "Refused") return picked
  if (picked._tag === "One")
    return { _tag: "Target", target: { machine: picked.agent.machine, pane: picked.agent.pane } }

  return { _tag: "Target", target: { machine: null, pane: wanted } }
}

export const targetFor = (wanted: string, agents: ReadonlyArray<Reachable>): Targeted =>
  targetOf(wanted, pickAgent(wanted, agents))
