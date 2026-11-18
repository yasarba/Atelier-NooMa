import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, ENDS, ITEMS, MATERIALS, SEATS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR } from '../lib/config'
import { formatSize, measureLoose, measureSofa } from '../lib/geometry'
import { useBasket } from '../hooks/useBasket'
import { useI18n, type Key } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/motion'
import { usePage } from '../lib/route'
import { isLoose, linePrice, type LineKey } from '../lib/pricing'
import { basketLines, type BasketItem } from '../lib/shop'
import type { ColorId, Config, Line, MaterialId } from '../types'
import { CrossIcon, HeartIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'

function stepLook(index: number, current: number) {
  if (index === current) return 'bg-accent font-bold text-on-accent'
  if (index < current) return 'bg-chosen text-ink'
  return 'bg-surface text-ink-soft'
}

export function useLineDescription() {
  const { t, pick, money } = useI18n()
  const fabric = (material: MaterialId, color: ColorId) =>
    `${pick(byId(MATERIALS, material).label)} · ${pick(byId(COLORS, color).label).toLowerCase()}`
  return (line: Line) => {
    if (isLoose(line)) {
      if (line.item === 'gift-card')
        return { line: `${t('giftCard.title')} · ${money(line.amount ?? 0)}`, size: t('giftCard.mail') }
      const item = byId(ITEMS, line.item)
      const size = measureLoose(line)
      const name = `${pick(item.label)}${line.item === 'seat' ? ` ${pick(byId(SEATS, line.seats ?? 2).label)}` : ''}`
      return {
        line: item.fabric ? `${name} · ${fabric(line.material ?? 'basic', line.color ?? 'ivory')}` : name,
        size: size ? formatSize(size) : t('parts.swatches.count', { count: MATERIALS.length * COLORS.length }),
      }
    }
    const sofaSize = measureSofa(line)
    // words, the A·2·A code is only for the drawings
    return {
      line: `${pick(byId(SEATS, line.seats).label)} · ${fabric(line.material, line.color)}`,
      size: formatSize([sofaSize.width, sofaSize.depth, sofaSize.height]),
    }
  }
}

export function useLineLabel() {
  const { t, pick } = useI18n()
  return (config: Config, key: LineKey) => {
    const material = byId(MATERIALS, config.material)
    return {
      base: t('priceLine.base'),
      seats: t('priceLine.seats', { seats: pick(byId(SEATS, config.seats).label) }),
      left: t('priceLine.left', { part: pick(byId(ENDS, config.left).label) }),
      right: t('priceLine.right', { part: pick(byId(ENDS, config.right).label) }),
      stool: t('priceLine.stool'),
      fabric: t('priceLine.fabric', {
        fabric: pick(material.label).toLowerCase(),
        pct: Math.round((material.factor - 1) * 100),
      }),
    }[key]
  }
}

// 5 to 2, the shape of a sofa seen from the front
const SOFA_ASPECT = 2.5

export function SofaPic({ config, aspect = SOFA_ASPECT }: { config: Config; aspect?: number }) {
  return <SofaCutout interior={DEFAULT_INTERIOR} config={config} aspect={aspect} fallback={<Thumb config={config} />} />
}

export function LinePic({ line, aspect = SOFA_ASPECT }: { line: Line; aspect?: number }) {
  return isLoose(line) ? <ItemPic line={line} className="h-full w-full" /> : <SofaPic config={line} aspect={aspect} />
}

export function SofaArch({
  config,
  wall = 'var(--surface)',
  className = '',
}: {
  config: Config
  wall?: string
  className?: string
}) {
  return (
    <span
      className={`arch relative block aspect-[4/5] overflow-hidden ${className}`}
      style={{ background: `linear-gradient(${wall} 70%, color-mix(in srgb, var(--ink) 9%, ${wall}) 70%)` }}
    >
      <span className="absolute inset-x-[9%] bottom-[18%] h-[34%]">
        <SofaPic config={config} aspect={1.9} />
      </span>
    </span>
  )
}

export function WishButton({
  saved,
  onToggle,
  className = '',
}: {
  saved: boolean
  onToggle: () => void
  className?: string
}) {
  const { t } = useI18n()
  // only bump when u click it, not every saved heart on the list at once
  const [clicked, setClicked] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t('wishlist.save')}
      title={t(saved ? 'wishlist.saved' : 'wishlist.save')}
      onClick={() => {
        setClicked(true)
        onToggle()
      }}
      className={`grid size-11 shrink-0 place-items-center transition-colors hover:text-accent ${className}`}
    >
      <HeartIcon key={String(saved)} filled={saved} bump={clicked} />
    </button>
  )
}

type StepIndex = 0 | 1 | 2 | 3

