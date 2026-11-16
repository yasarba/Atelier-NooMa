import { useState } from 'react'
import { COLORS, MATERIALS } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import type { Loose } from '../types'
import { Mark } from './Brand'
import { Swatch } from './Configurator'

export function GiftCard({ amount, className = '' }: { amount: number; className?: string }) {
  const { money } = useI18n()
  return (
    <span className={`@container flex aspect-[8/5] flex-col justify-between bg-accent p-[7%] text-on-accent ${className}`} aria-hidden="true">
      <Mark className="h-[18%] self-start" />
      <span className="self-end text-[13cqw] font-extrabold leading-none tabular-nums">{money(amount)}</span>
    </span>
  )
}

const folder = ({ item, seats = 2 }: Loose) => (item === 'zitdeel' ? `zit-${seats}` : item)

// fades the edge so the square never shows
const EDGE = 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(transparent, #000 6%, #000 94%, transparent)'
export const fade = { maskImage: EDGE, WebkitMaskImage: EDGE, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' } as const

// a swatch when it cant load (file://)
export function ItemPic({ line, className = '' }: { line: Loose; className?: string }) {
  const [failed, setFailed] = useState('')
  const material = line.material ?? 'basis'
  const color = line.color ?? 'ivoor'

  if (line.item === 'cadeaubon') {
    return (
      <span className={`flex items-center justify-center ${className}`}>
        <GiftCard amount={line.amount ?? 0} className="max-h-full w-[78%]" />
      </span>
    )
  }

  if (line.item === 'stalen') {
    return (
      <span className={`stalen ${className}`} aria-hidden="true">
        <span>
          {MATERIALS.map((option, i) => (
            <Swatch key={option.id} material={option.id} color={COLORS[(i * 2 + 1) % COLORS.length].id} className="aspect-[3/4] w-full" />
          ))}
        </span>
      </span>
    )
  }

  const src = `./renders/onderdelen/${folder(line)}/${material}/${color}.webp`
  return (
    <span className={`flex items-center justify-center ${className}`}>
      {failed === src ? (
        <Swatch material={material} color={color} className="aspect-[3/4] h-3/5" />
      ) : (
        <img src={src} alt="" draggable={false} onError={() => setFailed(src)} style={fade} className="block h-full w-full object-contain" />
      )}
    </span>
  )
}
