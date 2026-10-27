import { useState } from 'react'
import { PRESETS, type Preset } from '../../data/sofa'
import { dimensions } from '../../lib/geometry'
import { useI18n, type Key } from '../../lib/i18n'
import { totalPrice } from '../../lib/pricing'
import { useReveal } from '../../lib/useReveal'
import type { Config } from '../../types'
import { Link } from '../Link'
import { SofaFront } from '../SofaFront'

export const LOOK: Record<string, { color: string; wall: string; floor: string; text: Key }> = {
  compact: { color: 'koper', wall: '#eadbd2', floor: '#d8c0b2', text: 'opst.compact' },
  familie: { color: 'mosgroen', wall: '#ebe3d5', floor: '#d6c8b2', text: 'opst.familie' },
  lounge: { color: 'oudroze', wall: '#5e2c37', floor: '#4a222b', text: 'opst.lounge' },
}

export const pictured = (preset: Preset): Config => ({ ...preset.modules, material: 'basis', color: LOOK[preset.id].color })

export function Layouts() {
  const { t } = useI18n()
  const head = useReveal<HTMLDivElement>()

  return (
    <section id="opstellingen" aria-labelledby="opst-titel" className="py-16 lg:py-24">
      <div ref={head} className="reveal px-6 lg:px-10">
        <h2 id="opst-titel" className="heading text-[clamp(2.7rem,4.6vw,4.8rem)]">{t('presets.titel')}</h2>
        <p className="mt-4 max-w-[38ch] text-[1.15rem] leading-snug text-ink-soft">{t('opst.sub')}</p>
      </div>
      <ul className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-10 lg:pb-0">
        {PRESETS.map((preset, i) => (
          <li key={preset.id} className="w-[78vw] max-w-[24rem] shrink-0 snap-start scroll-ml-6 lg:w-auto lg:max-w-none">
            <LayoutCard preset={preset} delay={i * 120} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function LayoutCard({ preset, delay }: { preset: Preset; delay: number }) {
  const { t, pick, money } = useI18n()
  const ref = useReveal<HTMLAnchorElement>(0.15)
  const look = LOOK[preset.id]
  const config: Config = { ...preset.modules, material: 'basis', color: look.color }
  const [drawn, setDrawn] = useState(false)

  return (
    <Link ref={ref} to="kiezen" config={config} className="reveal group block" style={{ transitionDelay: `${delay}ms` }}>
      <span className="arch block aspect-[4/5] overflow-hidden" style={{ background: look.wall }}>
        {drawn ? (
          <svg viewBox="-166 -308 332 415" className="block h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            aria-hidden="true" focusable="false">
            <rect x={-400} y={0} width={800} height={300} fill={look.floor} />
            <SofaFront config={config} mode="room" tone={`fab-${look.color}`} />
          </svg>
        ) : (
          // the drawing stays as backup for the one-file build, it cant load images from disk
          <img src={`./renders/opstellingen/${preset.id}.webp`} alt="" loading="lazy" onError={() => setDrawn(true)}
            className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        )}
      </span>
      <span className="mt-5 flex items-baseline justify-between gap-4">
        <span className="heading text-[2.5rem]">{pick(preset.label)}</span>
        <span className="font-bold tabular-nums">{t('presets.vanaf', { prijs: money(totalPrice(config)) })}</span>
      </span>
      <span className="mt-1.5 block text-[15px] text-ink-soft">
        {t(look.text)} · {t('opst.breed', { cm: dimensions(config).width })}
      </span>
      <span className="link mt-3 inline-block text-[15px] group-hover:decoration-current">{t('opst.bekijk')} →</span>
    </Link>
  )
}
