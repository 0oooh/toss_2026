import { useState } from 'react'
import { useDemo } from './store'
import { ScreenSwitch } from '../ui/ScreenSwitch'
import { Intro } from '../screens/Intro'
import { Create } from '../screens/Create'
import { CalendarSync } from '../screens/CalendarSync'
import { Block } from '../screens/Block'
import { Swipe } from '../screens/Swipe'
import { Members } from '../screens/Members'
import { Gathering } from '../screens/Gathering'
import { Answer } from '../screens/Answer'
import { Confirmed } from '../screens/Confirmed'

// The organizer (유나) is a full participant: calendar → mark can't-do → rate the
// candidate times (so her preference is protected by the maximin too) → invite.
const STEPS = ['intro', 'create', 'calsync', 'block', 'oswipe', 'members', 'gathering', 'answer', 'confirmed'] as const

export function OrganizerFlow() {
  const demo = useDemo()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const next = () => {
    setDir(1)
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }
  const back = () => {
    setDir(-1)
    setStep((s) => Math.max(0, s - 1))
  }
  const name = STEPS[step]

  return (
    <ScreenSwitch stepKey={name} dir={dir}>
      {name === 'intro' && <Intro onNext={next} />}
      {name === 'create' && <Create onNext={next} onBack={back} />}
      {name === 'calsync' && <CalendarSync onImport={demo.importYunaCalendar} onNext={next} onBack={back} />}
      {name === 'block' && <Block onNext={next} onBack={back} days={demo.days} initial={demo.yunaHardNo} imported={demo.yunaImported} onChange={demo.setYunaHardNo} />}
      {name === 'oswipe' && <Swipe candidates={demo.candidates} onRate={demo.rateYuna} onNext={next} onBack={back} />}
      {name === 'members' && (
        <Members
          onNext={() => {
            demo.send() // -> participant's phone wakes up
            next()
          }}
          onBack={back}
        />
      )}
      {name === 'gathering' && <Gathering onNext={next} onBack={back} minjiDone={demo.participantDone} />}
      {name === 'answer' && (
        <Answer
          onNext={() => {
            demo.decide() // -> both phones see the result
            next()
          }}
          onBack={back}
          onWiden={() => {
            setDir(-1)
            setStep(STEPS.indexOf('create'))
          }}
        />
      )}
      {name === 'confirmed' && <Confirmed onNext={() => {}} />}
    </ScreenSwitch>
  )
}
