import type { ReactNode } from 'react'
import { t } from '../theme'

// Renders children inside a phone-sized mobile viewport. Default: centered in the
// full viewport (single-screen app). `bare`: just the device frame at a fixed
// size, for placing two side by side in the dual-screen demo.
export function PhoneFrame({ children, bare, width = 390, height = 800 }: { children: ReactNode; bare?: boolean; width?: number; height?: number }) {
  const frame = (
    <div
      className="phone-frame"
      style={{
        width: bare ? width : 'min(420px, 100vw)',
        height: bare ? height : 'min(900px, 100dvh)',
        background: t.card,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  )
  if (bare) return frame
  return (
    <div
      style={{
        minHeight: '100dvh',
        background: t.bg,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 'env(safe-area-inset-top) 0 0',
      }}
    >
      {frame}
    </div>
  )
}
