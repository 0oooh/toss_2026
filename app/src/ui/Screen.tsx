import type { ReactNode } from 'react'
import { t } from '../theme'

// One screen = one job. Optional back nav, scrollable content, pinned bottom action.
export function Screen({
  children,
  bottom,
  center,
  onBack,
  bg,
  padX = 24,
}: {
  children: ReactNode
  bottom?: ReactNode
  center?: boolean
  onBack?: () => void
  bg?: string // optional background (e.g. a whisper-subtle hero tint); defaults to white
  padX?: number // horizontal content padding; lower it to give edge elements more room
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: bg ?? t.card }}>
      {/* status-bar safe area — inside Screen so the screen's bg (incl. hero
          gradient) fills all the way to the top instead of a white band */}
      <div style={{ height: 44, flexShrink: 0 }} />
      {onBack !== undefined && (
        <div style={{ height: 52, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 10px' }}>
          <button
            onClick={onBack}
            aria-label="이전으로"
            style={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 5L8 12L15 19" stroke={t.textStrong} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: `20px ${padX}px 16px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: center ? 'center' : 'flex-start',
        }}
      >
        {children}
      </div>
      {bottom && (
        <div style={{ padding: '12px 20px calc(20px + env(safe-area-inset-bottom))' }}>{bottom}</div>
      )}
    </div>
  )
}
