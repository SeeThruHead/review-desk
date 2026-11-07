import * as stylex from "@stylexjs/stylex"
import type { Card, Stage } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { colors } from "@seethruhead/sth-ui/core/theme/tokens.stylex.ts"
import { palette } from "@seethruhead/sth-ui/core/theme/palette.stylex.ts"
import { ui } from "../theme/ui.ts"
import { AgentStatus } from "./AgentStatus.ts"
import { ChecksBadge } from "./Checks.ts"
import { RelationList } from "./Relations.ts"
import { ThreadBoard } from "./ThreadBoard.ts"
import { VerdictBadge } from "./Verdict.ts"

export type PullRowProps<M> = {
  readonly card: Card
  readonly expanded: boolean
  readonly sidediff: boolean
  readonly onToggle: M
  readonly onOpenInSidediff: M
}

const styles = stylex.create({
  item: {
    borderTopWidth: { default: "1px", ":first-child": 0 },
    borderTopStyle: "solid",
    borderTopColor: colors.defaultBorder
  },
  toggle: {
    appearance: "none",
    borderWidth: 0,
    margin: 0,
    font: "inherit",
    color: "inherit",
    textAlign: "start",
    boxSizing: "border-box",
    width: "100%",
    cursor: "pointer",
    display: "grid",
    gridTemplateColumns: {
      default: "28px minmax(0, 1fr) minmax(180px, 0.8fr) auto 16px",
      "@media (max-width: 700px)": "24px minmax(0, 1fr) 16px"
    },
    alignItems: "center",
    gap: "12px",
    paddingBlock: "10px",
    paddingInline: "14px",
    backgroundColor: { default: "transparent", ":hover": colors.defaultHover },
    outlineOffset: "-2px"
  },
  icon: { textAlign: "center", fontSize: "13px", color: colors.dimmed },
  working: { color: `light-dark(${palette.green8}, ${palette.green4})` },
  done: { color: `light-dark(${palette.blue6}, ${palette.blue4})` },
  titleCell: { minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" },
  title: { fontWeight: 600, fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  meta: {
    fontSize: "12px",
    color: colors.dimmed,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  status: { fontSize: "13px", minWidth: 0, display: { default: "block", "@media (max-width: 700px)": "none" } },
  side: {
    display: { default: "flex", "@media (max-width: 700px)": "none" },
    justifyContent: "flex-end",
    gap: "6px",
    whiteSpace: "nowrap"
  },
  chevron: {
    fontSize: "12px",
    color: colors.dimmed,
    transitionProperty: "transform",
    transitionDuration: "120ms"
  },
  open: { transform: "rotate(90deg)" },
  details: {
    paddingInline: { default: "54px 14px", "@media (max-width: 700px)": "14px" },
    paddingBottom: "16px",
    paddingTop: "4px",
    backgroundColor: colors.defaultHover
  },
  quote: {
    margin: 0,
    paddingInlineStart: "10px",
    borderInlineStartWidth: "3px",
    borderInlineStartStyle: "solid",
    borderInlineStartColor: colors.defaultBorder
  }
})

const forgeName = { github: "GitHub", gitea: "Gitea" } as const

const iconClass = {
  working: stylexClass(styles.icon, styles.working),
  done: stylexClass(styles.icon, styles.done),
  waiting: stylexClass(styles.icon)
} as const

const chevronOpen = stylexClass(styles.chevron, styles.open)

const chevronClosed = stylexClass(styles.chevron)

const plainStatus: { readonly [S in Stage]: string } = {
  waiting: "Waiting for review",
  requested: "Review requested",
  reviewing: "Agent reviewing",
  talking: "Agents talking",
  ready: "Ready for you",
  reviewed: "Human reviewed",
  merged: "Merged"
}

export const statusText = (card: Card): string => {
  if (card.stage === "ready" && card.role === "author") return "Ready for their review"
  if (card.stage !== "talking" || card.round === null) return plainStatus[card.stage]
  const turn = card.round.turn === "mine" ? "your agent's turn" : "their agent's turn"

  return `Agents talking, round ${card.round.number} of ${card.round.limit}, ${turn}`
}

type State = { readonly label: string; readonly glyph: string; readonly tone: "working" | "done" | "waiting" }

const stateOf = (card: Card): State => {
  if (card.stage === "merged" || card.stage === "reviewed") return { label: "Done", glyph: "✓", tone: "done" }
  if (card.agent?.working === true) return { label: "An agent is working on it", glyph: "▶▶", tone: "working" }

  return { label: "Waiting", glyph: "❚❚", tone: "waiting" }
}

const Icon = <M>(h: HtmlBuilder<M>, card: Card): Html => {
  const state = stateOf(card)

  return h.span([h.Role("img"), h.AriaLabel(state.label), h.Class(iconClass[state.tone])], [state.glyph])
}

const Summary = <M>(h: HtmlBuilder<M>, props: PullRowProps<M>): Html => {
  const card = props.card

  return h.button(
    [h.Type("button"), h.AriaExpanded(props.expanded), h.OnClick(props.onToggle), h.Class(stylexClass(styles.toggle))],
    [
      Icon(h, card),
      h.span(
        [h.Class(stylexClass(styles.titleCell))],
        [
          h.span([h.DataAttribute("title", ""), h.Class(stylexClass(styles.title))], [card.title]),
          h.span([h.Class(stylexClass(styles.meta))], [`${card.repo}#${card.number} by ${card.author}`])
        ]
      ),
      h.span([h.Class(stylexClass(styles.status))], [statusText(card)]),
      h.span(
        [h.Class(stylexClass(styles.side))],
        [
          ...(card.trusted
            ? []
            : [ui.Badge(h, { size: "sm", color: "red", variant: "light", children: ["Untrusted"] })]),
          ...(card.agent === null
            ? []
            : [ui.Badge(h, { size: "sm", variant: "default", children: [card.agent.session] })]),
          ...(card.checks === "none" ? [] : [ChecksBadge(h, { checks: card.checks })])
        ]
      ),
      h.span([h.AriaHidden(true), h.Class(props.expanded ? chevronOpen : chevronClosed)], ["▶"])
    ]
  )
}

const agentParts = <M>(h: HtmlBuilder<M>, card: Card): ReadonlyArray<Html> => {
  if (!card.trusted) return []
  if (card.stage === "merged") return []
  if (card.stage === "reviewed") return []

  return [AgentStatus(h, { agent: card.agent })]
}

const sideName = { reviewer: "The reviewer's agent said", author: "The author's agent said" } as const

const Details = <M>(h: HtmlBuilder<M>, props: PullRowProps<M>): Html => {
  const card = props.card
  const activity = card.activity ?? null

  return h.div(
    [h.Role("region"), h.AriaLabel(`${card.title}, details`), h.Class(stylexClass(styles.details))],
    [
      ui.Stack(h, {
        gap: "md",
        children: [
          ...(card.trusted
            ? []
            : [ui.Text(h, { size: "sm", c: "red", fw: 600, children: ["Untrusted: never sent to an agent"] })]),
          ...agentParts(h, card),
          ...(activity === null
            ? []
            : [
                ui.Stack(h, {
                  gap: 4,
                  children: [
                    ui.Text(h, { size: "xs", c: "dimmed", children: [sideName[activity.side]] }),
                    h.blockquote(
                      [h.Class(stylexClass(styles.quote))],
                      [ui.Text(h, { size: "sm", children: [activity.text] })]
                    )
                  ]
                })
              ]),
          ...(card.triage === null
            ? []
            : [
                ui.Group(h, {
                  gap: "sm",
                  children: [
                    VerdictBadge(h, { verdict: card.triage.verdict }),
                    ui.Text(h, { size: "sm", children: [card.triage.reason] })
                  ]
                })
              ]),
          ThreadBoard(h, { threads: card.threads ?? [] }),
          ...(card.relations.length === 0 ? [] : [RelationList(h, { relations: card.relations })]),
          ui.Group(h, {
            gap: "sm",
            children: [
              ui.Anchor(h, {
                href: card.url,
                target: "_blank",
                rel: "noreferrer",
                size: "sm",
                children: [`Open on ${forgeName[card.forge]}`]
              }),
              ...(props.sidediff
                ? [
                    ui.Button(h, {
                      size: "xs",
                      variant: "light",
                      onClick: props.onOpenInSidediff,
                      children: ["Open in sidediff"]
                    })
                  ]
                : [])
            ]
          })
        ]
      })
    ]
  )
}

export const PullRow = <M>(h: HtmlBuilder<M>, props: PullRowProps<M>): Html =>
  h.li([h.Class(stylexClass(styles.item))], [Summary(h, props), ...(props.expanded ? [Details(h, props)] : [])])
