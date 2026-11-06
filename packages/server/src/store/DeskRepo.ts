import { Settled, Triage } from "@review-desk/contract/Board.ts"
import { type PrKey, SessionName } from "@review-desk/contract/Ids.ts"
import { SeenBranch } from "@review-desk/domain/Branches.ts"
import { Context, DateTime, Effect, Layer, Schema } from "effect"
import { SqlClient } from "effect/sql"

export class DeskRepoError extends Schema.TaggedError<DeskRepoError, { readonly brand: unique symbol }>()(
  "DeskRepoError",
  {
    cause: Schema.Defect()
  }
) {
  override get message() {
    return "Review Desk could not read or write its own records"
  }
}

const ClaimRow = Schema.Struct({ pull: Schema.String, session: SessionName })
const TriageRow = Schema.Struct({
  pull: Schema.String,
  verdict: Triage.fields.verdict,
  reason: Triage.fields.reason,
  settled: Schema.fromJsonString(Schema.Array(Settled))
})
const PullRow = Schema.Struct({ pull: Schema.String, checks: Schema.String })
const ItemRow = Schema.Struct({ pull: Schema.String, item: Schema.String })
const BranchRow = Schema.Struct({
  branch: Schema.String,
  done: Schema.fromJsonString(SeenBranch.fields.done),
  failing: Schema.fromJsonString(SeenBranch.fields.failing)
})

export type Records = {
  readonly claims: ReadonlyMap<string, SessionName>
  readonly triage: ReadonlyMap<string, { readonly triage: Triage; readonly settled: ReadonlyArray<Settled> }>
  readonly known: ReadonlyMap<string, string>
  readonly seen: ReadonlySet<string>
}

const failed = Effect.mapError((cause: unknown) => new DeskRepoError({ cause }))

export class DeskRepo extends Context.Service<
  DeskRepo,
  {
    readonly records: Effect.Effect<Records, DeskRepoError>
    readonly claim: (pull: PrKey, session: SessionName) => Effect.Effect<void, DeskRepoError>
    readonly saveTriage: (
      pull: PrKey,
      triage: Triage,
      settled: ReadonlyArray<Settled>
    ) => Effect.Effect<void, DeskRepoError>
    readonly remember: (pull: PrKey, checks: string, items: ReadonlyArray<string>) => Effect.Effect<void, DeskRepoError>
    readonly branches: Effect.Effect<ReadonlyMap<string, SeenBranch>, DeskRepoError>
    readonly saveBranch: (branch: string, seen: SeenBranch) => Effect.Effect<void, DeskRepoError>
  }
>()("review-desk/server/DeskRepo") {
  static readonly layer = Layer.effect(
    DeskRepo,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient
      const now = Effect.map(DateTime.now, DateTime.formatIso)

      const records = Effect.gen(function* () {
        const [claims, triage, pulls, items] = yield* Effect.all([
          sql`SELECT pull, session FROM claims`.pipe(
            Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(ClaimRow)))
          ),
          sql`SELECT pull, verdict, reason, settled FROM triage`.pipe(
            Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(TriageRow)))
          ),
          sql`SELECT pull, checks FROM pulls`.pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(PullRow)))),
          sql`SELECT pull, item FROM seen_items`.pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(ItemRow))))
        ])

        return {
          claims: new Map(claims.map((row) => [row.pull, row.session])),
          triage: new Map(
            triage.map((row) => [
              row.pull,
              { triage: { verdict: row.verdict, reason: row.reason }, settled: row.settled }
            ])
          ),
          known: new Map(pulls.map((row) => [row.pull, row.checks])),
          seen: new Set(items.map((row) => `${row.pull} ${row.item}`))
        }
      }).pipe(failed, Effect.withSpan("DeskRepo.records"))

      const claim = Effect.fn("DeskRepo.claim")(function* (pull: PrKey, session: SessionName) {
        const at = yield* now
        yield* sql`INSERT INTO claims (pull, session, claimed_at) VALUES (${pull}, ${session}, ${at})
          ON CONFLICT (pull) DO UPDATE SET session = excluded.session, claimed_at = excluded.claimed_at`
      }, failed)

      const saveTriage = Effect.fn("DeskRepo.saveTriage")(function* (
        pull: PrKey,
        triage: Triage,
        settled: ReadonlyArray<Settled>
      ) {
        const at = yield* now
        const settledJson = yield* Schema.encodeEffect(Schema.fromJsonString(Schema.Array(Settled)))(settled)
        yield* sql`INSERT INTO triage (pull, verdict, reason, settled, reported_at) VALUES (${pull}, ${triage.verdict}, ${triage.reason}, ${settledJson}, ${at})
          ON CONFLICT (pull) DO UPDATE SET verdict = excluded.verdict, reason = excluded.reason, settled = excluded.settled, reported_at = excluded.reported_at`
      }, failed)

      const remember = Effect.fn("DeskRepo.remember")(function* (
        pull: PrKey,
        checks: string,
        items: ReadonlyArray<string>
      ) {
        const at = yield* now
        yield* sql.withTransaction(
          Effect.gen(function* () {
            yield* sql`INSERT INTO pulls (pull, first_seen, checks) VALUES (${pull}, ${at}, ${checks})
              ON CONFLICT (pull) DO UPDATE SET checks = excluded.checks`
            yield* Effect.forEach(
              items,
              (item) => sql`INSERT OR IGNORE INTO seen_items (pull, item) VALUES (${pull}, ${item})`,
              { discard: true }
            )
          })
        )
      }, failed)

      const branches = sql`SELECT branch, done, failing FROM branches`.pipe(
        Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(BranchRow))),
        Effect.map((rows) => new Map(rows.map((row) => [row.branch, { done: row.done, failing: row.failing }]))),
        failed,
        Effect.withSpan("DeskRepo.branches")
      )

      const saveBranch = Effect.fn("DeskRepo.saveBranch")(function* (branch: string, seen: SeenBranch) {
        const done = yield* Schema.encodeEffect(BranchRow.fields.done)(seen.done)
        const failing = yield* Schema.encodeEffect(BranchRow.fields.failing)(seen.failing)
        yield* sql`INSERT INTO branches (branch, done, failing) VALUES (${branch}, ${done}, ${failing})
          ON CONFLICT (branch) DO UPDATE SET done = excluded.done, failing = excluded.failing`
      }, failed)

      return DeskRepo.of({ records, claim, saveTriage, remember, branches, saveBranch })
    })
  )
}
