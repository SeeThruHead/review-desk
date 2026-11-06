import type { Meta, StoryObj } from "@storybook/html-vite"
import { architectureCard } from "@review-desk/contract/Sample.testing.ts"
import { expect, userEvent, within } from "storybook/test"
import { story } from "../stories/harness.testing.ts"
import { SettledList } from "./Settled.ts"

const meta: Meta = { title: "Card parts/Settled threads" }

export default meta

export const Collapsed: StoryObj = {
  render: story((h) => SettledList(h, { settled: architectureCard.settled })),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const summary = await canvas.findByText("4 threads settled by agents")
    await expect(canvas.getByText("Retry no longer swallows the 401")).not.toBeVisible()
    await userEvent.click(summary)
    await expect(canvas.getByText("Retry no longer swallows the 401")).toBeVisible()
    await expect(canvas.getByText("src/auth/cookie.ts")).toBeVisible()
    await expect(canvas.getAllByText("Fixed")).toHaveLength(2)
    await expect(canvas.getByText("Answered")).toBeVisible()
    await expect(canvas.getByText("Dropped")).toBeVisible()
  }
}

export const OneThread: StoryObj = {
  render: story((h) => SettledList(h, { settled: architectureCard.settled.slice(0, 1) })),
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("1 thread settled by agents")).toBeVisible()
  }
}

export const NothingSettled: StoryObj = {
  render: story((h) => h.div([], [SettledList(h, { settled: [] }), "end"])),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await canvas.findByText("end")
    await expect(canvas.queryByText(/settled by agents/)).toBeNull()
  }
}
