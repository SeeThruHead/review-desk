import type { Found, Relist } from "./Host.ts"

export type Listing = {
  readonly atMillis: number
  readonly found: ReadonlyArray<Found>
  readonly answered: boolean
  readonly missed: boolean
}

export const listingOf = (found: ReadonlyArray<Found>, atMillis: number): Listing => ({
  atMillis,
  found,
  answered: true,
  missed: false
})

export const unanswered = (before: Listing | undefined, atMillis: number): Listing => ({
  atMillis,
  found: before?.found ?? [],
  answered: false,
  missed: false
})

export const missed = (listing: Listing): Listing => ({ ...listing, missed: true })

const wantsUnlisted = (listing: Listing, wanted: ReadonlyArray<string>, host: string): boolean =>
  wanted.some((name) => name.startsWith(`${host}:`) && !listing.found.some((agent) => agent.pane === name))

export const relistDue = (input: {
  readonly listing: Listing | undefined
  readonly nowMillis: number
  readonly relist: Relist
  readonly host: string
  readonly wanted: ReadonlyArray<string>
}): boolean => {
  if (input.listing === undefined) return true
  const age = input.nowMillis - input.listing.atMillis
  if (age >= input.relist.staleAfterMillis) return true
  if (age < input.relist.demandAfterMillis) return false
  if (input.listing.missed) return true

  return wantsUnlisted(input.listing, input.wanted, input.host)
}
