import * as stylex from "@stylexjs/stylex"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { ui } from "../theme/ui.ts"

const styles = stylex.create({
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "light-dark(#dee2e6, #373a40)",
    borderRadius: "8px",
    overflow: "hidden",
    backgroundColor: "light-dark(#fff, #1a1b1e)"
  }
})

export type SectionProps = {
  readonly title: string
  readonly hint: string
  readonly count: number
  readonly children: ReadonlyArray<Html>
}

export const Section = <M>(h: HtmlBuilder<M>, props: SectionProps): Html =>
  h.section(
    [h.AriaLabel(props.title)],
    [
      ui.Stack(h, {
        gap: "xs",
        children: [
          ui.Group(h, {
            gap: "xs",
            align: "baseline",
            children: [
              ui.Title(h, {
                order: 2,
                size: "h4",
                children: [
                  props.title,
                  " ",
                  ui.Badge(h, { size: "sm", variant: "default", children: [String(props.count)] })
                ]
              }),
              ui.Text(h, { size: "sm", c: "dimmed", children: [props.hint] })
            ]
          }),
          props.children.length === 0
            ? ui.Text(h, { size: "sm", c: "dimmed", fs: "italic", children: ["Nothing here"] })
            : h.ul([h.Class(stylexClass(styles.list))], props.children)
        ]
      })
    ]
  )
