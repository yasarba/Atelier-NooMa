import { useState } from 'react'
import { PRESETS, type Preset } from '../../data/sofa'
import { useReveal } from '../../hooks/useReveal'
import { measureSofa } from '../../lib/geometry'
import { useI18n, type Key } from '../../lib/i18n'
import type { ColorId, Config } from '../../types'
import { Link } from '../Link'
import { Rise } from '../Rise'
import { SofaFront } from '../SofaFront'

export const LOOK: Record<string, { color: ColorId; wall: string; floor: string; text: Key }> = {
  compact: { color: 'copper', wall: '#eadbd2', floor: '#d8c0b2', text: 'layouts.compact' },
  family: { color: 'moss-green', wall: '#ebe3d5', floor: '#d6c8b2', text: 'layouts.family' },
  lounge: { color: 'old-rose', wall: '#5e2c37', floor: '#4a222b', text: 'layouts.lounge' },
}

export const pictured = (preset: Preset): Config => ({
  ...preset.modules,
  material: 'basic',
  color: LOOK[preset.id].color,
})

export function Layouts() {
  const { t } = useI18n()
  const head = useReveal<HTMLDivElement>()

  return (
    <section id="layouts" aria-labelledby="layouts-title" className="py-16 lg:py-24">
      <div ref={head} className="px-6 lg:px-10">
        <h2 id="layouts-title" className="heading text-[clamp(2.7rem,4.6vw,4.8rem)]">
          <Rise text={t('presets.title')} />
        </h2>
        <p className="rise-next mt-4 max-w-[60ch] text-[1.15rem] leading-snug text-ink-soft">{t('layouts.sub')}</p>
      </div>
      <ul className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-10 lg:pb-0">
        {PRESETS.map((preset) => (
          <li
            key={preset.id}
            className="w-[78vw] max-w-[24rem] shrink-0 snap-start scroll-ml-6 lg:w-auto lg:max-w-none"
          >
            <LayoutCard preset={preset} />
          </li>
        ))}
      </ul>
    </section>
  )
}

// no reveal so the next card peeks in on phones
function LayoutCard({ preset }: { preset: Preset }) {
  const { t, pick } = useI18n()
  const look = LOOK[preset.id]
  const config: Config = { ...preset.modules, material: 'basic', color: look.color }
  const [drawn, setDrawn] = useState(false)

  return (
    <Link to="configurator" config={config} className="group block">
      <span className="arch block aspect-[4/5] overflow-hidden" style={{ background: look.wall }}>
        {drawn ? (
          <svg
            viewBox="-188 -335 376 470"
            className="block h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            aria-hidden="true"
            focusable="false"
          >
            <rect x={-400} y={0} width={800} height={300} fill={look.floor} />
            <SofaFront config={config} mode="room" tone={`fab-${look.color}`} />
          </svg>
        ) : (
          // the drawing on file://
          <img
            src={`./renders/layouts/${preset.id}.webp`}
            alt=""
            loading="lazy"
            onError={() => setDrawn(true)}
            className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
      </span>
      <span className="heading mt-5 block text-[2.5rem]">{pick(preset.label)}</span>
      <span className="mt-1.5 block text-[15px] text-ink-soft">
        {t(look.text)} · {t('layouts.wide', { cm: measureSofa(config).width })}
      </span>
      <span className="link mt-3 inline-block text-[15px] group-hover:decoration-current">{t('layouts.view')} →</span>
    </Link>
  )
}
