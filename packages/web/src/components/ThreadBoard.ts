import * as stylex from "@stylexjs/stylex"
import type { Outcome, ThreadStatus, ThreadView } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { colors } from "@seethruhead/sth-ui/core/theme/tokens.stylex.ts"
import { ui } from "../theme/ui.ts"

const styles = stylex.create({
  board: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" },
  column: { display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "6px" },
  item: {
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors.defaultBorder,
    borderRadius: "6px",
    padding: "8px",
    backgroundColor: colors.default,
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  path: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "0.75rem", overflowWrap: "anywhere" }
})

const columns: ReadonlyArray<{ readonly status: ThreadStatus; readonly title: string }> = [
  { status: "open", title: "Open" },
  { status: "settled", title: "Settled" },
  { status: "for-you", title: "Left for you" }
]

const outcomeLabel: { readonly [O in Outcome]: string } = { fixed: "Fixed", answered: "Answered", dropped: "Dropped" }

const tagOf = (thread: ThreadView): string => {
  if (thread.outcome !== null) return outcomeLabel[thread.outcome]
  if (thread.turn === "mine") return `Your agent's turn, round ${thread.round}`
  if (thread.turn === "theirs") return `Their agent's turn, round ${thread.round}`

  return `Used all rounds (${thread.round})`
}

const Item = <M>(h: HtmlBuilder<M>, thread: ThreadView): Html =>
  h.li(
    [h.Class(stylexClass(styles.item))],
    [
      h.code([h.Class(stylexClass(styles.path))], [thread.thread]),
      ui.Text(h, { size: "xs", c: "dimmed", children: [tagOf(thread)] }),
      ui.Text(h, { size: "sm", children: [thread.latest] })
    ]
  )

const Column = <M>(h: HtmlBuilder<M>, title: string, threads: ReadonlyArray<ThreadView>): Html =>
  h.div(
    [h.Class(stylexClass(styles.column))],
    [
      ui.Text(h, { size: "xs", fw: 700, tt: "uppercase", c: "dimmed", children: [`${title} ${threads.length}`] }),
      h.ul(
        [h.AriaLabel(`${title}, ${threads.length}`), h.Class(stylexClass(styles.list))],
        threads.map((thread) => Item(h, thread))
      )
    ]
  )

export const ThreadBoard = <M>(h: HtmlBuilder<M>, props: { readonly threads: ReadonlyArray<ThreadView> }): Html =>
  props.threads.length === 0
    ? ui.Text(h, { size: "sm", c: "dimmed", children: ["No agent threads yet"] })
    : h.div(
        [h.Class(stylexClass(styles.board))],
        columns.map((column) =>
          Column(
            h,
            column.title,
            props.threads.filter((thread) => thread.status === column.status)
          )
        )
      )
