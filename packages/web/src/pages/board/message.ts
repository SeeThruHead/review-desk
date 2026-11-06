import { Board } from "@review-desk/contract/Board.ts"
import { PrKey, Text } from "@review-desk/contract/Ids.ts"
import { defineMessageUnion } from "foldkit/message"

export const Message = defineMessageUnion({
  ReceivedBoard: { board: Board },
  LostConnection: {},
  ClickedOpenInSidediff: { key: PrKey },
  OpenedInSidediff: {},
  FailedToOpenInSidediff: { reason: Text },
  DismissedNotice: {},
  ToggledPull: { key: PrKey }
})
export type Message = typeof Message.Type
