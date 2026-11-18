import { useEffect, useRef, useState } from 'react'
import { RENT } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { monthlyPrice, rentShare, totalPrice } from '../lib/pricing'
import { useWishes } from '../lib/shop'
import type { Config } from '../types'
import { WishButton, useLineDescription } from './Basket'
import { Link } from './Link'
import { ShareButton } from './Share'

// ease out: quick start, gentle stop
const EASE_OUT_POWER = 3

export function useTweened(target: number, ms = 450) {
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setValue(target)
      return
    }
    const from = current.current
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / ms)
      current.current = from + (target - from) * (1 - (1 - progress) ** EASE_OUT_POWER)
      setValue(current.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])

  return Math.round(value)
}

export function PriceChange({ value, className = '' }: { value: number; className?: string }) {
  const { signed } = useI18n()
  const previous = useRef(value)
  const [change, setChange] = useState<{ id: number; diff: number } | null>(null)

  useEffect(() => {
    const diff = value - previous.current
    previous.current = value
    if (diff !== 0) setChange((lastChange) => ({ id: (lastChange?.id ?? 0) + 1, diff }))
  }, [value])

  if (!change) return null
  return (
    <span
      key={change.id}
      aria-hidden="true"
      className={`delta pointer-events-none absolute whitespace-nowrap text-[14px] font-bold tabular-nums text-copper ${className}`}
    >
      {signed(change.diff)}
    </span>
  )
}

export interface Renting {
  months: number
  onRent: () => void
}

function OrderButton({ config, onAdd, renting }: { config: Config; onAdd: () => void; renting?: Renting }) {
  const { t, money } = useI18n()
  const value = renting ? monthlyPrice(config, rentShare(renting.months)) : totalPrice(config)
  const shown = useTweened(value)
  return (
    <div className="relative">
      <PriceChange value={value} className="-top-6 right-1" />
      <button type="button" onClick={renting ? renting.onRent : onAdd} className="order">
        <span className="flex items-center gap-3">
          {t(renting ? 'rent.thisDesign' : 'price.addToCart')}
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </span>
        <span>
          <span className="order-price">{money(shown)}</span>
          {renting && <span className="ml-1.5 text-[13px] font-normal">{t('rent.perMonth')}</span>}
        </span>
      </button>
    </div>
  )
}

export function Summary({ config, onAdd, renting }: { config: Config; onAdd: () => void; renting?: Renting }) {
  const { t, money } = useI18n()
  const description = useLineDescription()(config)
  const wishes = useWishes()
  return (
    <section
      aria-label={t('price.yourSofa')}
      className="bg-surface px-6 pb-6 pt-4 lg:sticky lg:bottom-0 lg:z-10 lg:px-10"
    >
      <div className="mb-3 flex items-baseline justify-between gap-4 text-[14px]">
        <p className="min-w-0 tabular-nums">
          <span className="font-bold">{t('price.yourSofa')}</span>
          <span className="text-ink-soft"> · {description.line}</span>
          <span className="block text-ink-soft">{description.size}</span>
        </p>
        <span className="-mr-3 flex shrink-0 items-center self-center">
          <WishButton saved={wishes.has(config)} onToggle={() => wishes.toggle(config)} className="-my-2.5" />
          <ShareButton config={config} />
        </span>
      </div>
      {/* phones use MobileBar */}
      <div className="max-lg:hidden">
        <OrderButton config={config} onAdd={onAdd} renting={renting} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px] tabular-nums">
        {renting ? (
          <>
            <p className="text-ink-soft">
              {t('price.vat')} ·{' '}
              {t('rent.total', {
                price: money(monthlyPrice(config, rentShare(renting.months)) * renting.months),
                count: renting.months,
              })}
            </p>
            <button type="button" onClick={onAdd} className="link">
              {t('price.buyInstead', { price: money(totalPrice(config)) })}
            </button>
          </>
        ) : (
          <>
            <p className="text-ink-soft">
              {t('price.vat')} · {t('fact.delivery.short')}
            </p>
            <Link to="rent" className="link">
              {t('price.rentInstead', {
                price: money(monthlyPrice(config, Math.min(...RENT.map((option) => option.share)))),
              })}
            </Link>
          </>
        )}
      </div>
    </section>
  )
}

// sticky not fixed, so it docks at the end of the page
export function MobileBar({ config, onAdd, renting }: { config: Config; onAdd: () => void; renting?: Renting }) {
  return (
    <div className="sticky bottom-0 z-30 bg-surface p-3 lg:hidden">
      <OrderButton config={config} onAdd={onAdd} renting={renting} />
    </div>
  )
}
