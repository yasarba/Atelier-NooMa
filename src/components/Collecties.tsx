import { useEffect, useState } from 'react'
import { PRESETS, SALE_START } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { SofaPic } from './Basket'
import { pictured } from './home/Layouts'
import { Link } from './Link'

type Preset = (typeof PRESETS)[number]

// a timer that restarts per visitor is fake urgency (acm)
const END = new Date(SALE_START).getTime()

function useCountdown() {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (now >= END) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [now >= END])

  return Math.max(0, END - now)
}

function useClock() {
  const { t } = useI18n()
  return (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const days = Math.floor(seconds / 86400)
    const part = (value: number) => String(value).padStart(2, '0')
    const time = `${part(Math.floor((seconds % 86400) / 3600))}:${part(Math.floor((seconds % 3600) / 60))}:${part(seconds % 60)}`
    return days ? `${days === 1 ? t('col.dag') : t('col.dagen', { count: days })} ${time}` : time
  }
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'} />
    </svg>
  )
}

const arrow = 'grid size-10 shrink-0 place-items-center bg-surface transition-colors hover:bg-accent hover:text-on-accent sm:size-14'

function Carousel({ title, presets, open }: { title: Key; presets: Preset[]; open: boolean }) {
  const { t, pick, money } = useI18n()
  const [index, setIndex] = useState(0)
  const count = presets.length
  const preset = presets[index]
  const config = pictured(preset)
  const go = (to: number) => setIndex((to + count) % count)
  const half = Math.floor(count / 2)

  return (
    <section className="mx-auto mt-16 w-full max-w-[76rem] text-center lg:mt-24">
      <h2 className="heading text-[2.2rem] lg:text-[3.2rem]">{t(title)}</h2>

      <div className="mt-8 flex items-center gap-2 sm:gap-6">
        <button type="button" aria-label={t('col.vorige')} onClick={() => go(index - 1)} className={arrow}>
          <Chevron dir="left" />
        </button>

        <div className="relative aspect-[4/3] min-w-0 flex-1 overflow-hidden sm:aspect-[2/1]">
          {presets.map((option, i) => {
            // -1 left, 0 middle, 1 right, the rest hides behind
            const offset = ((i - index + count + half) % count) - half
            const side = Math.abs(offset) === 1
            const middle = offset === 0
            const optionConfig = pictured(option)
            const style = {
              transform: `translateX(${offset * 92}%) scale(${middle ? 1 : 0.78})`,
              opacity: middle ? 1 : side ? 0.5 : 0,
              zIndex: middle ? 10 : 1,
            }
            const className =
              'absolute inset-y-0 left-[14%] w-[72%] bg-surface p-6 transition-[transform,opacity] duration-[1600ms] ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none sm:left-[25%] sm:w-1/2 sm:p-10'
            const pic = (
              <span className="block h-full w-full">
                <SofaPic config={optionConfig} />
              </span>
            )
            if (!middle) {
              return (
                <button key={option.id} type="button" tabIndex={side ? 0 : -1} aria-hidden={!side} aria-label={pick(option.label)}
                  onClick={() => go(i)} style={{ ...style, pointerEvents: side ? 'auto' : 'none' }} className={className}>
                  {pic}
                </button>
              )
            }
            // not for sale yet: no way into the configurator
            return open ? (
              <Link key={option.id} to="kiezen" config={optionConfig} style={style} className={className}>
                {pic}
              </Link>
            ) : (
              <div key={option.id} style={style} className={className}>
                {pic}
              </div>
            )
          })}
        </div>

        <button type="button" aria-label={t('col.volgende')} onClick={() => go(index + 1)} className={arrow}>
          <Chevron dir="right" />
        </button>
      </div>

      <div className="mt-8" aria-live="polite">
        <p className="heading text-[2rem] lg:text-[2.8rem]">{pick(preset.label)}</p>
        <p className="mt-2 tabular-nums text-ink-soft">
          {t('presets.vanaf', { prijs: money(totalPrice(config)) })} · {index + 1} / {count}
        </p>
        {open && (
          <Link to="kiezen" config={config} className="link mt-4 inline-block font-bold">
            {t('opst.bekijk')} →
          </Link>
        )}
      </div>
    </section>
  )
}

export function CollectiesPage() {
  const { t } = useI18n()
  const left = useCountdown()
  const clock = useClock()
  const open = left === 0

  return (
    <main className="px-6 pb-24 pt-12 lg:px-10 lg:pt-20">
      <header className="mx-auto max-w-[40rem] text-center">
        <h1 className="heading text-[3rem] lg:text-[5rem]">{t('col.titel')}</h1>
        <div className="mt-8 bg-surface px-6 py-5" role="timer">
          <p className="text-[14px] font-bold tracking-wide text-ink-soft">
            {open ? t('col.verkoop') : t('col.timer')}
          </p>
          {!open && <p className="mt-1 text-[2rem] font-extrabold tabular-nums lg:text-[2.6rem]">{clock(left)}</p>}
        </div>
      </header>
      <Carousel title="col.een" presets={PRESETS} open={open} />
      <Carousel title="col.twee" presets={PRESETS} open={open} />
    </main>
  )
}