import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { Board, Settled, Verdict } from "./Board.ts"
import { PrKey, SessionName, Text } from "./Ids.ts"

export class UnknownPull extends Schema.TaggedError<UnknownPull, { readonly brand: unique symbol }>()("UnknownPull", {
  key: PrKey
}) {
  override get message() {
    return `Review Desk is not watching ${this.key}; check the repository is in the config and the pull request is open`
  }
}

export class SidediffFailed extends Schema.TaggedError<SidediffFailed, { readonly brand: unique symbol }>()(
  "SidediffFailed",
  { key: PrKey, reason: Text }
) {
  override get message() {
    return `sidediff could not open ${this.key}: ${this.reason}`
  }
}

export class NotConfigured extends Schema.TaggedError<NotConfigured, { readonly brand: unique symbol }>()(
  "NotConfigured",
  { feature: Text }
) {
  override get message() {
    return `${this.feature} is not set up in the Review Desk config`
  }
}

export class DeliveryFailed extends Schema.TaggedError<DeliveryFailed, { readonly brand: unique symbol }>()(
  "DeliveryFailed",
  { key: PrKey, reason: Text }
) {
  override get message() {
    return `Review Desk could not hand ${this.key} to an agent: ${this.reason}`
  }
}

export const TriageReport = Schema.Struct({
  key: PrKey,
  verdict: Verdict,
  reason: Text,
  settled: Schema.Array(Settled)
})
export type TriageReport = typeof TriageReport.Type

export const DeskRpcs = RpcGroup.make(
  Rpc.make("WatchBoard", { success: Board, stream: true }),
  Rpc.make("OpenInSidediff", {
    payload: { key: PrKey },
    error: Schema.Union([UnknownPull, SidediffFailed, NotConfigured])
  }),
  Rpc.make("ReportTriage", { payload: TriageReport, error: UnknownPull }),
  Rpc.make("Claim", {
    payload: { key: PrKey, session: Schema.NullOr(SessionName) },
    error: Schema.Union([UnknownPull, DeliveryFailed])
  })
)