export function StepBar({ at, onBack }: { at: StepIndex; onBack?: (step: StepIndex) => void }) {
  const { t } = useI18n()
  const steps = [t('cart.step.cart'), t('cart.step.details'), t('cart.step.payment'), t('cart.step.confirmation')]
  return (
    // no 2 by 2 grid on phones, it read like 4 buttons
    <ol
      aria-label={t('cart.steps')}
      className="flex flex-wrap gap-1 text-[12px] sm:grid sm:grid-cols-4 sm:gap-1.5 sm:text-[12.5px]"
    >
      {steps.map((step, i) => {
        const look = stepLook(i, at)
        return (
          <li key={step} aria-current={i === at ? 'step' : undefined} className={`grow leading-tight ${look}`}>
            {onBack && i < at ? (
              <button
                type="button"
                onClick={() => onBack(i as StepIndex)}
                className="block w-full px-2 py-2 text-left sm:px-2.5"
              >
                {step}
              </button>
            ) : (
              <span className="block px-2 py-2 sm:px-2.5">{step}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// not a view transition, it draws the lines outside the dialog when it scrolls
export function foldLine(line: HTMLElement, done: () => void) {
  if (prefersReducedMotion()) return done()
  line.style.overflow = 'hidden'
  line.style.pointerEvents = 'none'
  line.animate(
    [
      { opacity: 1, height: `${line.offsetHeight}px` },
      { opacity: 0, height: `${line.offsetHeight}px`, offset: 0.35 },
      { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '0px' },
    ],
    { duration: 480, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)', fill: 'forwards' },
  ).onfinish = done
}

export function EmptyBasket({ expired }: { expired: boolean }) {
  const { t } = useI18n()
  return (
    <main className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <div className="max-w-[40rem]">
        {expired && (
          <p role="status" className="mb-6 bg-chosen px-4 py-3">
            {t('cart.expired')}
          </p>
        )}
        <h1 className="heading text-[2.8rem] lg:text-[3.4rem]">{t('cart.empty')}</h1>
        <Link to="configurator" className="order mt-8 max-w-sm">
          <span>{t('hero.cta')}</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </main>
  )
}

function dialogTitle(items: BasketItem[]): Key {
  if (!items.length) return 'cart.empty'
  if (items.some((item) => isLoose(item.line))) return 'cart.title.parts'
  if (items.length > 1) return 'cart.title.plural'
  return 'cart.title'
}

export function CartDialog() {
  const { t, money, time } = useI18n()
  const page = usePage()
  const { items, expired, isDialogOpen, closeDialog, remove } = useBasket()
  const describe = useLineDescription()
  const ref = useRef<HTMLDialogElement>(null)
  const viewRef = useRef<HTMLAnchorElement>(null)
  const [folding, setFolding] = useState(false)
  const total = items.reduce((sum, item) => sum + linePrice(item.line), 0)
  const held = items.length ? Math.min(...items.map((item) => item.heldUntil)) : 0

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isDialogOpen && !dialog.open) {
      dialog.showModal()
      // react skips autofocus
      viewRef.current?.focus()
    }
    // opened again while it was folding shut
    // oxlint-disable-next-line react/set-state-in-effect -- the fold follows the dialog element, react cant see it open
    if (isDialogOpen) setFolding(false)
    if (!isDialogOpen && dialog.open) {
      if (prefersReducedMotion()) dialog.close()
      else setFolding(true)
    }
  }, [isDialogOpen])

  // layout effect, so its gone before the page transition takes its picture
  useLayoutEffect(() => {
    ref.current?.close()
  }, [page])

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={() => {
        setFolding(false)
        closeDialog()
      }}
      onCancel={(event) => {
        event.preventDefault()
        closeDialog()
      }}
      onClick={(event) => event.target === ref.current && closeDialog()}
      onAnimationEnd={(event) => event.target === ref.current && event.animationName === 'fold' && ref.current.close()}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-2rem))] bg-paper p-0 text-ink backdrop:bg-ink/55 ${folding ? 'fold' : 'unfold'}`}
    >
      <div className="p-6 sm:p-9">
        {expired && (
          <p role="status" className="mb-6 bg-chosen px-4 py-3 text-[15px]">
            {t('cart.expired')}
          </p>
        )}
        <h2 id="cart-title" className="heading text-[2.6rem]">
          {t(dialogTitle(items))}
        </h2>

        {items.length > 0 ? (
          <>
            {/* margins not gap, a folding line has to take its space with it */}
            <ul className="mt-6 grid">
              {basketLines(items).map(({ line, ids }) => {
                const description = describe(line)
                return (
                  <li key={ids[0]} className="mb-2 flex items-center gap-4 bg-surface p-4 sm:gap-5">
                    <span className="block aspect-[5/2] w-28 shrink-0 sm:w-36">
                      <LinePic line={line} />
                    </span>
                    <div className="min-w-0 flex-1 text-[14px] tabular-nums sm:text-[15px]">
                      <p className="font-bold">
                        {ids.length > 1 && `${ids.length} × `}
                        {description.line}
                      </p>
                      <p className="text-ink-soft">{description.size}</p>
                      <p className="mt-1">{money(linePrice(line) * ids.length)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => foldLine(event.currentTarget.closest('li')!, () => remove(ids))}
                      aria-label={`${t('cart.remove')}: ${description.line}`}
                      className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center self-start text-ink-soft transition-colors hover:bg-paper hover:text-ink"
                    >
                      <CrossIcon />
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="bg-surface px-4 py-3 text-[15px]">
              {t(items.length > 1 ? 'cart.held.plural' : 'cart.held', { time: time(held) })}
            </p>
            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-ink-soft">
                {t('price.total')} <span className="text-[13px]">{t('price.vat')}</span>
              </span>
              <span className="text-[1.6rem] font-extrabold tabular-nums">{money(total)}</span>
            </div>
            <Link ref={viewRef} to="cart" className="order mt-6">
              <span>{t('cart.view')}</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <button type="button" onClick={closeDialog} className="link mt-4 block text-[15px]">
              {t('cart.continue')}
            </button>
          </>
        ) : (
          <Link to="configurator" onClick={() => page === 'configurator' && closeDialog()} className="order mt-6">
            <span>{t('hero.cta')}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
        )}
      </div>
    </dialog>
  )
}
