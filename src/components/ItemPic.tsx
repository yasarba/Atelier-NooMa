import { useState } from 'react'
import { COLORS, MATERIALS } from '../data/sofa'
import type { Loose } from '../types'
import { Swatch } from './Configurator'

const folder = ({ item, seats = 2 }: Loose) => (item === 'zitdeel' ? `zit-${seats}` : item)

// the shadow can run up to the edge of the render, this fades it out so the square never shows
const EDGE = 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(transparent, #000 6%, #000 94%, transparent)'
export const fade = { maskImage: EDGE, WebkitMaskImage: EDGE, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' } as const

// studio photo of a part from scripts/blender/onderdelen.py, see-through so it stands on whatever is behind it.
// the one-file build cant load it, then u get the fabric as a swatch
export function ItemPic({ line, className = '' }: { line: Loose; className?: string }) {
  const [failed, setFailed] = useState('')
  const material = line.material ?? 'basis'
  const color = line.color ?? 'ivoor'

  if (line.item === 'stalen') {
    return (
      <span className={`grid grid-cols-2 place-content-center gap-[6%] p-[8%] ${className}`} aria-hidden="true">
        {MATERIALS.map((m, i) => (
          <Swatch key={m.id} material={m.id} color={COLORS[(i * 2 + 1) % COLORS.length].id} className="aspect-[3/4] w-full" />
        ))}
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
