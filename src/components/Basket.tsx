import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, ENDS, ITEMS, MATERIALS, SEATS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR, configCode } from '../lib/config'
import { dimensions, looseSize } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { useNav } from '../lib/route'
import { isLoose, linePrice, type LineKey } from '../lib/pricing'
import type { BasketItem } from '../lib/shop'
import type { Config, Line } from '../types'
import { CrossIcon, HeartIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'

export function useDescribe() {
  const { t, pick } = useI18n()
  const fabric = (material: string, color: string) =>
    `${pick(byId(MATERIALS, material as Config['material']).label)} · ${pick(byId(COLORS, color).label).toLowerCase()}`
  return (line: Line) => {
    if (isLoose(line)) {
      const item = byId(ITEMS, line.item)
      const size = looseSize(line)
      const name = `${pick(item.label)}${line.item === 'zitdeel' ? ` ${pick(byId(SEATS, line.seats ?? 2).label)}` : ''}`
      return {
        line: item.fabric ? `${name} · ${fabric(line.material ?? 'basis', line.color ?? 'ivoor')}` : name,
        size: size ? `${size.join(' × ')} cm` : t('los.stalen.aantal', { n: MATERIALS.length * COLORS.length }),
      }
    }
    const d = dimensions(line)
    return { line: `${configCode(line)} · ${fabric(line.material, line.color)}`, size: `${d.width} × ${d.depth} × ${d.height} cm` }
  }
}

export function useLineLabel() {
  const { t, pick } = useI18n()
  return (c: Config, key: LineKey) => {
    const material = byId(MATERIALS, c.material)
    return {
      base: t('regel.base'),
      seats: t('regel.seats', { zit: pick(byId(SEATS, c.seats).label) }),
      left: t('regel.left', { deel: pick(byId(ENDS, c.left).label) }),
      right: t('regel.right', { deel: pick(byId(ENDS, c.right).label) }),
      stool: t('regel.stool'),
      fabric: t('regel.fabric', { stof: pick(material.label).toLowerCase(), pct: Math.round((material.factor - 1) * 100) }),
    }[key]
  }
}

// the sofa render on its own, the line shape when the one-file build cant load renders
export function SofaPic({ config, aspect = 5 / 2 }: { config: Config; aspect?: number }) {
  return <SofaCutout interior={DEFAULT_INTERIOR} config={config} aspect={aspect} fallback={<Thumb config={config} />} />
}

// whatever the line is: the sofa, or the photo of the part
export function LinePic({ line, aspect = 5 / 2 }: { line: Line; aspect?: number }) {
  return isLoose(line) ? <ItemPic line={line} className="h-full w-full" /> : <SofaPic config={line} aspect={aspect} />
}

// the sofa standing in an arch with a bit of floor, like the layout cards on the homepage
export function SofaArch({ config, wall = 'var(--surface)', className = '' }: { config: Config; wall?: string; className?: string }) {
  return (
    <span className={`arch relative block aspect-[4/5] overflow-hidden ${className}`}
      style={{ background: `linear-gradient(${wall} 70%, color-mix(in srgb, var(--ink) 9%, ${wall}) 70%)` }}>
      <span className="absolute inset-x-[9%] bottom-[18%] h-[34%]">
        <SofaPic config={config} aspect={1.9} />
      </span>
    </span>
  )
}

export function WishButton({ saved, onToggle, className = '' }: { saved: boolean; onToggle: () => void; className?: string }) {
  const { t } = useI18n()
  // only bump when u click it, not every saved heart on the verlanglijst at once
  const [clicked, setClicked] = useState(false)
  return (
    <button type="button" aria-pressed={saved} aria-label={t('wens.bewaar')} title={t(saved ? 'wens.bewaard' : 'wens.bewaar')}
      onClick={() => {
        setClicked(true)
        onToggle()
      }}
      className={`grid size-11 shrink-0 place-items-center transition-colors hover:text-accent ${className}`}>
      <HeartIcon key={String(saved)} filled={saved} bump={clicked} />
    </button>
  )
}

export type StepIndex = 0 | 1 | 2 | 3

export function StepBar({ at, onBack }: { at: StepIndex; onBack?: (step: StepIndex) => void }) {
  const { t } = useI18n()
  const steps = [t('mand.stap.mand'), t('mand.stap.gegevens'), t('mand.stap.betalen'), t('mand.stap.bevestiging')]
  return (
    <ol aria-label={t('mand.stappen')} className="grid grid-cols-2 gap-1.5 text-[12.5px] sm:grid-cols-4">
      {steps.map((step, i) => {
        const look = i === at ? 'bg-accent font-bold text-on-accent' : i < at ? 'bg-chosen text-ink' : 'bg-surface text-ink-soft'
        return (
          <li key={step} aria-current={i === at ? 'step' : undefined} className={`leading-tight ${look}`}>
            {onBack && i < at ? (
              <button type="button" onClick={() => onBack(i as StepIndex)} className="block w-full px-2.5 py-2 text-left">
                {step}
              </button>
            ) : (
              <span className="block px-2.5 py-2">{step}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function CartDialog({ open, items, expired, onClose, onRemove, onCheckout }: {
  open: boolean
  items: BasketItem[]
  expired: boolean
  onClose: () => void
  onRemove: (id: string) => void
  onCheckout: () => void
}) {
  const { t, money, time } = useI18n()
  const { page } = useNav()
  const describe = useDescribe()
  const ref = useRef<HTMLDialogElement>(null)
  const checkoutRef = useRef<HTMLButtonElement>(null)
  const [folding, setFolding] = useState(false)
  const total = items.reduce((sum, item) => sum + linePrice(item.line), 0)
  const held = items.length ? Math.min(...items.map((item) => item.heldUntil)) : 0

  // no view transition here, it draws the lines outside the dialog when it scrolls
  const remove = (line: HTMLElement, id: string) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onRemove(id)
    line.style.overflow = 'hidden'
    line.style.pointerEvents = 'none'
    line.animate([
      { opacity: 1, height: `${line.offsetHeight}px` },
      { opacity: 0, height: `${line.offsetHeight}px`, offset: 0.35 },
      { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '0px' },
    ], { duration: 480, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)', fill: 'forwards' }).onfinish = () => onRemove(id)
  }

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal focuses the first button otherwise, which is remove. react never writes autofocus
      checkoutRef.current?.focus()
    }
    // opened again while it was folding shut
    if (open) setFolding(false)
    // fold it shut first like the menu, onAnimationEnd closes it
    if (!open && dialog.open) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.close()
      else setFolding(true)
    }
  }, [open])

  // to checkout or another page: gone before the page transition takes its picture of the new page
  useLayoutEffect(() => {
    ref.current?.close()
  }, [page])

  return (
    <dialog ref={ref} aria-labelledby="cart-title"
      onClose={() => {
        setFolding(false)
        onClose()
      }}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      onAnimationEnd={(e) => e.target === ref.current && e.animationName === 'fold' && ref.current.close()}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-2rem))] bg-paper p-0 text-ink backdrop:bg-ink/55 ${folding ? 'fold' : 'unfold'}`}>
      <div className="p-6 sm:p-9">
        <StepBar at={0} />
        {expired && <p role="status" className="mt-6 bg-chosen px-4 py-3 text-[15px]">{t('mand.verlopen')}</p>}
        <h2 id="cart-title" className="heading mt-8 text-[2.6rem]">
          {t(!items.length ? 'mand.leeg' : items.some((item) => isLoose(item.line)) ? 'mand.titel.los' : items.length > 1 ? 'mand.titel.meer' : 'mand.titel')}
        </h2>

        {items.length > 0 ? (
          <>
            {/* mb not gap, a gap stays behind when a line folds shut */}
            <ul className="mt-6 grid">
              {items.map((item) => {
                const s = describe(item.line)
                return (
                  <li key={item.id} className="mb-2 flex items-center gap-4 bg-surface p-4 sm:gap-5">
                    <span className="block aspect-[5/2] w-28 shrink-0 sm:w-36">
                      <LinePic line={item.line} />
                    </span>
                    <div className="min-w-0 flex-1 text-[14px] tabular-nums sm:text-[15px]">
                      <p className="font-bold">{s.line}</p>
                      <p className="text-ink-soft">{s.size}</p>
                      <p className="mt-1">{money(linePrice(item.line))}</p>
                    </div>
                    <button type="button" onClick={(e) => remove(e.currentTarget.closest('li')!, item.id)} aria-label={`${t('mand.weg')}: ${s.line}`}
                      className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center self-start text-ink-soft transition-colors hover:bg-paper hover:text-ink">
                      <CrossIcon />
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="bg-surface px-4 py-3 text-[15px]">
              {t(items.length > 1 ? 'mand.vast.meer' : 'mand.vast', { tijd: time(held) })}
            </p>
            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-ink-soft">
                {t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span>
              </span>
              <span className="text-[1.6rem] font-extrabold tabular-nums">{money(total)}</span>
            </div>
            <button ref={checkoutRef} type="button" onClick={onCheckout} className="order mt-6">
              <span>{t('mand.afrekenen')}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={onClose} className="link mt-4 block text-[15px]">
              {t('mand.verder')}
            </button>
          </>
        ) : (
          <Link to="kiezen" onClick={() => page === 'kiezen' && onClose()} className="order mt-6">
            <span>{t('held.cta')}</span>
            <span className="arrow" aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </dialog>
  )
}
