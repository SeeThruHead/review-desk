import * as stylex from "@stylexjs/stylex"
import type { Outcome, Settled } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { colors } from "@seethruhead/sth-ui/core/theme/tokens.stylex.ts"
import { ui } from "../theme/ui.ts"
import { Nothing } from "./Nothing.ts"

const styles = stylex.create({
  summary: { cursor: "pointer", fontSize: "0.875rem", color: colors.dimmed, userSelect: "none" },
  list: { listStyle: "none", margin: "8px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: "8px" },
  item: { display: "grid", gridTemplateColumns: "auto 1fr", columnGap: "8px", rowGap: "2px", alignItems: "baseline" },
  path: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "0.75rem", gridColumn: "2" },
  note: { gridColumn: "2" }
})

const outcomeLabel: { readonly [O in Outcome]: string } = { fixed: "Fixed", answered: "Answered", dropped: "Dropped" }

const outcomeColor: { readonly [O in Outcome]: string } = { fixed: "green", answered: "blue", dropped: "gray" }

const countText = (count: number): string =>
  count === 1 ? "1 thread settled by agents" : `${count} threads settled by agents`

const Item = <M>(h: HtmlBuilder<M>, thread: Settled): Html =>
  h.li(
    [h.Class(stylexClass(styles.item))],
    [
      ui.Badge(h, {
        size: "xs",
        variant: "light",
        color: outcomeColor[thread.outcome],
        children: [outcomeLabel[thread.outcome]]
      }),
      h.code([h.Class(stylexClass(styles.path))], [thread.thread]),
      h.span([h.Class(stylexClass(styles.note))], [ui.Text(h, { size: "sm", children: [thread.note] })])
    ]
  )

export const SettledList = <M>(h: HtmlBuilder<M>, props: { readonly settled: ReadonlyArray<Settled> }): Html =>
  props.settled.length === 0
    ? Nothing(h)
    : h.details(
        [],
        [
          h.summary([h.Class(stylexClass(styles.summary))], [countText(props.settled.length)]),
          h.ul(
            [h.Class(stylexClass(styles.list))],
            props.settled.map((thread) => Item(h, thread))
          )
        ]
      )
