import { Duration, Effect, Schedule, Stream } from "effect"
import * as Subscription from "foldkit/subscription"
import { DeskClient, DeskOffline } from "./client.ts"
import { Message } from "./message.ts"
import type { Model } from "./model.ts"

const boardOnce = Stream.unwrap(
  Effect.gen(function* () {
    const desk = yield* DeskClient

    return desk.watchBoard.pipe(Stream.map((board) => Message.ReceivedBoard({ board })))
  })
).pipe(
  Stream.concat(Stream.fail(new DeskOffline())),
  Stream.orElseSucceed(() => Message.LostConnection())
)

export const boardMessages: Stream.Stream<Message, never, DeskClient> = boardOnce.pipe(
  Stream.repeat(Schedule.spaced(Duration.seconds(3)))
)

export const subscriptions = Subscription.make<Model, Message, DeskClient>()((entry) => ({
  board: entry({}, { modelToDependencies: () => ({}), dependenciesToStream: () => boardMessages })
}))
