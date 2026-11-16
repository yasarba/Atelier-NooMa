import { useRef, type ComponentProps } from 'react'
import { useI18n } from '../lib/i18n'
import { isGift, isLoose, linePrice, vatOf } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import { basketLines, isSameLine, useWishes, type BasketItem, type BasketLine } from '../lib/shop'
import type { Config, ItemId, Line, Loose } from '../types'
import { EmptyBasket, LinePic, StepBar, WishButton, foldLine, useLineDescription } from './Basket'
import { CrossIcon, MinusIcon, PlusIcon } from './Icon'
import { Link } from './Link'
import { PartCard } from './OrderPages'
import { lineFor, partPath } from './Parts'
import { useTweened } from './Price'

const EXTRAS: ItemId[] = ['sierkussen', 'voetenbank', 'stalen']

// in the fabric of the sofa in the basket
function extrasFor(items: BasketItem[], config: Config) {
  const lines = items.map((item) => item.line)
  const sofa = lines.find((line): line is Config => !isLoose(line))
  const { material, color, seats } = sofa ?? config
  return EXTRAS
    .filter((id) => !(id === 'voetenbank' && sofa?.stool))
    .map((id) => lineFor(id, material, color, seats))
    .filter((extra) => !lines.some((line) => isSameLine(line, extra)))
}

