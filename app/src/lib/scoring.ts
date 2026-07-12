import { CANDIDATE_HOURS, LIVE_IDS, npcHard, npcLove, npcSoft, people, weekdayOf } from '../data/scenario'
import { slotKey, type Candidate, type Person, type Rating, type Role } from '../types'

// The real aggregation engine. A "day" is an offset from the anchor; NPC data is
// keyed by weekday so any picked set of days works. Roles (필수/선택) are LIVE —
// set by the organizer on the Members screen — so who the maximin protects and
// whose hard-no can kill a slot both react to the toggles.

export type LiveHardNo = Record<string, Set<string>> // yuna & minji: offset-based sets
export type Ratings = Record<string, Rating> // slotKey(offset, hour) -> rating (one person)
export type AllRatings = Record<string, Ratings> // personId -> their swipe ratings (yuna & minji)
export type Roles = Record<string, Role> // personId -> 필수/선택 (overrides scenario default)

export const personById = new Map(people.map((p) => [p.id, p]))
export const defaultRoles: Roles = Object.fromEntries(people.map((p) => [p.id, p.role]))

const roleOf = (roles: Roles, id: string): Role => roles[id] ?? personById.get(id)?.role ?? 'optional'
export const mandatoryOf = (roles: Roles) => people.filter((p) => roleOf(roles, p.id) === 'mandatory')
export const optionalOf = (roles: Roles) => people.filter((p) => roleOf(roles, p.id) === 'optional')

// Is this person unavailable at (offset, hour)? Live people from their painted
// set; NPCs from their recurring weekday pattern.
function blocked(id: string, offset: number, hour: number, live: LiveHardNo): boolean {
  if (LIVE_IDS.has(id)) return live[id]?.has(slotKey(offset, hour)) ?? false
  return npcHard[id]?.has(slotKey(weekdayOf(offset), hour)) ?? false
}

// A slot is a valid candidate only if every MANDATORY member is free.
export function isValid(offset: number, hour: number, live: LiveHardNo, roles: Roles): boolean {
  return mandatoryOf(roles).every((p) => !blocked(p.id, offset, hour, live))
}

export function ratingOf(id: string, offset: number, hour: number, ratings: AllRatings): Rating {
  // live people (yuna & minji) rate by their own swipe; neutral until they swipe
  if (LIVE_IDS.has(id)) return ratings[id]?.[slotKey(offset, hour)] ?? 1
  const wk = slotKey(weekdayOf(offset), hour)
  if (npcHard[id]?.has(wk)) return -2 // an optional NPC who can't make it
  if (npcLove[id]?.has(wk)) return 2
  if (npcSoft[id]?.has(wk)) return -1
  return 1
}

// Mandatory people who can't attend ANY candidate slot in the whole range — the
// only ones a dead-end can be honestly pinned on. This is an attendance FACT
// (they'll be visibly absent anyway), so it's surfaced to the organizer by name;
// a preference never is. See docs / the privacy invariant.
export function fullyUnavailableMandatory(days: number[], live: LiveHardNo, roles: Roles): Person[] {
  return mandatoryOf(roles).filter((p) => days.every((offset) => CANDIDATE_HOURS.every((hour) => blocked(p.id, offset, hour, live))))
}

export function validCandidates(days: number[], live: LiveHardNo, roles: Roles): Candidate[] {
  const out: Candidate[] = []
  for (const offset of days)
    for (const start of CANDIDATE_HOURS)
      if (isValid(offset, start, live, roles)) out.push({ id: `d${offset}h${start}`, day: offset, start })
  return out
}

// The up-to-n slots we actually show for swiping. Ranked by the KNOWN (NPC)
// preferences only (empty ratings -> live people are neutral), so the set never
// depends on the swipes people are about to give.
export function proposedCandidates(days: number[], live: LiveHardNo, roles: Roles, n = 3): Candidate[] {
  return validCandidates(days, live, roles)
    .map((c) => ({ c, score: people.reduce((s, p) => s + ratingOf(p.id, c.day, c.start, {}), 0) }))
    .sort((a, b) => b.score - a.score || a.c.day - b.c.day || a.c.start - b.c.start)
    .slice(0, n)
    .map((s) => s.c)
}

export interface Scored {
  cand: Candidate
  worstMandatory: number
  optionalSum: number
  total: number
}

export function scoreCandidate(c: Candidate, ratings: AllRatings, roles: Roles): Scored {
  const m = mandatoryOf(roles).map((p) => ratingOf(p.id, c.day, c.start, ratings))
  const o = optionalOf(roles).map((p) => ratingOf(p.id, c.day, c.start, ratings))
  return {
    cand: c,
    worstMandatory: m.length ? Math.min(...m) : 1,
    optionalSum: o.reduce((a, b) => a + b, 0),
    total: [...m, ...o].reduce((a, b) => a + b, 0),
  }
}

// Maximin over mandatory, then optional sum, then total, then earliest.
export function pickWinner(cands: Candidate[], ratings: AllRatings, roles: Roles): Scored | null {
  if (!cands.length) return null
  return cands
    .map((c) => scoreCandidate(c, ratings, roles))
    .sort(
      (a, b) =>
        b.worstMandatory - a.worstMandatory ||
        b.optionalSum - a.optionalSum ||
        b.total - a.total ||
        a.cand.day - b.cand.day ||
        a.cand.start - b.cand.start,
    )[0]
}

export interface FairAsk {
  askees: Person[]
  everyoneHappy: boolean
}

export function fairAsk(winner: Candidate, ratings: AllRatings, roles: Roles): FairAsk {
  const rated = mandatoryOf(roles).map((p) => ({ p, r: ratingOf(p.id, winner.day, winner.start, ratings) }))
  const min = Math.min(...rated.map((x) => x.r))
  if (min >= 1) return { askees: [], everyoneHappy: true }
  return { askees: rated.filter((x) => x.r === min).map((x) => x.p), everyoneHappy: false }
}
