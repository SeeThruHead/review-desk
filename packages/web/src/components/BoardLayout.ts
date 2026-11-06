import type { Html, HtmlBuilder } from "foldkit/html"
import type { Child } from "@sth-ui/core/content.ts"
import { ui } from "../theme/ui.ts"

export type BoardLayoutProps = {
  readonly header: Child
  readonly alerts: ReadonlyArray<Child>
  readonly queue: Child
  readonly lanes: Child
}

export const BoardLayout = <M>(h: HtmlBuilder<M>, props: BoardLayoutProps): Html =>
  h.main(
    [],
    [
      ui.Container(h, {
        size: "xl",
        py: "lg",
        children: [ui.Stack(h, { gap: "lg", children: [props.header, ...props.alerts, props.queue, props.lanes] })]
      })
    ]
  )

export const LaneGrid = <M>(h: HtmlBuilder<M>, props: { readonly children: ReadonlyArray<Child> }): Html =>
  ui.Stack(h, {
    gap: "sm",
    attributes: { root: { role: "region", "aria-label": "Pipeline" } },
    children: [
      ui.Title(h, { order: 2, size: "h4", children: ["Pipeline"] }),
      ui.SimpleGrid(h, {
        type: "container",
        minColWidth: "260px",
        autoFlow: "auto-fill",
        spacing: "sm",
        children: props.children
      })
    ]
  })
