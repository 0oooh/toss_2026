import { colors } from '@toss/tds-colors'
import { slotKey, type Person } from '../types'

// The scripted 6-person scenario. A "day" is an OFFSET from the anchor date
// (0 = 2026-06-30, 월). The meeting range chosen in Create decides which offsets
// the grid shows, so NPC availability is keyed by WEEKDAY (recurring) and works
// for any range. yuna & minji are driven live; the four NPCs are fixed.

const ANCHOR = { y: 2026, m: 5, d: 30 } // 2026-06-30 (월)
export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']
// picked days as OFFSETS; can be disjoint (e.g. [13,14,17,18,19]).
export const DEFAULT_DAYS = [0, 1, 2, 3, 4] // 월~금 (6.30~7.4)

export function weekdayOf(offset: number): number {
  return ((offset % 7) + 7) % 7 // 0 = 월
}
export function dateOf(offset: number): { m: number; d: number } {
  const dt = new Date(ANCHOR.y, ANCHOR.m, ANCHOR.d + offset)
  return { m: dt.getMonth() + 1, d: dt.getDate() }
}
export function offsetOfDate(d: Date): number {
  const a = new Date(ANCHOR.y, ANCHOR.m, ANCHOR.d).getTime()
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((t - a) / 86400000)
}

// grid rows painted in Block; candidates are 1-hour windows starting here.
export const GRID_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
export const CANDIDATE_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17]

export const people: Person[] = [
  { id: 'yuna', name: '유나', color: colors.blue500, role: 'mandatory' }, // organizer
  { id: 'minji', name: '민지', color: colors.red400, role: 'mandatory' },
  { id: 'junho', name: '준호', color: colors.green500, role: 'mandatory' },
  { id: 'seoyeon', name: '서연', color: colors.purple500, role: 'mandatory' },
  { id: 'taekyung', name: '태경', color: colors.orange500, role: 'optional' },
  { id: 'doyoon', name: '도윤', color: colors.teal500, role: 'optional' },
]

export const ORGANIZER_ID = 'yuna'
export const LIVE_PARTICIPANT_ID = 'minji'
export const LIVE_IDS = new Set([ORGANIZER_ID, LIVE_PARTICIPANT_ID])

const set = (cells: [number, number][]) => new Set(cells.map(([wd, h]) => slotKey(wd, h)))
const everyMorning: [number, number][] = [0, 1, 2, 3, 4].flatMap((wd) => [
  [wd, 9],
  [wd, 10],
  [wd, 11],
]) as [number, number][]

// NPC hard-no keyed by WEEKDAY (recurring). Mornings are broadly blocked so
// candidates skew to the afternoon.
export const npcHard: Record<string, Set<string>> = {
  junho: set([[1, 13], [1, 14], [1, 15], [1, 16], [1, 17], [3, 9], [3, 10], [3, 11]]),
  seoyeon: set(everyMorning),
  taekyung: set([[2, 15], [2, 16]]),
  doyoon: set([[0, 11], [0, 12], [3, 16], [3, 17], [4, 9], [4, 10], [4, 11]]),
}
// NPC preference landscape: love (+2) / soft (−1) by weekday; else like (+1).
export const npcLove: Record<string, Set<string>> = {
  junho: set([[3, 14], [2, 14]]),
  seoyeon: set([[3, 14], [3, 15]]),
  taekyung: set([[3, 14], [0, 14]]),
  doyoon: set([[2, 15], [2, 14]]),
}
export const npcSoft: Record<string, Set<string>> = {
  junho: set([[0, 16], [0, 17]]),
  seoyeon: set([[2, 16], [2, 17]]),
  taekyung: set([[4, 12], [4, 13]]),
  doyoon: set([[0, 13]]),
}

// The two live people's CALENDAR events (offset-based, for the default range).
// Imported on demand on the 캘린더 연동 screen — an objective source they can't
// inflate, unlike a blank private grid. Manual hard-no is painted on top.
export const calendarBusy: Record<string, Set<string>> = {
  yuna: new Set([slotKey(0, 9), slotKey(0, 10), slotKey(4, 15), slotKey(4, 16), slotKey(4, 17)]),
  minji: new Set([slotKey(2, 9), slotKey(2, 10), slotKey(3, 11), slotKey(3, 12)]),
}
