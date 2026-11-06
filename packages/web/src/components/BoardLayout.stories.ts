import type { Meta, StoryObj } from "@storybook/html-vite"
import { expect, within } from "storybook/test"
import { story } from "../stories/harness.testing.ts"
import { BoardLayout, LaneGrid } from "./BoardLayout.ts"

const meta: Meta = { title: "Board/Layout" }

export default meta

export const Sections: StoryObj = {
  render: story(
    (h) =>
      BoardLayout(h, {
        header: "header",
        alerts: ["alert"],
        queue: "queue",
        lanes: LaneGrid(h, { children: ["lane one", "lane two"] })
      }),
    { padded: false }
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const main = await canvas.findByRole("main")
    await expect(main).toHaveTextContent("headeralertqueuePipelinelane onelane two")
    await expect(canvas.getByRole("region", { name: "Pipeline" })).toHaveTextContent("Pipelinelane onelane two")
  }
}
