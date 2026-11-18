import { useState } from 'react'
import { useParams } from 'react-router'
import { CATALOG, COLORS, ENDS, ITEMS, MATERIALS, SEATS, byId, type CatalogItem } from '../data/sofa'
import { useArrived } from '../hooks/useArrived'
import { useBasket } from '../hooks/useBasket'
import { measureSofa } from '../lib/geometry'
import { useI18n, type Key } from '../lib/i18n'
import { loosePrice, totalPrice } from '../lib/pricing'
import { useWishes } from '../lib/shop'
import type { Config, ItemId, SeatCount } from '../types'
import { SofaArch, SofaPic, WishButton } from './Basket'
import { ChevronIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { PageTitle } from './PageTitle'
import { LOOK, lineFor } from './Parts'
import { Rise } from './Rise'

type Sort = 'recommended' | 'price-asc' | 'price-desc' | 'name'
type Feature = 'head' | 'stool' | 'open'
type PriceBand = 'low' | 'mid' | 'high'

interface Filters {
  seats: SeatCount | null
  features: Feature[]
  price: PriceBand | null
}

const NO_FILTERS: Filters = { seats: null, features: [], price: null }

const FEATURES: [Feature, Key][] = [
  ['head', 'shop.filter.headrest'],
  ['stool', 'shop.filter.stool'],
  ['open', 'shop.filter.open'],
]

const BANDS: [PriceBand, Key][] = [
  ['low', 'shop.filter.upTo'],
  ['mid', 'shop.filter.middle'],
  ['high', 'shop.filter.from'],
]

// keep in step with the shop.filter texts in i18n.tsx
const PRICE_BANDS = { lowUnder: 2500, midUpTo: 3500 }

function band(price: number): PriceBand {
  if (price < PRICE_BANDS.lowUnder) return 'low'
  if (price <= PRICE_BANDS.midUpTo) return 'mid'
  return 'high'
}

export function ShopPage() {
  const { t, pick } = useI18n()
  const { add } = useBasket()
  const arrived = useArrived()
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState<Sort>('recommended')
  const active = (filters.seats ? 1 : 0) + filters.features.length + (filters.price ? 1 : 0)

  const list = CATALOG.filter((sofa) => {
    const config = sofa.config
    if (filters.seats && config.seats !== filters.seats) return false
    if (filters.price && band(totalPrice(config)) !== filters.price) return false
    if (filters.features.includes('head') && config.left !== 'head' && config.right !== 'head') return false
    if (filters.features.includes('stool') && !config.stool) return false
    if (filters.features.includes('open') && config.left !== 'open' && config.right !== 'open') return false
    return true
  })

  if (sort === 'price-asc') list.sort((first, second) => totalPrice(first.config) - totalPrice(second.config))
  if (sort === 'price-desc') list.sort((first, second) => totalPrice(second.config) - totalPrice(first.config))
  if (sort === 'name') {
    list.sort((first, second) =>
      pick(first.label).localeCompare(pick(second.label), undefined, { sensitivity: 'base' }),
    )
  }

  const reset = () => setFilters(NO_FILTERS)
  const count = list.length === 1 ? t('shop.count.one') : t('shop.count', { count: list.length })

  return (
    <main data-ready={arrived || undefined} className="pb-24">
      <PageTitle name={t('shop.title')} />
      <section className="px-6 pt-10 lg:px-10 lg:pt-14">
        <p className="text-[14px] text-ink-soft">{t('shop.eyebrow')}</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h1 className="heading text-[clamp(2.8rem,6vw,4.6rem)]">
            <Rise text={t('shop.title')} />
          </h1>
          <p className="max-w-[38ch] pb-1 text-[15px] leading-snug text-ink-soft">{t('shop.lead')}</p>
        </div>
      </section>

      <section aria-label={t('shop.filters')} className="mt-8 px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-4 border-y border-line py-4">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="shop-filters"
            onClick={() => setOpen((wasOpen) => !wasOpen)}
            className="flex items-center gap-2 border border-ink px-5 py-2.5 text-[14px] font-bold transition-colors hover:bg-surface aria-expanded:bg-chosen"
          >
            {t('shop.filters')}
            {active > 0 && (
              <span className="inline-grid size-5 place-items-center rounded-full bg-ink text-[11px] text-paper">
                {active}
              </span>
            )}
          </button>
          <p className="text-[14px] text-ink-soft" aria-live="polite">
            {count}
          </p>

          <label className="ml-auto flex items-center gap-3">
            <span className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-ink-soft">{t('shop.sort')}</span>
            <span className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="cursor-pointer appearance-none border border-line bg-paper py-2.5 pl-3 pr-9 text-[14px] outline-none transition-colors hover:border-ink focus-visible:border-ink"
              >
                <option value="recommended">{t('shop.sort.recommended')}</option>
                <option value="price-asc">{t('shop.sort.price.up')}</option>
                <option value="price-desc">{t('shop.sort.price.down')}</option>
                <option value="name">{t('shop.sort.name')}</option>
              </select>
              <ChevronIcon className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2" />
            </span>
          </label>
        </div>

        {open && (
          <div id="shop-filters" className="grid gap-6 border-b border-line py-6 md:grid-cols-3">
            <fieldset>
              <legend className="text-[13px] font-bold">{t('shop.filter.seats')}</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SEATS.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    aria-pressed={filters.seats === seat.id}
                    onClick={() =>
                      setFilters((current) => ({ ...current, seats: current.seats === seat.id ? null : seat.id }))
                    }
                    className="border border-line bg-paper px-3.5 py-2 text-[13px] leading-none transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-chosen aria-pressed:font-bold"
                  >
                    {pick(seat.label)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-[13px] font-bold">{t('shop.filter.features')}</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FEATURES.map(([feature, label]) => (
                  <button
                    key={feature}
                    type="button"
                    aria-pressed={filters.features.includes(feature)}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        features: current.features.includes(feature)
                          ? current.features.filter((item) => item !== feature)
                          : [...current.features, feature],
                      }))
                    }
                    className="border border-line bg-paper px-3.5 py-2 text-[13px] leading-none transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-chosen aria-pressed:font-bold"
                  >
                    {t(label)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-[13px] font-bold">{t('shop.filter.price')}</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BANDS.map(([priceBand, label]) => (
                  <button
                    key={priceBand}
                    type="button"
                    aria-pressed={filters.price === priceBand}
                    onClick={() =>
                      setFilters((current) => ({ ...current, price: current.price === priceBand ? null : priceBand }))
                    }
                    className="border border-line bg-paper px-3.5 py-2 text-[13px] leading-none transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-chosen aria-pressed:font-bold"
                  >
                    {t(label)}
                  </button>
                ))}
              </div>
            </fieldset>

            {active > 0 && (
              <div className="md:col-span-3">
                <button type="button" onClick={reset} className="link text-[14px] font-bold">
                  {t('shop.clear')}
                </button>
              </div>
            )}
          </div>
        )}

        {list.length > 0 ? (
          <ul className="mt-8 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((sofa) => (
              <SofaCard key={sofa.id} sofa={sofa} onAdd={add} />
            ))}
          </ul>
        ) : (
          <div className="mt-12 bg-surface px-6 py-12 text-center">
            <p>{t('shop.empty')}</p>
            <button type="button" onClick={reset} className="link mt-3 inline-block font-bold">
              {t('shop.clear')}
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

function SofaCard({ sofa, onAdd }: { sofa: CatalogItem; onAdd: (config: Config) => void }) {
  const { t, pick, money } = useI18n()
  const wishes = useWishes()
  const label = pick(sofa.label)
  const seats = pick(byId(SEATS, sofa.config.seats).label)

  return (
    <li>
      <div className="relative">
        <Link to="sofa" sofaId={sofa.id} className="group block" aria-label={`${t('shop.view')}: ${label}`}>
          <SofaArch config={sofa.config} wall={sofa.wall} className="arch-small" />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <span className="bg-paper/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur-sm">
            {seats}
          </span>
          <WishButton
            saved={wishes.has(sofa.config)}
            onToggle={() => wishes.toggle(sofa.config)}
            className="pointer-events-auto -my-1 -mr-1 rounded-full bg-paper/95 backdrop-blur-sm"
          />
        </div>

        <div className="absolute inset-x-3 bottom-3 z-10">
          <button
            type="button"
            onClick={() => onAdd(sofa.config)}
            className="w-full bg-paper px-4 py-3 text-[13px] font-bold transition-colors hover:bg-surface"
          >
            {t('price.addToCart')}
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="heading text-[1.9rem] leading-none">
          <Link to="sofa" sofaId={sofa.id} className="transition-colors hover:text-accent">
            {label}
          </Link>
        </h3>
        <span className="shrink-0 font-bold tabular-nums">{money(totalPrice(sofa.config))}</span>
      </div>
      <p className="mt-1.5 text-[14.5px] leading-snug text-ink-soft">{pick(sofa.detail)}</p>
    </li>
  )
}

export function SofaPage() {
  const { sofa: slug } = useParams()
  // remounts per sofa, so the colour picked on the last one doesnt carry over
  return <SofaDetails key={slug} slug={slug} />
}

function SofaDetails({ slug }: { slug?: string }) {
  const { t, pick, money } = useI18n()
  const { add } = useBasket()
  const wishes = useWishes()
  const requested = CATALOG.find((item) => item.slug === slug)
  // an unknown id still shows a sofa, only the title says it wasnt found
  const sofa = requested ?? CATALOG[0]
  const [color, setColor] = useState(sofa.config.color)
  const config: Config = { ...sofa.config, color }
  const size = measureSofa(config)
  const shade = byId(COLORS, color)
  const material = byId(MATERIALS, config.material)
  const ends = `${pick(byId(ENDS, config.left).label)} / ${pick(byId(ENDS, config.right).label)}`

  const specs: [Key, string][] = [
    ['shop.spec.seats', String(config.seats)],
    ['shop.spec.fabric', `${pick(material.label)} · ${pick(material.fabric)}`],
    ['shop.spec.color', pick(shade.label)],
    ['shop.spec.dimensions', `${size.width} × ${size.depth} × ${size.height} cm`],
    ['shop.spec.ends', ends],
    ['shop.spec.stool', t(config.stool ? 'shop.spec.included' : 'shop.spec.excluded')],
    ['shop.spec.code', sofa.code],
  ]

  return (
    <main className="px-6 pb-24 pt-6 lg:px-10 lg:pt-8">
      <PageTitle name={requested ? pick(requested.label) : t('shop.title')} />
      <Link to="shop" className="link inline-block text-[14px] font-bold">
        ← {t('shop.back')}
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,1fr)] lg:items-start lg:gap-16">
        <div className="mx-auto w-full max-w-[34rem] lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:mx-0">
          <SofaArch config={config} wall={sofa.wall} className="arch-small w-full" />
        </div>

        <div className="max-w-[34rem]">
          <p className="text-[14px] text-ink-soft">{t('shop.eyebrow')}</p>
          <h1 className="heading mt-1 text-[clamp(3.4rem,6vw,5rem)]">{pick(sofa.label)}</h1>
          <p className="mt-4 max-w-[40ch] text-[1.18rem] leading-snug">{pick(sofa.detail)}</p>
          <p className="mt-6 text-[1.2rem] font-bold tabular-nums">{money(totalPrice(config))}</p>

          <div className="mt-6">
            <p className="text-[13px] font-bold">
              {t('step.color')}
              <span className="ml-2 font-normal text-ink-soft">{pick(shade.label)}</span>
            </p>
            <div role="group" aria-label={t('step.color')} className="mt-2 flex flex-wrap gap-2.5">
              {COLORS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setColor(option.id)}
                  aria-pressed={color === option.id}
                  aria-label={pick(option.label)}
                  title={pick(option.label)}
                  className="grid size-10 place-items-center rounded-full border border-line p-1 transition-transform hover:scale-105 aria-pressed:ring-2 aria-pressed:ring-accent aria-pressed:ring-offset-2 aria-pressed:ring-offset-paper"
                >
                  <span className="size-full rounded-full" style={{ background: option.hex }} />
                </button>
              ))}
            </div>
          </div>

          <dl className="mt-8 border-t border-line text-[14px]">
            {specs.map(([key, value]) => (
              <div key={key} className="flex items-baseline justify-between gap-6 border-b border-line py-2.5">
                <dt className="text-ink-soft">{t(key)}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => add(config)} className="order">
              <span>{t('price.addToCart')}</span>
              <span aria-hidden="true" className="arrow">
                →
              </span>
            </button>
            <Link
              to="configurator"
              config={config}
              className="flex min-h-[3.75rem] items-center justify-between gap-4 border border-ink px-5 font-bold transition-colors hover:bg-surface"
            >
              <span>{t('shop.configure')}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-4 flex items-center gap-3 text-[13px] text-ink-soft">
            <WishButton saved={wishes.has(config)} onToggle={() => wishes.toggle(config)} className="-my-2 -ml-3" />
            <span>{t(wishes.has(config) ? 'wishlist.saved' : 'wishlist.save')}</span>
          </div>
        </div>
      </div>

      <Recommended current={sofa} />
    </main>
  )
}

