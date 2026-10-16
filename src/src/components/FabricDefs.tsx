import boucle from '../assets/textures/boucle.png'
import katoen from '../assets/textures/katoen.png'
import velours from '../assets/textures/velours.png'
import wolmix from '../assets/textures/wolmix.png'
import { fabricTones } from '../lib/color'
import type { Texture } from '../types'

const TEXTURES: Record<Texture, string> = { weave: katoen, melange: wolmix, boucle, velvet: velours }

export function FabricTones({ id, hex }: { id: string; hex: string }) {
  const t = fabricTones(hex)
  const stop = (offset: number, color: string, opacity = 1) => (
    <stop offset={offset} className="fabric-stop" style={{ stopColor: color }} stopOpacity={opacity} />
  )

  return (
    <>
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
        {stop(0, t.light)}
        {stop(0.4, t.base)}
        {stop(1, t.dark)}
      </linearGradient>
      <linearGradient id={`${id}-surface`} x1="0" y1="0" x2="0" y2="1">
        {stop(0, t.top)}
        {stop(0.5, t.top)}
        {stop(0.6, t.bright)}
        {stop(0.8, t.base, 0)}
        {stop(1, t.base, 0)}
      </linearGradient>
      <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
        {stop(0, t.light)}
        {stop(0.5, t.base)}
        {stop(1, t.dark)}
      </linearGradient>
      <linearGradient id={`${id}-core`} x1="0" y1="0" x2="0" y2="1">
        {stop(0, t.deep)}
        {stop(1, t.core)}
      </linearGradient>
    </>
  )
}

export function FabricDefs({ hex }: { hex: string }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <FabricTones id="fab" hex={hex} />

        <linearGradient id="ov-sides" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".26" />
          <stop offset=".16" stopColor="#000" stopOpacity="0" />
          <stop offset=".84" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".26" />
        </linearGradient>
        <linearGradient id="ov-light" x1="0" y1="0" x2="1" y2=".35">
          <stop offset="0" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="ov-under" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id="ov-ao-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ov-crest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".17" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ov-puff" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".11" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ov-contact" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>

        {/* 1 tile = 24x24 cm */}
        {(Object.keys(TEXTURES) as Texture[]).map((id) => (
          <pattern key={id} id={`tex-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <image href={TEXTURES[id]} width="24" height="24" />
          </pattern>
        ))}
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".38" stopColor="#fff" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".14" />
        </linearGradient>

        <linearGradient id="swatch-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".14" />
        </linearGradient>

        <linearGradient id="plinth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120f0e" />
          <stop offset="1" stopColor="#262120" />
        </linearGradient>

        <radialGradient id="floor-shadow">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset=".6" stopColor="#000" stopOpacity=".22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>

        <pattern id="hatch" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="2.6" style={{ stroke: 'var(--ink)' }} strokeWidth=".45" />
        </pattern>
        <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" style={{ stroke: 'var(--ink)' }} strokeOpacity=".06" strokeWidth=".3" />
        </pattern>
        <pattern id="grid-50" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="url(#grid)" />
          <path d="M50 0H0V50" fill="none" style={{ stroke: 'var(--ink)' }} strokeOpacity=".11" strokeWidth=".45" />
        </pattern>
      </defs>
    </svg>
  )
}
