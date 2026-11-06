import type { Html, HtmlBuilder } from "foldkit/html"
import { ui } from "../theme/ui.ts"
import { Nothing } from "./Nothing.ts"

export type AlertProps<M> = {
  readonly tone: "error" | "warning"
  readonly text: string
  readonly onDismiss?: M
}

export const Alert = <M>(h: HtmlBuilder<M>, props: AlertProps<M>): Html =>
  ui.Paper(h, {
    withBorder: true,
    radius: "md",
    p: "sm",
    bg: props.tone === "error" ? "light-dark(#fff5f5, #2c1a1a)" : "light-dark(#fff9db, #2b2611)",
    attributes: { root: { role: "alert" } },
    children: [
      ui.Group(h, {
        justify: "space-between",
        wrap: "nowrap",
        children: [
          ui.Text(h, { size: "sm", fw: 500, children: [props.text] }),
          props.onDismiss === undefined
            ? Nothing(h)
            : ui.Button(h, {
                size: "xs",
                variant: "subtle",
                color: "gray",
                onClick: props.onDismiss,
                children: ["Dismiss"]
              })
        ]
      })
    ]
  })
