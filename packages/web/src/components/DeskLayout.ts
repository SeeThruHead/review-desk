import * as stylex from "@stylexjs/stylex"
import type { Html, HtmlBuilder } from "foldkit/html"
import type { Child } from "@seethruhead/sth-ui/core/content.ts"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { ui } from "../theme/ui.ts"

const styles = stylex.create({
  frame: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) 400px", "@media (max-width: 900px)": "minmax(0, 1fr)" },
    gap: "24px",
    alignItems: "start",
    paddingInline: { default: "32px", "@media (max-width: 900px)": "12px" },
    paddingBlock: "20px",
    maxWidth: "1600px",
    marginInline: "auto"
  },
  sidebar: {
    position: { default: "sticky", "@media (max-width: 900px)": "static" },
    top: "16px",
    width: { default: "400px", "@media (max-width: 900px)": "auto" },
    maxHeight: { default: "calc(100vh - 32px)", "@media (max-width: 900px)": "none" },
    overflowY: "auto",
    order: { default: 2, "@media (max-width: 900px)": 0 }
  },
  main: { minWidth: 0, order: 1 }
})

export type DeskLayoutProps = {
  readonly header: Child
  readonly alerts: ReadonlyArray<Child>
  readonly main: ReadonlyArray<Child>
  readonly sidebar: Child
}

export const DeskLayout = <M>(h: HtmlBuilder<M>, props: DeskLayoutProps): Html =>
  h.div(
    [],
    [
      h.div(
        [h.Style({ paddingInline: "32px", paddingTop: "20px", maxWidth: "1600px", marginInline: "auto" })],
        [props.header]
      ),
      h.div(
        [h.Class(stylexClass(styles.frame))],
        [
          h.main(
            [h.Class(stylexClass(styles.main))],
            [ui.Stack(h, { gap: "xl", children: [...props.alerts, ...props.main] })]
          ),
          h.div([h.Class(stylexClass(styles.sidebar))], [props.sidebar])
        ]
      )
    ]
  )
