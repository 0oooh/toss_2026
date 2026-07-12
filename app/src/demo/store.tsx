import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { calendarBusy, DEFAULT_DAYS } from '../data/scenario'
import { defaultRoles, fairAsk, fullyUnavailableMandatory, mandatoryOf, pickWinner, proposedCandidates, type AllRatings, type FairAsk, type LiveHardNo, type Ratings, type Roles, type Scored } from '../lib/scoring'
import type { Candidate, Person, Rating, Role } from '../types'

// The simulated "server" shared between the two phones. It holds the live input
// (range, roles, yuna's + minji's hard-no, minji's ratings) and DERIVES the
// candidates, the fair winner, and the smallest fair ask.
interface Demo {
  invited: boolean
  participantDone: boolean
  decided: boolean
  round: number // bumps on each (re-)invite; a widen re-asks the participant
  send: () => void
  submit: () => void
  decide: () => void

  // live input
  days: number[] // the picked day-offsets (may be disjoint), sorted
  roles: Roles // 필수/선택 per person, set on Members
  yunaHardNo: Set<string> // manually painted
  minjiHardNo: Set<string>
  yunaImported: Set<string> // from calendar (objective, locked)
  minjiImported: Set<string>
  minjiRatings: Ratings
  yunaRatings: Ratings
  setDays: (d: number[]) => void
  setRole: (id: string, role: Role) => void
  setYunaHardNo: (s: Set<string>) => void
  setMinjiHardNo: (s: Set<string>) => void
  importYunaCalendar: () => void
  importMinjiCalendar: () => void
  rateMinji: (key: string, r: Rating) => void
  rateYuna: (key: string, r: Rating) => void

  // derived
  mandatory: Person[]
  candidates: Candidate[]
  winner: Scored | null
  fair: FairAsk | null
  stuck: Person[] // mandatory members with no possible slot (only when winner is null)
}

const Ctx = createContext<Demo>(null as unknown as Demo)
export const useDemo = () => useContext(Ctx)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [invited, setInvited] = useState(false)
  const [participantDone, setParticipantDone] = useState(false)
  const [decided, setDecided] = useState(false)
  const [round, setRound] = useState(0)

  const [days, setDays] = useState<number[]>(DEFAULT_DAYS)
  const [roles, setRoles] = useState<Roles>(defaultRoles)
  const [yunaHardNo, setYunaHardNo] = useState<Set<string>>(() => new Set())
  const [minjiHardNo, setMinjiHardNo] = useState<Set<string>>(() => new Set())
  const [yunaImported, setYunaImported] = useState<Set<string>>(() => new Set())
  const [minjiImported, setMinjiImported] = useState<Set<string>>(() => new Set())
  const [minjiRatings, setMinjiRatings] = useState<Ratings>({})
  const [yunaRatings, setYunaRatings] = useState<Ratings>({})

  const send = useCallback(
    () =>
      window.setTimeout(() => {
        setInvited(true)
        setRound((r) => r + 1)
      }, 700),
    [],
  )
  // A re-invite (round > 1) means the organizer widened the range: the
  // participant's prior answers are stale for the new dates, so clear their
  // "done" + ratings and let their flow re-open at the block step. Their painted
  // hard-no is offset-keyed, so old-day marks are preserved (see ParticipantFlow).
  useEffect(() => {
    if (round > 1) {
      setParticipantDone(false)
      setMinjiRatings({})
    }
  }, [round])
  const submit = useCallback(() => window.setTimeout(() => setParticipantDone(true), 700), [])
  const decide = useCallback(() => window.setTimeout(() => setDecided(true), 600), [])
  const rateMinji = useCallback((key: string, r: Rating) => setMinjiRatings((prev) => ({ ...prev, [key]: r })), [])
  const rateYuna = useCallback((key: string, r: Rating) => setYunaRatings((prev) => ({ ...prev, [key]: r })), [])
  const setRole = useCallback((id: string, role: Role) => setRoles((prev) => ({ ...prev, [id]: role })), [])
  const importYunaCalendar = useCallback(() => setYunaImported(new Set(calendarBusy.yuna)), [])
  const importMinjiCalendar = useCallback(() => setMinjiImported(new Set(calendarBusy.minji)), [])

  // scoring sees imported (calendar) ∪ manual as one hard-no set per person
  const union = (a: Set<string>, b: Set<string>) => new Set([...a, ...b])
  const live: LiveHardNo = useMemo(() => ({ yuna: union(yunaImported, yunaHardNo), minji: union(minjiImported, minjiHardNo) }), [yunaImported, yunaHardNo, minjiImported, minjiHardNo])
  const mandatory = useMemo(() => mandatoryOf(roles), [roles])
  const allRatings: AllRatings = useMemo(() => ({ minji: minjiRatings, yuna: yunaRatings }), [minjiRatings, yunaRatings])
  const candidates = useMemo(() => proposedCandidates(days, live, roles, 3), [days, live, roles])
  const winner = useMemo(() => pickWinner(candidates, allRatings, roles), [candidates, allRatings, roles])
  const fair = useMemo(() => (winner ? fairAsk(winner.cand, allRatings, roles) : null), [winner, allRatings, roles])
  const stuck = useMemo(() => (winner ? [] : fullyUnavailableMandatory(days, live, roles)), [winner, days, live, roles])

  return (
    <Ctx.Provider
      value={{
        invited,
        participantDone,
        decided,
        round,
        send,
        submit,
        decide,
        days,
        roles,
        yunaHardNo,
        minjiHardNo,
        yunaImported,
        minjiImported,
        minjiRatings,
        yunaRatings,
        setDays,
        setRole,
        setYunaHardNo,
        setMinjiHardNo,
        importYunaCalendar,
        importMinjiCalendar,
        rateMinji,
        rateYuna,
        mandatory,
        candidates,
        winner,
        fair,
        stuck,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}
