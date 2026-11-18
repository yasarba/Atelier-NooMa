import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { COLORS, ITEMS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { useArrived } from '../hooks/useArrived'
import { useBasket } from '../hooks/useBasket'
import { SIZES, measureLoose } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/motion'
import { loosePrice } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import { readPartUrl, usePageState } from '../lib/route'
import { useWishes } from '../lib/shop'
import type { ColorId, Config, ItemId, Loose, MaterialId } from '../types'
import { WishButton, useLineDescription } from './Basket'
import { Caption, Choice, Step, Swatch } from './Configurator'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { PageTitle } from './PageTitle'
import { PriceChange, useTweened } from './Price'
import { Rise } from './Rise'

export const LOOK: Record<ItemId, { material: MaterialId; color: ColorId }> = {
  armrest: { material: 'basic', color: 'ink' },
  headrest: { material: 'comfort', color: 'copper' },
  seat: { material: 'luxury', color: 'old-rose' },
  footstool: { material: 'basic', color: 'moss-green' },
  cushion: { material: 'exclusive', color: 'wine-red' },
  swatches: { material: 'basic', color: 'ivory' },
}

export const lineFor = (id: ItemId, material: MaterialId, color: ColorId, seats: Config['seats']): Loose => {
  const item = byId(ITEMS, id)
  return { item: id, ...(item.fabric ? { material, color } : {}), ...(id === 'seat' ? { seats } : {}) }
}

type PartGroup = 'part' | 'extra'

interface PartFilters {
  group: PartGroup | null
  material: MaterialId | null
  color: ColorId | null
}

const NO_PART_FILTERS: PartFilters = { group: null, material: null, color: null }

export function PartsPage() {
  const { t, pick } = useI18n()
  const arrived = useArrived()
  const [filters, setFilters] = useState(NO_PART_FILTERS)
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const groups = [
    { id: 'part', title: t('parts.groupParts') },
    { id: 'extra', title: t('parts.groupExtras') },
  ] as const
  const change = (update: (current: PartFilters) => PartFilters) => {
    rearrange(() => setFilters(update))
    if (list.current && list.current.getBoundingClientRect().top < 0) {
      list.current.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
    }
  }
  const set = (patch: Partial<PartFilters>) => change((current) => ({ ...current, ...patch }))
  const { group, material, color } = filters
  const shown = ITEMS.filter(
    (item) =>
      (group === null || item.group === group) &&
      (material === null || (item.fabric && LOOK[item.id].material === material)) &&
      (color === null || (item.fabric && LOOK[item.id].color === color)),
  )
  const hasFilters = Object.values(filters).some((value) => value !== null)

  return (
    <main data-ready={arrived || undefined} className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <PageTitle name={t('parts.title')} />
      <h1 className="heading text-[2.8rem] lg:text-[4rem]">
        <Rise text={t('parts.title')} />
      </h1>
      <p className="rise-next mt-4 max-w-[40ch] text-[1.2rem] leading-snug" style={{ animationDelay: '150ms' }}>
        {t('parts.intro', { sofa: pick(PRODUCT_NAME) })}
      </p>

      <div className="lg:mt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-x-12">
        <div
          className="rise-next lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:-mx-4 lg:-my-2 lg:flex lg:max-h-[calc(100svh-var(--header-height)-2rem)] lg:flex-col lg:overflow-y-auto lg:px-4 lg:py-2"
          style={{ animationDelay: '150ms' }}
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls="part-filters"
            onClick={() => setOpen((value) => !value)}
            className="mt-6 bg-surface px-4 py-3 text-[15px] font-bold aria-expanded:bg-chosen lg:hidden"
          >
            {t('shop.filters')}
          </button>
          <div
            id="part-filters"
            className={`mt-6 flex-wrap gap-x-8 gap-y-5 lg:mt-5 lg:flex lg:flex-col lg:flex-nowrap lg:gap-y-6 ${open ? 'flex' : 'hidden'}`}
          >
            <PartFilter
              label={t('parts.filter.group')}
              value={group}
              onPick={(value) => set({ group: value })}
              options={groups.map((item) => [item.id, item.title])}
            />
            <PartFilter
              label={t('step.fabric')}
              value={material}
              onPick={(value) => set({ material: value })}
              options={MATERIALS.map((item) => [item.id, pick(item.label)])}
            />
            <PartFilter
              label={t('step.color')}
              value={color}
              onPick={(value) => set({ color: value })}
              options={COLORS.map((item) => [
                item.id,
                <span key={item.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="arch block h-3.5 w-2.5" style={{ background: item.hex }} />
                  {pick(item.label)}
                </span>,
              ])}
            />
          </div>
          <div className="mt-10 flex items-baseline justify-between gap-4 text-[15px] lg:order-first lg:mt-0">
            <p aria-live="polite" className="text-ink-soft">
              {shown.length === 1 ? t('parts.count.one') : t('parts.count', { count: shown.length })}
            </p>
            {hasFilters && (
              <button type="button" onClick={() => change(() => NO_PART_FILTERS)} className="link">
                {t('shop.clear')}
              </button>
            )}
          </div>
        </div>

        <div
          ref={list}
          data-list
          className="rise-next mt-4 scroll-mt-[calc(var(--header-height)+1rem)] lg:mt-0 lg:scroll-mt-[calc(var(--header-height)+1.5rem)]"
        >
          {shown.length ? (
            groups.map((itemGroup) => {
              const items = shown.filter((item) => item.group === itemGroup.id)
              if (!items.length) return null
              return (
                <section
                  key={itemGroup.id}
                  aria-labelledby={`parts-${itemGroup.id}`}
                  className="mt-14 first:mt-10 lg:mt-20 lg:first:mt-10"
                >
                  <h2 id={`parts-${itemGroup.id}`} className="heading text-[2.2rem]">
                    <Rise text={itemGroup.title} delay={650} />
                  </h2>
                  <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-14 lg:gap-x-8 lg:gap-y-16 xl:grid-cols-3 2xl:grid-cols-4 2xl:gap-x-10">
                    {items.map((item) => (
                      <ItemCard key={item.id} id={item.id} material={material} color={color} />
                    ))}
                  </ul>
                </section>
              )
            })
          ) : (
            <div className="mt-10 max-w-[40rem] bg-surface p-6">
              <p>{t('parts.empty')}</p>
              <button type="button" onClick={() => change(() => NO_PART_FILTERS)} className="link mt-3">
                {t('shop.clear')}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function PartFilter<T extends string>({
  label,
  value,
  options,
  onPick,
}: {
  label: string
  value: T | null
  options: [T, ReactNode][]
  onPick: (value: T | null) => void
}) {
  return (
    <fieldset>
      <legend className="text-[14px] font-bold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5 lg:-mx-2.5 lg:grid lg:grid-cols-2 lg:gap-0.5">
        {options.map(([option, text]) => (
          <button
            key={String(option)}
            type="button"
            aria-pressed={value === option}
            onClick={() => onPick(value === option ? null : option)}
            className="bg-surface px-4 py-3 text-left text-[15px] leading-snug aria-pressed:bg-chosen aria-pressed:font-bold lg:bg-transparent lg:px-2.5 lg:py-1.5 lg:not-aria-pressed:hover:bg-surface"
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function ItemCard({ id, material, color }: { id: ItemId; material: MaterialId | null; color: ColorId | null }) {
  const { t, pick, money } = useI18n()
  const wishes = useWishes()
  const item = byId(ITEMS, id)
  const from = loosePrice({ item: id, material: 'basic', seats: 2 })
  const look = lineFor(id, material ?? LOOK[id].material, color ?? LOOK[id].color, 2)
  // the heart saves what the card shows
  const shown = [
    ...(id === 'seat' ? [pick(byId(SEATS, 2).label)] : []),
    ...(item.fabric
      ? [pick(byId(MATERIALS, LOOK[id].material).label), pick(byId(COLORS, LOOK[id].color).label).toLowerCase()]
      : []),
  ].join(' · ')
  return (
    <li>
      <Link to="part" line={{ item: id }} className="group block">
        <span className="arch relative block aspect-[4/5] overflow-hidden bg-surface">
          <span className="absolute inset-x-[8%] bottom-[8%] top-[22%] transition-transform duration-700 ease-out group-hover:scale-[1.04]">
            <ItemPic line={look} className="h-full w-full" />
          </span>
        </span>
        <span className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="min-w-0 heading text-[1.9rem] lg:text-[2.3rem]">{pick(item.label)}</span>
          <span className="shrink-0 font-bold tabular-nums">
            {item.fabric ? t('parts.from', { price: money(from) }) : money(from)}
          </span>
        </span>
      </Link>
      <div className="mt-2 flex items-start justify-between gap-4 text-[15px]">
        <span className="min-w-0 text-ink-soft">{shown}</span>
        <WishButton saved={wishes.has(look)} onToggle={() => wishes.toggle(look)} className="-my-2.5 -mr-3 shrink-0" />
      </div>
    </li>
  )
}

export function PartPage() {
  const path = useParams()['*'] ?? ''
  // remounts per part, so the fabric picked on the last one doesnt carry over
  return <PartDetails key={path} path={path} />
}

// starts on the sofas fabric so a new arm matches
function PartDetails({ path }: { path: string }) {
  const { t, pick, signed } = useI18n()
  const { config } = usePageState()
  const { add } = useBasket()
  const describe = useLineDescription()
  const wishes = useWishes()
  const start = readPartUrl(path)
  const requested = start.item
  // an unknown part still shows a part, only the title says it wasnt found
  const item = requested ?? ITEMS[0]
  const [material, setMaterial] = useState(start.material ?? config.material)
  const [color, setColor] = useState(start.color ?? config.color)
  const [seats, setSeats] = useState(start.seats ?? config.seats)
  const line = lineFor(item.id, material, color, seats)
  const price = loosePrice(line)
  const description = describe(line)

  // preload so clicking through doesnt flash
  useEffect(() => {
    if (!item.fabric) return
    const folder = item.id === 'seat' ? `seat-${seats}` : item.id
    const srcs = [
      ...COLORS.map((colorOption) => `${material}/${colorOption.id}`),
      ...MATERIALS.map((materialOption) => `${materialOption.id}/${color}`),
    ]
    for (const src of srcs) new Image().src = `./renders/parts/${folder}/${src}.webp`
  }, [item, material, color, seats])

  const note = (checked: boolean, patch: Partial<Loose>) => {
    if (checked) return t('option.chosen')
    const diff = loosePrice({ ...line, ...patch }) - price
    return diff === 0 ? t('option.noSurcharge') : signed(diff)
  }

  const facts: [string, string][] = [
    [t(measureLoose(line) ? 'parts.size' : 'parts.contents'), description.size],
    ...(item.fabric ? [[t('parts.care'), pick(byId(MATERIALS, material).care)] as [string, string]] : []),
    [t('fact.delivery'), t('fact.delivery.text')],
  ]

  return (
    <>
      <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <PageTitle name={requested ? pick(requested.label) : t('parts.title')} />
        <div className="sticky top-(--header-height) z-20 h-[46svh] min-h-72 bg-surface transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--header-height))]">
          <div key={JSON.stringify(line)} className="view-in absolute inset-[8%] lg:inset-[12%]">
            <ItemPic line={line} className="h-full w-full" />
          </div>
        </div>

        <div className="lg:flex lg:flex-col">
          <section className="px-6 pb-4 pt-9 lg:px-10 lg:pt-12">
            <Link to="parts" className="link text-[15px]">
              {t('parts.title')}
            </Link>
            <h1 className="heading mt-6 text-[3.6rem] leading-none lg:text-[4.6rem]">{pick(item.label)}</h1>
            {item.group === 'part' && (
              <p className="mt-3 text-[15px] text-ink-soft">{t('parts.fits', { sofa: pick(PRODUCT_NAME) })}</p>
            )}
            <p className="mt-5 max-w-[44ch] text-[1.2rem] leading-snug">{pick(item.text)}</p>
            <dl className="mt-8 bg-surface px-4 py-2 text-[15px]">
              {facts.map(([term, text]) => (
                <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-2">
                  <dt className="font-bold">{term}</dt>
                  <dd className="tabular-nums text-ink-soft">{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          {item.id === 'seat' && (
            <Step
              name="size"
              title={t('parts.size')}
              question={t('step.seats.question')}
              value={pick(byId(SEATS, seats).label)}
            >
              <div className="grid grid-cols-2 gap-4 lg:gap-6">
                {SEATS.map((seat) => (
                  <Choice key={seat.id} name="size" checked={seats === seat.id} onSelect={() => setSeats(seat.id)}>
                    <span className="block aspect-[2/1]">
                      <ItemPic line={{ ...line, seats: seat.id }} className="h-full w-full" />
                    </span>
                    <Caption
                      selected={seats === seat.id}
                      title={pick(seat.label)}
                      meta={t('option.wide', { cm: seat.id * SIZES.seatWidth })}
                      note={note(seats === seat.id, { seats: seat.id })}
                    />
                  </Choice>
                ))}
              </div>
            </Step>
          )}

          {item.fabric && (
            <>
              <Step
                name="fabric"
                title={t('step.fabric')}
                question={t('step.fabric.question')}
                value={pick(byId(MATERIALS, material).label)}
              >
                <div className="grid grid-cols-4 gap-3 lg:gap-5">
                  {MATERIALS.map((materialOption) => (
                    <Choice
                      key={materialOption.id}
                      name="fabric"
                      checked={material === materialOption.id}
                      onSelect={() => setMaterial(materialOption.id)}
                    >
                      <Swatch material={materialOption.id} color={color} className="aspect-[3/4] w-full" />
                      <Caption
                        selected={material === materialOption.id}
                        title={pick(materialOption.label)}
                        meta={pick(materialOption.fabric)}
                        note={note(material === materialOption.id, { material: materialOption.id })}
                      />
                    </Choice>
                  ))}
                </div>
              </Step>

              <Step
                name="color"
                title={t('step.color')}
                question={t('step.color.question')}
                value={pick(byId(COLORS, color).label)}
              >
                <div className="grid grid-cols-3 gap-x-2.5 gap-y-6 sm:grid-cols-6 lg:gap-x-4">
                  {COLORS.map((colorOption) => (
                    <Choice
                      key={colorOption.id}
                      name="color"
                      checked={color === colorOption.id}
                      onSelect={() => setColor(colorOption.id)}
                    >
                      <Swatch material={material} color={colorOption.id} className="aspect-[3/4] w-full" />
                      <span
                        className={`mt-2.5 block text-[13px] leading-tight ${color === colorOption.id ? 'font-bold text-ink' : 'text-ink-soft'}`}
                      >
                        {pick(colorOption.label)}
                      </span>
                    </Choice>
                  ))}
                </div>
              </Step>
            </>
          )}

          {/* mt-auto keeps the buy block at the bottom when the text is short */}
          <section
            aria-label={pick(item.label)}
            className="mt-6 bg-surface px-6 pb-6 pt-4 lg:sticky lg:bottom-0 lg:z-10 lg:mt-auto lg:px-10"
          >
            <div className="mb-3 flex items-baseline justify-between gap-4 text-[14px]">
              <p className="min-w-0 tabular-nums">
                <span className="font-bold">{description.line}</span>
                <span className="block text-ink-soft">{description.size}</span>
              </p>
              <WishButton
                saved={wishes.has(line)}
                onToggle={() => wishes.toggle(line)}
                className="-my-2.5 -mr-3 self-center"
              />
            </div>
            <div className="max-lg:hidden">
              <AddButton price={price} onAdd={() => add(line)} />
            </div>
            <p className="mt-2.5 text-[13px] text-ink-soft">
              {t('price.vat')} · {t('fact.delivery.short')}
            </p>
          </section>
          <div className="sticky bottom-0 z-30 bg-surface p-3 lg:hidden">
            <AddButton price={price} onAdd={() => add(line)} />
          </div>
        </div>
      </main>
    </>
  )
}

function AddButton({ price, onAdd }: { price: number; onAdd: () => void }) {
  const { t, money } = useI18n()
  const shown = useTweened(price)
  return (
    <div className="relative">
      <PriceChange value={price} className="-top-6 right-1" />
      <button type="button" onClick={onAdd} className="order">
        <span className="flex items-center gap-3">
          {t('price.addToCart')}
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </span>
        <span className="order-price">{money(shown)}</span>
      </button>
    </div>
  )
}
