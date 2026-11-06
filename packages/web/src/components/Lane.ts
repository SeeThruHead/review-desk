import type { Html, HtmlBuilder } from "foldkit/html"
import type { Child } from "@sth-ui/core/content.ts"
import { ui } from "../theme/ui.ts"

export type LaneProps = {
  readonly title: string
  readonly hint: string
  readonly count: number
  readonly children: ReadonlyArray<Child>
}

export const Lane = <M>(h: HtmlBuilder<M>, props: LaneProps): Html =>
  ui.Paper(h, {
    component: "section",
    radius: "md",
    p: "sm",
    bg: "light-dark(var(--sth-color-gray-0, #f8f9fa), var(--sth-color-dark-7, #1a1b1e))",
    attributes: { root: { "aria-label": props.title } },
    children: [
      ui.Stack(h, {
        gap: "sm",
        children: [
          ui.Stack(h, {
            gap: 0,
            children: [
              ui.Group(h, {
                gap: "xs",
                children: [
                  ui.Text(h, { fw: 600, size: "sm", children: [props.title] }),
                  ui.Badge(h, { size: "sm", variant: "default", children: [String(props.count)] })
                ]
              }),
              ui.Text(h, { size: "xs", c: "dimmed", children: [props.hint] })
            ]
          }),
          props.children.length === 0
            ? ui.Text(h, { size: "sm", c: "dimmed", fs: "italic", children: ["Nothing here"] })
            : ui.Stack(h, { gap: "sm", children: props.children })
        ]
      })
    ]
  })
