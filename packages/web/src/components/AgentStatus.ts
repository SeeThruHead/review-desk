import * as stylex from "@stylexjs/stylex"
import type { Agent } from "@review-desk/contract/Board.ts"
import type { Html, HtmlBuilder } from "foldkit/html"
import { stylexClass } from "@seethruhead/sth-ui/core/styles/stylexClass.ts"
import { colors } from "@seethruhead/sth-ui/core/theme/tokens.stylex.ts"
import { palette } from "@seethruhead/sth-ui/core/theme/palette.stylex.ts"
import { ui } from "../theme/ui.ts"

const pulse = stylex.keyframes({ "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.35 } })

const styles = stylex.create({
  row: { display: "inline-flex", alignItems: "center", gap: "8px" },
  dot: { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  working: {
    backgroundColor: `light-dark(${palette.green8}, ${palette.green4})`,
    animationName: pulse,
    animationDuration: "1.4s",
    animationIterationCount: "infinite"
  },
  idle: { backgroundColor: colors.placeholder },
  none: {
    backgroundColor: "transparent",
    borderWidth: "1px",
    borderStyle: "dashed",
    borderColor: colors.placeholder
  }
})

const describe = (
  agent: Agent | null
): { readonly label: string; readonly text: string; readonly dot: "working" | "idle" | "none" } => {
  if (agent === null) return { label: "No agent yet", text: "No agent yet", dot: "none" }
  if (agent.working)
    return { label: `${agent.session} session is working`, text: `${agent.session} is working`, dot: "working" }

  return { label: `${agent.session} session is idle`, text: `${agent.session} is idle`, dot: "idle" }
}

export const AgentStatus = <M>(h: HtmlBuilder<M>, props: { readonly agent: Agent | null }): Html => {
  const status = describe(props.agent)

  return h.div(
    [h.Role("status"), h.AriaLabel(status.label), h.Class(stylexClass(styles.row))],
    [
      h.span([h.AriaHidden(true), h.Class(stylexClass(styles.dot, styles[status.dot]))], []),
      ui.Text(h, { size: "sm", c: "dimmed", children: [status.text] })
    ]
  )
}
