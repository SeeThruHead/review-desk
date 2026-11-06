import type { Meta, StoryObj } from "@storybook/html-vite"
import { reviewingCard } from "@review-desk/contract/Sample.testing.ts"
import { expect, within } from "storybook/test"
import { logged, story } from "../stories/harness.testing.ts"
import { Lane } from "./Lane.ts"
import { PullCard } from "./PullCard.ts"

const meta: Meta = { title: "Board/Lane" }

export default meta

export const WithCards: StoryObj = {
  render: story((h) =>
    Lane(h, {
      title: "Agent reviewing",
      hint: "An agent is doing the first review",
      count: 1,
      children: [PullCard(h, { card: reviewingCard, sidediff: false, onOpenInSidediff: logged("x") })]
    })
  ),
  play: async ({ canvasElement }) => {
    const lane = within(await within(canvasElement).findByRole("region", { name: "Agent reviewing" }))
    await expect(lane.getByText("1")).toBeVisible()
    await expect(lane.getByText("An agent is doing the first review")).toBeVisible()
    await expect(lane.getByRole("article", { name: reviewingCard.title })).toBeVisible()
  }
}

export const Empty: StoryObj = {
  render: story((h) => Lane(h, { title: "Merged", hint: "Recently merged", count: 0, children: [] })),
  play: async ({ canvasElement }) => {
    const lane = within(await within(canvasElement).findByRole("region", { name: "Merged" }))
    await expect(lane.getByText("Nothing here")).toBeVisible()
  }
}
