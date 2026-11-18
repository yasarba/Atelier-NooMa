import type { ReactNode } from 'react'

// shared strokes, so every icon matches
const BAR = 'M4 12H20'
const ARCH = 'M8.75 10.25V7a3.25 3.25 0 0 1 6.5 0v3.25'
const BLOCK = 'M5 8h14v12.5H5z'
const HEART = 'M12 20.04L4.38 10.4A4.45 4.45 0 1 1 12 5.99A4.45 4.45 0 1 1 19.62 10.4Z'

function Icon({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
      focusable="false"
      className={`block size-6 shrink-0 ${className}`}
    >
      {children}
    </svg>
  )
}

// close is the same two bars turned, so the menu icon can turn into it
export function MenuIcon({ cross = false, turn = false }: { cross?: boolean; turn?: boolean }) {
  return (
    <Icon className={`bars ${cross ? 'cross' : ''} ${turn ? 'turn' : ''}`}>
      <path d={BAR} />
      <path d={BAR} />
    </Icon>
  )
}

// + into - in a details.group (a cross means close)
export function PlusIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d={BAR} />
      <path
        d={BAR}
        className="origin-center rotate-90 transition-[rotate] duration-300 [transform-box:fill-box] group-open:rotate-0 motion-reduce:transition-none"
      />
    </Icon>
  )
}

export function MinusIcon() {
  return (
    <Icon>
      <path d={BAR} />
    </Icon>
  )
}

export function GlobeIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.2 2.35 3.35 5.2 3.35 8.5S14.2 18.15 12 20.5C9.8 18.15 8.65 15.3 8.65 12S9.8 5.85 12 3.5Z" />
    </Icon>
  )
}

export function UserIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="8.25" r="3.75" />
      <path d="M4.75 20.25c0-3.2 3.15-5.5 7.25-5.5s7.25 2.3 7.25 5.5" />
    </Icon>
  )
}

export function ChevronIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M6.5 9.5L12 15l5.5-5.5" />
    </Icon>
  )
}

// remove is a cross, a bin looked like the bag
export function CrossIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d={BAR} transform="rotate(45 12 12)" />
      <path d={BAR} transform="rotate(-45 12 12)" />
    </Icon>
  )
}

export function BagIcon() {
  return (
    <Icon>
      <path d={ARCH} />
      <path d={BLOCK} />
    </Icon>
  )
}

const MAX_COUNT_SHOWN = 9

// small red counter that sits on the corner of the bag or heart
export function CountBadge({ count = 0, bump = false }: { count?: number; bump?: boolean }) {
  if (count <= 0) return null
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-0.5 top-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-[#b3261e] px-1 text-[10px] font-extrabold leading-none tabular-nums text-white shadow-[0_1px_3px_rgba(31,28,25,0.3)] ${bump ? 'bump' : ''}`}
    >
      {count > MAX_COUNT_SHOWN ? `${MAX_COUNT_SHOWN}+` : count}
    </span>
  )
}

// lined up with the heart on a render, rounding throws it off
export function SearchIcon({ className = '' }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="9.94" cy="10.06" r="6.31" />
      <path d="M14.4 14.52L20.6 20.72" />
    </Icon>
  )
}

export function PlayIcon() {
  return (
    <Icon>
      <path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" />
    </Icon>
  )
}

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

export function HeartIcon({ filled = false, bump = false }: { filled?: boolean; bump?: boolean }) {
  const bumpClass = bump ? 'bump' : ''
  return (
    <Icon className={filled ? `text-accent ${bumpClass}` : ''}>
      <path d={HEART} fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : undefined} />
    </Icon>
  )
}
