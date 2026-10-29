import type { ReactNode } from 'react'

// every icon is built from these parts on the same 24 grid, like the sofa from its modules
const BAR = 'M4 12H20'
const ARCH = 'M8.75 10.25V7a3.25 3.25 0 0 1 6.5 0v3.25'
const BLOCK = 'M5 8h14v12.5H5z'
// two arches running into a point. as tall as the bag, measured on the stroke cause the tip sticks out
const HEART = 'M12 20.04L4.38 10.4A4.45 4.45 0 1 1 12 5.99A4.45 4.45 0 1 1 19.62 10.4Z'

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

// lined up with the heart on a render, dont round these
export function SearchIcon() {
  return (
    <Icon>
      <circle cx="9.94" cy="10.06" r="6.31" />
      <path d="M14.4 14.52L20.6 20.72" />
    </Icon>
  )
}

// the bag block open at the top with an arrow going out
export function ShareIcon() {
  return (
    <Icon>
      <path d="M9 10H5v10.5h14V10h-4" />
      <path d="M12 3.5V15" />
      <path d="M8.75 6.75L12 3.5l3.25 3.25" />
    </Icon>
  )
}

export function TickIcon() {
  return (
    <Icon className="bump">
      <path d="M5.5 12.5l4.25 4.25L18.5 8" />
    </Icon>
  )
}

// fills up when its saved, like the bag
export function HeartIcon({ filled = false, count = 0, bump = false }: { filled?: boolean; count?: number; bump?: boolean }) {
  const full = filled || count > 0
  return (
    <Icon className={full ? `text-accent ${bump ? 'bump' : ''}` : ''}>
      <path d={HEART} fill={full ? 'currentColor' : 'none'} />
      {count > 0 && (
        <text x="12" y={count > 9 ? 13.3 : 13.6} textAnchor="middle" fontSize="9.5" fontWeight="800"
          fill="var(--on-accent)" stroke="none">
          {count > 9 ? '9+' : count}
        </text>
      )}
    </Icon>
  )
}
