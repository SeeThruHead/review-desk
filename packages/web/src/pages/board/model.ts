import { Board, type Card, type Verdict } from "@review-desk/contract/Board.ts"
import { DateTime, Schema } from "effect"

export const Connection = Schema.Literals(["connecting", "live", "lost"])

export const Model = Schema.Struct({
  connection: Connection,
  board: Schema.NullOr(Board),
  notice: Schema.NullOr(Schema.String)
})
export type Model = typeof Model.Type

export const connecting: Model = { connection: "connecting", board: null, notice: null }

export type LaneName = "waiting" | "requested" | "reviewing" | "talking" | "with-them" | "reviewed" | "merged"

export const laneOrder: ReadonlyArray<LaneName> = [
  "waiting",
  "requested",
  "reviewing",
  "talking",
  "with-them",
  "reviewed",
  "merged"
]

const verdictOrder: ReadonlyArray<Verdict> = ["architecture", "look", "skim"]

const laneOf = (card: Card): LaneName | undefined => {
  if (card.stage !== "ready") return card.stage
  if (card.role === "author") return "with-them"

  return undefined
}

const isReadyForMe = (card: Card): boolean => laneOf(card) === undefined

const verdictOf = (card: Card): Verdict => card.triage?.verdict ?? "look"

const readyInOrder = (board: Board): ReadonlyArray<Card> => {
  const ready = board.cards.filter(isReadyForMe)
  const ordered = board.ready.flatMap((key) => ready.filter((card) => card.key === key))

  return [...ordered, ...ready.filter((card) => !board.ready.includes(card.key))]
}

export const readyGroups = (
  board: Board
): ReadonlyArray<{ readonly verdict: Verdict; readonly cards: ReadonlyArray<Card> }> => {
  const ready = readyInOrder(board)

  return verdictOrder
    .map((verdict) => ({ verdict, cards: ready.filter((card) => verdictOf(card) === verdict) }))
    .filter((group) => group.cards.length > 0)
}

export const readyCount = (board: Board): number => board.cards.filter(isReadyForMe).length

export const workingCount = (board: Board): number => board.cards.filter((card) => card.agent?.working === true).length

export const laneCards = (
  board: Board
): ReadonlyArray<{ readonly lane: LaneName; readonly cards: ReadonlyArray<Card> }> =>
  laneOrder.map((lane) => ({ lane, cards: board.cards.filter((card) => laneOf(card) === lane) }))

const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" })

export const polledText = (board: Board): string =>
  board.polledAt === null
    ? "Not checked yet"
    : `Checked ${clock.format(DateTime.toDateUtc(DateTime.makeUnsafe(board.polledAt)))}`
