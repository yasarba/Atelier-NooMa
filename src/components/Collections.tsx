import { useEffect, useState } from 'react'
import { PRESETS, SALE_START } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { DAY_MS, HOUR_MS, MINUTE_MS, SECOND_MS } from '../lib/time'
import { SofaPic } from './Basket'
import { pictured } from './home/Layouts'
import { Link } from './Link'
import { PageTitle } from './PageTitle'

type Preset = (typeof PRESETS)[number]

// a timer that restarts per visitor is fake urgency (acm)
const END = new Date(SALE_START).getTime()

// the cards next to the middle one
const CAROUSEL_SIDE = { shiftPercent: 92, scale: 0.78, opacity: 0.5 }
const MIDDLE_LAYER = 10

function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  const isOver = now >= END

  useEffect(() => {
    if (isOver) return
    const id = window.setInterval(() => setNow(Date.now()), SECOND_MS)
    return () => window.clearInterval(id)
  }, [isOver])

  return Math.max(0, END - now)
}

function useClock() {
  const { t } = useI18n()
  return (ms: number) => {
    const days = Math.floor(ms / DAY_MS)
    const hours = Math.floor((ms % DAY_MS) / HOUR_MS)
    const minutes = Math.floor((ms % HOUR_MS) / MINUTE_MS)
    const seconds = Math.floor((ms % MINUTE_MS) / SECOND_MS)
    const part = (value: number) => String(value).padStart(2, '0')
    const time = `${part(hours)}:${part(minutes)}:${part(seconds)}`
    if (!days) return time
    const dayText = days === 1 ? t('collections.day') : t('collections.days', { count: days })
    return `${dayText} ${time}`
  }
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={dir === 'left' ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'} />
    </svg>
  )
}

// the middle card fully, the two next to it half, the rest hidden behind
function cardOpacity(middle: boolean, side: boolean) {
  if (middle) return 1
  if (side) return CAROUSEL_SIDE.opacity
  return 0
}

const arrow =
  'grid size-10 shrink-0 place-items-center bg-surface transition-colors hover:bg-accent hover:text-on-accent sm:size-14'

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
        <button type="button" aria-label={t('collections.previous')} onClick={() => go(index - 1)} className={arrow}>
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
              transform: `translateX(${offset * CAROUSEL_SIDE.shiftPercent}%) scale(${middle ? 1 : CAROUSEL_SIDE.scale})`,
              opacity: cardOpacity(middle, side),
              zIndex: middle ? MIDDLE_LAYER : 1,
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
                <button
                  key={option.id}
                  type="button"
                  tabIndex={side ? 0 : -1}
                  aria-hidden={!side}
                  aria-label={pick(option.label)}
                  onClick={() => go(i)}
                  style={{ ...style, pointerEvents: side ? 'auto' : 'none' }}
                  className={className}
                >
                  {pic}
                </button>
              )
            }
            // not for sale yet: no way into the configurator
            return open ? (
              <Link key={option.id} to="configurator" config={optionConfig} style={style} className={className}>
                {pic}
              </Link>
            ) : (
              <div key={option.id} style={style} className={className}>
                {pic}
              </div>
            )
          })}
        </div>

        <button type="button" aria-label={t('collections.next')} onClick={() => go(index + 1)} className={arrow}>
          <Chevron dir="right" />
        </button>
      </div>

      <div className="mt-8" aria-live="polite">
        <p className="heading text-[2rem] lg:text-[2.8rem]">{pick(preset.label)}</p>
        <p className="mt-2 tabular-nums text-ink-soft">
          {t('presets.from', { price: money(totalPrice(config)) })} · {index + 1} / {count}
        </p>
        {open && (
          <Link to="configurator" config={config} className="link mt-4 inline-block font-bold">
            {t('layouts.view')} →
          </Link>
        )}
      </div>
    </section>
  )
}

export function CollectionsPage() {
  const { t } = useI18n()
  const left = useCountdown()
  const clock = useClock()
  const open = left === 0

  return (
    <main className="px-6 pb-24 pt-12 lg:px-10 lg:pt-20">
      <PageTitle name={t('collections.title')} />
      <header className="mx-auto max-w-[40rem] text-center">
        <h1 className="heading text-[3rem] lg:text-[5rem]">{t('collections.title')}</h1>
        <div className="mt-8 bg-surface px-6 py-5" role="timer">
          <p className="text-[14px] font-bold tracking-wide text-ink-soft">
            {open ? t('collections.onSale') : t('collections.timer')}
          </p>
          {!open && <p className="mt-1 text-[2rem] font-extrabold tabular-nums lg:text-[2.6rem]">{clock(left)}</p>}
        </div>
      </header>
      <Carousel title="collections.one" presets={PRESETS} open={open} />
      <Carousel title="collections.two" presets={PRESETS} open={open} />
    </main>
  )
}
