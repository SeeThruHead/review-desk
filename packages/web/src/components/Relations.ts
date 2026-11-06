import * as stylex from "@stylexjs/stylex"
import type { Relation, RelationKind } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { ui } from "../theme/ui.ts"
import { Nothing } from "./Nothing.ts"

const styles = stylex.create({
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "6px" }
})

const kindText: { readonly [K in RelationKind]: string } = {
  "stacked-on": "Stacked on",
  "conflicts-with": "Conflicts with",
  "depends-on": "Merge after"
}

const kindColor: { readonly [K in RelationKind]: string } = {
  "stacked-on": "violet",
  "conflicts-with": "red",
  "depends-on": "gray"
}

export const RelationList = <M>(h: HtmlBuilder<M>, props: { readonly relations: ReadonlyArray<Relation> }): Html =>
  props.relations.length === 0
    ? Nothing(h)
    : h.ul(
        [h.AriaLabel("Related pull requests"), h.Class(stylexClass(styles.list))],
        props.relations.map((relation) =>
          h.li(
            [],
            [
              ui.Badge(h, {
                size: "sm",
                variant: "outline",
                color: kindColor[relation.kind],
                children: [`${kindText[relation.kind]} ${relation.label}`]
              })
            ]
          )
        )
      )
