import type { Card } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { Alert } from "../../components/Alert.ts"
import { BoardLayout, LaneGrid } from "../../components/BoardLayout.ts"
import { Connecting } from "../../components/Connecting.ts"
import { DeskHeader } from "../../components/DeskHeader.ts"
import { Lane } from "../../components/Lane.ts"
import { PullCard } from "../../components/PullCard.ts"
import { ReadyQueue, VerdictGroup } from "../../components/ReadyQueue.ts"
import { ui } from "../../theme/ui.ts"
import { Message } from "./message.ts"
import { type LaneName, type Model, laneCards, polledText, readyCount, readyGroups, workingCount } from "./model.ts"

const laneText: { readonly [L in LaneName]: { readonly title: string; readonly hint: string } } = {
  waiting: { title: "Waiting for review", hint: "No reviewer asked yet" },
  requested: { title: "Review requested", hint: "Waiting for a desk to pick it up" },
  reviewing: { title: "Agent reviewing", hint: "An agent is doing the first review" },
  talking: { title: "Agents talking", hint: "Agents trading fixes, up to the round limit" },
  "with-them": { title: "Ready for their review", hint: "Agents settled; the reviewer's human is next" },
  reviewed: { title: "Human reviewed", hint: "A person has reviewed it" },
  merged: { title: "Merged", hint: "Recently merged" }
}

const cardView = (h: HtmlBuilder<Message>, card: Card, sidediff: boolean): Html =>
  PullCard(h, { card, sidediff, onOpenInSidediff: Message.ClickedOpenInSidediff({ key: card.key }) })

const alerts = (model: Model, h: HtmlBuilder<Message>): ReadonlyArray<Html> => [
  ...(model.connection === "lost"
    ? [Alert(h, { tone: "warning", text: "Lost the connection to your desk. Showing the last board; reconnecting." })]
    : []),
  ...(model.notice === null
    ? []
    : [Alert(h, { tone: "error", text: model.notice, onDismiss: Message.DismissedNotice() })])
]

const boardView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const board = model.board

  if (board === null)
    return BoardLayout(h, {
      header: DeskHeader(h, { desk: "", ready: 0, working: 0, polled: "Not checked yet" }),
      alerts: alerts(model, h),
      queue: Connecting(h),
      lanes: ""
    })

  return BoardLayout(h, {
    header: DeskHeader(h, {
      desk: board.desk,
      ready: readyCount(board),
      working: workingCount(board),
      polled: polledText(board)
    }),
    alerts: alerts(model, h),
    queue: ReadyQueue(h, {
      count: readyCount(board),
      children: readyGroups(board).map((group) =>
        VerdictGroup(h, {
          verdict: group.verdict,
          children: group.cards.map((card) => cardView(h, card, board.sidediff))
        })
      )
    }),
    lanes: LaneGrid(h, {
      children: laneCards(board).map((lane) =>
        Lane(h, {
          title: laneText[lane.lane].title,
          hint: laneText[lane.lane].hint,
          count: lane.cards.length,
          children: lane.cards.map((card) => cardView(h, card, board.sidediff))
        })
      )
    })
  })
}

export const view = (model: Model, h: HtmlBuilder<Message>): Html =>
  ui.ThemeProvider(h, { colorScheme: "auto", children: [boardView(model, h)] })