export function CartPage({ items, expired, config, onAdd, onRemove }: {
  items: BasketItem[]
  expired: boolean
  config: Config
  onAdd: (line: Line) => void
  onRemove: (ids: string[]) => void
}) {
  const { t } = useI18n()
  const wishes = useWishes()
  const rows = useRef<HTMLUListElement>(null)
  const more = useRef<HTMLDivElement>(null)
  if (!items.length) return <EmptyBasket expired={expired} />

  const extras = extrasFor(items, config)
  // adding changes both lists, so both fade
  const addExtra = (line: Loose) => rearrange(() => rearrange(() => onAdd(line), more.current), rows.current)
  const drop = (row: HTMLElement, ids: string[]) => foldLine(row, () => rearrange(() => onRemove(ids), more.current))

  return (
    // same columns as afrekenen so nothing jumps
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--kop))] lg:grid-cols-[minmax(0,1fr)_30rem] lg:grid-rows-[auto_1fr] xl:grid-cols-2">
      <div className="px-6 pb-8 pt-8 lg:px-10 lg:pt-12">
        <div className="max-w-[40rem] lg:ml-auto">
          <StepBar at={0} />
          {expired && <p role="status" className="mt-6 bg-chosen px-4 py-3">{t('mand.verlopen')}</p>}
          <h1 className="heading mt-10 text-[2.8rem] lg:text-[3.4rem]">{t('mand.pagina')}</h1>
          {/* margins not gap, a folding line has to take its space with it */}
          <ul ref={rows} className="mt-6 grid">
            {basketLines(items).map((row) => (
              <CartRow key={row.ids[0]} row={row} onAdd={onAdd} onRemove={onRemove} onDrop={drop} />
            ))}
          </ul>
        </div>
      </div>

      <CartSummary items={items} />

      {/* stays when empty, so the last suggestion can still fade out */}
      <div ref={more}>
        {extras.length > 0 && (
          <section aria-labelledby="erbij-titel" className="px-6 pb-16 pt-10 lg:px-10 lg:pt-4">
            <div className="max-w-[40rem] lg:ml-auto">
              <h2 id="erbij-titel" className="heading text-[2.2rem]">{t('mand.erbij')}</h2>
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 max-sm:[&>li:nth-child(3)]:hidden sm:grid-cols-3">
                {extras.map((line) => (
                  <PartCard key={line.item} line={line}>
                    <div className="mt-auto flex items-center justify-between gap-4 pt-2 text-[14px]">
                      <button type="button" onClick={() => addExtra(line)} className="link font-bold">{t('prijs.mand')}</button>
                      <WishButton saved={wishes.has(line)} onToggle={() => wishes.toggle(line)} className="-my-2.5 -mr-3" />
                    </div>
                  </PartCard>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

function LineLink({ line, ...rest }: { line: Line } & Omit<ComponentProps<'a'>, 'href'>) {
  if (isGift(line)) return <Link to="cadeaubon" {...rest} />
  return isLoose(line)
    ? <Link to="onderdeel" item={partPath(line)} {...rest} />
    : <Link to="kiezen" config={line} {...rest} />
}

function CartRow({ row: { line, ids }, onAdd, onRemove, onDrop }: {
  row: BasketLine
  onAdd: (line: Line) => void
  onRemove: (ids: string[]) => void
  onDrop: (row: HTMLElement, ids: string[]) => void
}) {
  const { t, money } = useI18n()
  const describe = useLineDescription()
  const wishes = useWishes()
  const description = describe(line)
  const one = ids.length === 1
  const button = 'grid size-11 place-items-center transition-colors'

  return (
    <li className="mb-2 grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 bg-surface p-4 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-x-6 sm:p-5">
      <LineLink line={line} aria-hidden="true" tabIndex={-1} className="block aspect-[2/1] sm:row-span-2">
        <LinePic line={line} aspect={2} />
      </LineLink>
      <div className="min-w-0 text-[14px] tabular-nums sm:text-[15px]">
        <LineLink line={line} className="link font-bold">{description.line}</LineLink>
        <p className="text-ink-soft">{description.size}</p>
        <p className="mt-1">{money(linePrice(line) * ids.length)}</p>
      </div>
      <div className="col-span-2 flex items-center justify-between sm:col-span-1">
        <div role="group" aria-label={t('mand.aantal')} className="flex items-center bg-paper">
          {/* aria-disabled: disabled drops keyboard focus */}
          <button type="button" aria-disabled={one} aria-label={`${t('mand.minder')}: ${description.line}`}
            onClick={() => !one && onRemove(ids.slice(-1))}
            className={`${button} ${one ? 'cursor-default text-ink-soft/40' : 'hover:bg-chosen'}`}>
            <MinusIcon />
          </button>
          <output className="w-7 text-center font-bold tabular-nums">{ids.length}</output>
          <button type="button" aria-label={`${t('mand.meer')}: ${description.line}`} onClick={() => onAdd(line)} className={`${button} hover:bg-chosen`}>
            <PlusIcon />
          </button>
        </div>
        <span className="-mr-2 flex">
          {!isGift(line) && <WishButton saved={wishes.has(line)} onToggle={() => wishes.toggle(line)} />}
          <button type="button" aria-label={`${t('mand.weg')}: ${description.line}`} onClick={(event) => onDrop(event.currentTarget.closest('li')!, ids)}
            className={`${button} text-ink-soft hover:bg-paper hover:text-ink`}>
            <CrossIcon />
          </button>
        </span>
      </div>
    </li>
  )
}

function CartSummary({ items }: { items: BasketItem[] }) {
  const { t, money, cents, time } = useI18n()
  const total = items.reduce((sum, item) => sum + linePrice(item.line), 0)
  const shown = useTweened(total)
  const held = Math.min(...items.map((item) => item.heldUntil))

  return (
    <aside aria-labelledby="overzicht-titel" className="bg-surface px-6 py-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-10 lg:py-12">
      <div className="lg:sticky lg:top-28 lg:max-w-[28rem]">
        <h2 id="overzicht-titel" className="heading text-[2rem]">{t('kassa.overzicht')}</h2>
        <p className="mt-5 flex items-baseline justify-between text-[15px] tabular-nums text-ink-soft">
          <span>{t('fact.btw')}</span>
          <span>{cents(vatOf(items.map((item) => item.line)))}</span>
        </p>
        <p className="mt-1 flex items-baseline justify-between">
          <span className="text-ink-soft">
            {t('prijs.totaal')} <span className="text-[13px]">{t('prijs.btw')}</span>
          </span>
          <span className="text-[1.6rem] font-extrabold tabular-nums">{money(shown)}</span>
        </p>
        <p className="sr-only" aria-live="polite">{t('prijs.totaal')} {money(total)}</p>
        {!items.every((item) => isGift(item.line)) && <p className="mt-2 text-[14px] text-ink-soft">{t('feit.levering.tekst')}</p>}
        <Link to="afrekenen" className="order mt-6">
          <span>{t('mand.afrekenen')}</span>
          <span className="arrow" aria-hidden="true">→</span>
        </Link>
        <Link to="kopen" className="link mt-4 inline-block text-[15px]">{t('mand.verder')}</Link>
        <p className="mt-6 bg-paper px-4 py-3 text-[14px]">
          {t(items.length > 1 ? 'mand.vast.meer' : 'mand.vast', { tijd: time(held) })}
        </p>
        <p className="mt-3 text-[14px] text-ink-soft">{t('mand.betaalwijze')}</p>
      </div>
    </aside>
  )
}