function Recommended({ current }: { current: CatalogItem }) {
  const { t, pick, money } = useI18n()
  const sofas = CATALOG.filter((item) => item.id !== current.id).slice(0, 2)
  const parts: ItemId[] = ['footstool', 'cushion']

  return (
    <section aria-labelledby="recommended-title" className="mt-20 border-t border-line pt-8">
      <h2 id="recommended-title" className="heading text-[clamp(2rem,3vw,2.6rem)]">
        {t('shop.recommended')}
      </h2>
      <p className="mt-1 text-[14px] text-ink-soft">{t('shop.recommended.sub')}</p>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {sofas.map((sofa) => (
          <li key={sofa.id}>
            <Link to="sofa" sofaId={sofa.id} className="group block">
              <span
                className="arch-small relative block aspect-[4/3] overflow-hidden"
                style={{
                  background: `linear-gradient(${sofa.wall} 70%, color-mix(in srgb, var(--ink) 9%, ${sofa.wall}) 70%)`,
                }}
              >
                <span className="absolute inset-x-[9%] bottom-[12%] h-[42%] transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <SofaPic config={sofa.config} aspect={2.2} />
                </span>
              </span>
              <span className="mt-2.5 block text-[15px] font-bold">{pick(sofa.label)}</span>
              <span className="block text-[13px] tabular-nums text-ink-soft">{money(totalPrice(sofa.config))}</span>
            </Link>
          </li>
        ))}

        {parts.map((id) => {
          const item = byId(ITEMS, id)
          const line = lineFor(id, LOOK[id].material, LOOK[id].color, 2)
          return (
            <li key={id}>
              <Link to="part" line={{ item: id }} className="group block">
                <span className="arch-small relative block aspect-[4/3] overflow-hidden bg-surface">
                  <span className="absolute inset-x-[12%] bottom-[10%] top-[18%] transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <ItemPic line={line} className="h-full w-full" />
                  </span>
                </span>
                <span className="mt-2.5 block text-[15px] font-bold">{pick(item.label)}</span>
                <span className="block text-[13px] tabular-nums text-ink-soft">{money(loosePrice(line))}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
