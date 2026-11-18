import { useState } from 'react'
import { PRESETS, RENT } from '../../data/sofa'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../lib/i18n'
import { monthlyPrice } from '../../lib/pricing'
import type { Config, Loose } from '../../types'
import { ItemPic } from '../ItemPic'
import { Link } from '../Link'
import { SofaFront } from '../SofaFront'
import { pictured } from './Layouts'

const RENT_SOFA: Config = { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'luxury', color: 'ink' }

const PARTS: Loose[] = [
  { item: 'armrest', material: 'basic', color: 'ink' },
  { item: 'headrest', material: 'comfort', color: 'copper' },
  { item: 'cushion', material: 'exclusive', color: 'wine-red' },
]

// rent and parts get a place on the homepage too, not only in the menu
export function Ways() {
  const { t, money } = useI18n()
  const reveal = useReveal<HTMLElement>()
  const from = Math.min(...RENT.flatMap((term) => PRESETS.map((preset) => monthlyPrice(pictured(preset), term.share))))

  return (
    <section ref={reveal} id="more" aria-labelledby="more-title" className="px-6 pb-16 lg:px-10 lg:pb-24">
      <h2 id="more-title" className="heading rise-next max-w-[18ch] text-[clamp(2.4rem,4vw,4rem)]">
        {t('ways.title')}
      </h2>
      <div className="rise-next mt-10 grid gap-12 lg:mt-14 lg:grid-cols-2 lg:gap-8">
        <Link to="business" className="group block">
          <span className="arch block aspect-[4/3] overflow-hidden bg-surface lg:aspect-[16/10]">
            <RentPicture />
          </span>
          <span className="heading mt-5 block text-[2.5rem]">{t('nav.business')}</span>
          <span className="mt-2 block max-w-[42ch] text-[15px] leading-snug text-ink-soft">
            {t('ways.rent.text', { price: money(from) })}
          </span>
          <span className="link mt-3 inline-block text-[15px] group-hover:decoration-current">
            {t('ways.business.link')} →
          </span>
        </Link>

        <Link to="parts" className="group block">
          <span className="arch block aspect-[4/3] overflow-hidden bg-surface lg:aspect-[16/10]">
            <span className="grid h-full grid-cols-3 items-end gap-2 px-4 pb-4 pt-10">
              {PARTS.map((line) => (
                <span key={line.item} className="block h-[78%]">
                  <ItemPic
                    line={line}
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </span>
              ))}
            </span>
          </span>
          <span className="heading mt-5 block text-[2.5rem]">{t('parts.title')}</span>
          <span className="mt-2 block max-w-[42ch] text-[15px] leading-snug text-ink-soft">{t('ways.parts.text')}</span>
          <span className="link mt-3 inline-block text-[15px] group-hover:decoration-current">
            {t('ways.parts.link')} →
          </span>
        </Link>
      </div>

      <Link
        to="model"
        className="on-dark rise-next group mt-12 flex flex-col gap-6 bg-ink px-6 py-8 text-paper sm:flex-row sm:items-end sm:justify-between lg:mt-16 lg:px-10 lg:py-12"
      >
        <span className="block">
          <span className="block text-[12px] font-bold uppercase tracking-[0.16em] text-paper/65">3D · 360°</span>
          <span className="heading mt-3 block max-w-[24ch] text-[clamp(2.2rem,4vw,3.6rem)] text-paper">
            {t('ways.model.title')}
          </span>
          <span className="mt-3 block max-w-[48ch] text-[15px] text-paper/75">{t('ways.model.text')}</span>
        </span>
        <span className="link link-light shrink-0 text-[15px] font-bold">
          {t('ways.model.link')}{' '}
          <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </span>
      </Link>
    </section>
  )
}

// the drawing on file:// or when the render is missing
function RentPicture() {
  const [drawn, setDrawn] = useState(false)
  if (drawn) {
    return (
      <svg viewBox="-188 -335 376 470" className="block h-full w-full" aria-hidden="true" focusable="false">
        <rect x={-400} y={0} width={800} height={300} fill="var(--surface)" />
        <SofaFront config={RENT_SOFA} mode="room" tone="fab-ink" />
      </svg>
    )
  }
  return (
    <img
      src="./renders/modern/video/wide.webp"
      alt=""
      loading="lazy"
      onError={() => setDrawn(true)}
      className="block h-full w-full object-cover object-[50%_60%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  )
}
