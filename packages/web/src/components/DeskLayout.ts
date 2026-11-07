import type { Html, HtmlBuilder } from "foldkit/html"
import type { Child } from "@seethruhead/sth-ui/core/content.ts"
import { gridCol } from "@seethruhead/sth-ui/core/components/Grid/Grid.ts"
import type * as ScrollArea from "@seethruhead/sth-ui/core/components/ScrollArea/model.ts"
import { ui } from "../theme/ui.ts"

export type DeskLayoutProps<M> = {
  readonly header: Child
  readonly alerts: ReadonlyArray<Child>
  readonly main: ReadonlyArray<Child>
  readonly sidebar: Child
  readonly sidebarScroll: {
    readonly model: ScrollArea.Model
    readonly toParentMessage: (message: ScrollArea.Message) => M
  }
}

const wide = "md"

export const DeskLayout = <M>(h: HtmlBuilder<M>, props: DeskLayoutProps<M>): Html =>
  ui.Container(h, {
    size: 1600,
    px: { base: "sm", [wide]: "xl" },
    py: "lg",
    children: [
      ui.Stack(h, {
        gap: "lg",
        children: [
          props.header,
          ui.Grid(h, {
            gutter: "xl",
            align: "stretch",
            overflow: "visible",
            children: [
              gridCol({
                span: { base: 12, [wide]: "auto" },
                order: { base: 2, [wide]: 1 },
                children: [
                  ui.Box(h, {
                    component: "main",
                    children: [ui.Stack(h, { gap: "xl", children: [...props.alerts, ...props.main] })]
                  })
                ]
              }),
              gridCol({
                span: { base: 12, [wide]: "content" },
                order: { base: 1, [wide]: 2 },
                children: [
                  ui.Box(h, {
                    w: { base: "100%", [wide]: 400 },
                    pos: { base: "static", [wide]: "sticky" },
                    top: 16,
                    children: [
                      ui.ScrollAreaAutosize(h, {
                        ...props.sidebarScroll,
                        mah: { base: "none", [wide]: "calc(100vh - 32px)" },
                        children: [props.sidebar]
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  })
