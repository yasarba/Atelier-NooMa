import { useEffect, useRef, useState } from 'react'
import { RENT } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { accessories, toneHex } from '../data/products'
import { monthlyPrice, rentShare, totalPrice } from '../lib/pricing'
import { useCart } from '../lib/cart'
import { readSavedDesigns, saveDesign } from '../lib/savedDesigns'
import { useWishes } from '../lib/shop'
import type { Config } from '../types'
import { WishButton, useDescribe } from './Basket'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'
import { ProductCard } from './accessories/ProductCard'
import { Link } from './Link'
import { ShareButton } from './Share'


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
      const p = Math.min(1, (now - start) / ms)
      current.current = from + (target - from) * (1 - (1 - p) ** 3)
      setValue(current.current)
      if (p < 1) frame = requestAnimationFrame(step)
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
    if (diff !== 0) setChange((c) => ({ id: (c?.id ?? 0) + 1, diff }))
  }, [value])

  if (!change) return null
  return (
    <span key={change.id} aria-hidden="true"
      className={`delta pointer-events-none absolute whitespace-nowrap text-[14px] font-bold tabular-nums text-copper ${className}`}>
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
          {t(renting ? 'huur.dit' : 'prijs.mand')}
          <span className="arrow" aria-hidden="true">→</span>
        </span>
        <span>
          <span className="order-price">{money(shown)}</span>
          {renting && <span className="ml-1.5 text-[13px] font-normal">{t('huur.permaand')}</span>}
        </span>
      </button>
    </div>
  )
}

export function Summary({ config, onAdd, renting }: { config: Config; onAdd: () => void; renting?: Renting }) {
  const { t, money } = useI18n()
  const s = useDescribe()(config)
  const wishes = useWishes()

  return (
    <section aria-label={t('prijs.jouwbank')} className="bg-surface px-6 pb-6 pt-4 lg:sticky lg:bottom-0 lg:z-10 lg:px-10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-ink-soft">{t('prijs.jouwbank')}</p>
          <p className="text-xl font-bold">{s.line}</p>
          <span className="block text-ink-soft">{s.size}</span>
        </div>
        <span className="-mr-3 flex shrink-0 items-center self-center">
          <WishButton saved={wishes.has(config)} onToggle={() => wishes.toggle(config)} className="-my-2.5" />
          <ShareButton config={config} />
        </span>
      </div>
      <OrderButton config={config} onAdd={onAdd} renting={renting} />
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px] tabular-nums">
        {renting ? (
          <>
            <p className="text-ink-soft">{t('prijs.btw')} · {t('huur.totaal', { prijs: money(monthlyPrice(config, rentShare(renting.months)) * renting.months), n: renting.months })}</p>
            <button type="button" onClick={onAdd} className="link">{t('prijs.kopen', { prijs: money(totalPrice(config)) })}</button>
          </>
        ) : (
          <>
            <p className="text-ink-soft">{t('prijs.btw')} · {t('feit.levering.kort')}</p>
            <Link to="huren" className="link">{t('prijs.huren', { prijs: money(monthlyPrice(config, Math.min(...RENT.map((r) => r.share)))) })}</Link>
          </>
        )}
      </div>
    </section>
  )
}

  return (
    <section aria-label={t('prijs.jouwbank')}
      className="bg-surface px-6 pb-6 pt-4 lg:sticky lg:bottom-0 lg:z-10 lg:px-10">
      <div className="mb-3 flex items-baseline justify-between gap-4 text-[14px]">
        <p className="min-w-0 tabular-nums">
          <span className="font-bold">{t('prijs.jouwbank')}</span>
          <span className="text-ink-soft"> · {s.line}</span>
          <span className="block text-ink-soft">{s.size}</span>
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <SaveDesignButton config={config} />
          <ShareButton />
        </div>

      </div>
    </section>
  )
}

export function MobileBar({ config, onAdd, renting }: { config: Config; onAdd: () => void; renting?: Renting }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-surface p-3 lg:hidden">
      <OrderButton config={config} onAdd={onAdd} renting={renting} />
    </div>
  )
}
// Winkelmandpagina gemaakt door : DigiMinds (Thierry C)
export function CartPage({ sofas, onRemoveSofa }: {
  sofas: Config[]
  onRemoveSofa: (index: number) => void
}) {
  const { t, lang, pick, money } = useI18n()
  const { cart, add, remove, decrease } = useCart()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState({ name: '', email: '', address: '', postalCode: '', city: '' })
  const steps = [t('mand.stap.mand'), t('mand.stap.gegevens'), t('mand.stap.betalen'), t('mand.stap.bevestiging')]

  const accessoryItems = Object.entries(cart)
    .map(([id, quantity]) => ({ product: accessories.find((item) => item.id === id), quantity }))
    .filter((item): item is { product: (typeof accessories)[number]; quantity: number } => Boolean(item.product))
  const accessoryTotal = accessoryItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const sofaTotal = sofas.reduce((sum, sofa) => sum + totalPrice(sofa), 0)
  const total = sofaTotal + accessoryTotal
  const isEmpty = sofas.length === 0 && accessoryItems.length === 0

  const saveDetails = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setDetails({
      name: String(values.get('name') ?? ''),
      email: String(values.get('email') ?? ''),
      address: String(values.get('address') ?? ''),
      postalCode: String(values.get('postalCode') ?? ''),
      city: String(values.get('city') ?? ''),
    })
    setStep(2)
  }

  return (
    <main>
      <section className="relative isolate mx-auto max-w-6xl overflow-hidden px-6 py-12 lg:px-10 lg:py-16">
        <div className="relative z-10 px-0 py-2 sm:px-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">{lang === 'en' ? 'Your selection' : 'Uw selectie'}</p>
          <h2 id="cart-title" className="heading mt-3 text-[clamp(2.8rem,5vw,4.2rem)]">{t('mand.titel')}</h2>
          {step === 0 && (
            isEmpty ? (
              <div className="mt-8 flex min-h-44 flex-col justify-center border border-line bg-surface/40 px-6 py-8 sm:px-9">
                <p className="text-xl font-bold">{t('mand.leeg')}</p>
              </div>
            ) : (
              <ul className="mt-8 space-y-3">
                {sofas.map((sofa, index) => (
                  <li key={`${configCode(sofa)}-${index}`} className="flex items-center gap-4 border border-line bg-surface/40 p-3 sm:gap-6 sm:p-5">
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-bold">{lang === 'en' ? 'Sofa no. 1' : 'Bank nr. 1'}</p>
                      <p className="text-ink-soft">{`${configCode(sofa)} · ${pick(byId(MATERIALS, sofa.material).label)} · ${pick(byId(COLORS, sofa.color).label)}`}</p>
                      <button type="button" onClick={() => onRemoveSofa(index)} className="link mt-1 text-xs text-ink-soft">{t('mand.verwijder')}</button>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums">{money(totalPrice(sofa))}</span>
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
      </section>
    </main>
  )
}

