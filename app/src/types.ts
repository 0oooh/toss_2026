// Domain model for the 6-person meeting scheduler.

export type Role = 'mandatory' | 'optional'

export interface Person {
  id: string
  name: string
  color: string
  role: Role
}

// A concrete 1-hour candidate window. `start` is the start hour (end = start+1).
export interface Candidate {
  id: string
  day: number // 0 = 월 ... 4 = 금
  start: number
}

// A swipe rating on a candidate: 매우 좋아요 / 좋아요 / 별로 / 매우 별로.
export type Rating = 2 | 1 | -1 | -2
export const RATING = { love: 2, like: 1, dislike: -1, hate: -2 } as const

export const slotKey = (day: number, hour: number) => `${day}-${hour}`
