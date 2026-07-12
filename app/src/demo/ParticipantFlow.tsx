import { useEffect, useRef, useState } from 'react'
import { useDemo } from './store'
import { ScreenSwitch } from '../ui/ScreenSwitch'
import { Invite } from '../screens/Invite'
import { CalendarSync } from '../screens/CalendarSync'
import { Block } from '../screens/Block'
import { Swipe } from '../screens/Swipe'
import { Done } from '../screens/Done'
import { Confirmed } from '../screens/Confirmed'
import { Waiting } from './Waiting'

const STEPS = ['wait_invite', 'invite', 'calsync', 'block', 'swipe', 'done', 'wait_decide', 'confirmed'] as const

export function ParticipantFlow() {
  const demo = useDemo()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const name = STEPS[step]

  // react to the "server": wake up on invite, finish on decision
  useEffect(() => {
    if (demo.invited && STEPS[step] === 'wait_invite') {
      setDir(1)
      setStep(1)
    }
  }, [demo.invited, step])
  useEffect(() => {
    if (demo.decided && STEPS[step] === 'wait_decide') {
      setDir(1)
      setStep(STEPS.indexOf('confirmed'))
    }
  }, [demo.decided, step])
  // organizer widened the range (re-invite) after we already answered → re-open
  // block + swipe so we confirm the NEW dates instead of being assumed available
  const prevRound = useRef(0)
  useEffect(() => {
    if (demo.round > prevRound.current) {
      const reinvite = prevRound.current >= 1
      prevRound.current = demo.round
      if (reinvite) {
        setDir(1)
        setStep(STEPS.indexOf('block'))
      }
    }
  }, [demo.round])

  const next = () => {
    setDir(1)
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }
  const back = () => {
    setDir(-1)
    setStep((s) => Math.max(1, s - 1))
  }

  return (
    <ScreenSwitch stepKey={name} dir={dir}>
      {name === 'wait_invite' && <Waiting title="초대를 기다리고 있어요" sub="유나님이 회의를 만들면 여기에 떠요." />}
      {name === 'invite' && <Invite onNext={next} />}
      {name === 'calsync' && <CalendarSync onImport={demo.importMinjiCalendar} onNext={next} onBack={back} />}
      {name === 'block' && <Block onNext={next} onBack={back} days={demo.days} initial={demo.minjiHardNo} imported={demo.minjiImported} onChange={demo.setMinjiHardNo} />}
      {name === 'swipe' && <Swipe candidates={demo.candidates} onRate={demo.rateMinji} onNext={next} onBack={back} />}
      {name === 'done' && (
        <Done
          onNext={() => {
            demo.submit() // -> organizer's gathering updates
            next()
          }}
        />
      )}
      {name === 'wait_decide' && <Waiting title="시간이 정해지길 기다리고 있어요" sub="모두 답하면 유나님이 정해요." />}
      {name === 'confirmed' && <Confirmed onNext={() => {}} />}
    </ScreenSwitch>
  )
}
