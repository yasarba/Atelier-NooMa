import type { ReactNode } from 'react'

// every icon is built from these parts on the same 24 grid, like the sofa from its modules
const BAR = 'M4 12H20'
const ARCH = 'M8.75 10.25V7a3.25 3.25 0 0 1 6.5 0v3.25'
const BLOCK = 'M5 8h14v12.5H5z'

function Icon({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"
      className={`block size-6 shrink-0 ${className}`}>
      {children}
    </svg>
  )
}

// close is the same two bars turned, so one can turn into the other (.bars in index.css)
export function MenuIcon({ cross = false, turn = false }: { cross?: boolean; turn?: boolean }) {
  return (
    <Icon className={`bars ${cross ? 'cross' : ''} ${turn ? 'turn' : ''}`}>
      <path d={BAR} />
      <path d={BAR} />
    </Icon>
  )
}

// remove: the close cross from the menu, standing still. not a bin, an arch over a block would look like the bag
export function CrossIcon() {
  return (
    <Icon>
      <path d={BAR} transform="rotate(45 12 12)" />
      <path d={BAR} transform="rotate(-45 12 12)" />
    </Icon>
  )
}

// with something in it the bag fills up and says how many
export function BagIcon({ count = 0, bump = false }: { count?: number; bump?: boolean }) {
  return (
    <Icon className={count ? `text-accent ${bump ? 'bump' : ''}` : ''}>
      <path d={ARCH} />
      <path d={BLOCK} fill={count ? 'currentColor' : 'none'} />
      {count > 0 && (
        <text x="12" y="17.8" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--on-accent)" stroke="none">
          {count > 9 ? '9+' : count}
        </text>
      )}
    </Icon>
  )
}
