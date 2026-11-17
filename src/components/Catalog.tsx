import { useState, type ReactNode } from 'react'
import { CATALOG, COLORS, ENDS, ITEMS, MATERIALS, SEATS, byId, type CatalogItem } from '../data/sofa'
import { dimensions } from '../lib/geometry'
import { useI18n, type Key } from '../lib/i18n'
import { loosePrice, totalPrice } from '../lib/pricing'
import { useWishes } from '../lib/shop'
import { useArrived } from '../lib/useArrived'
import type { Config, ItemId } from '../types'
import { SofaArch, SofaPic, WishButton } from './Basket'
import { ChevronIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { LOOK, lineFor } from './Parts'
import { Rise } from './Rise'

type CatalogSort = 'recommended' | 'price-asc' | 'price-desc' | 'name'
type CatalogFeature = 'head' | 'stool' | 'open'
type CatalogPriceBand = 'low' | 'mid' | 'high'

interface CatalogFilters {
  seats: 2 | 3 | null
  features: CatalogFeature[]
  price: CatalogPriceBand | null
}

const NO_CATALOG_FILTERS: CatalogFilters = { seats: null, features: [], price: null }

const FEATURE_FILTERS: [CatalogFeature, Key][] = [
  ['head', 'shop.filter.hoofdsteun'],
  ['stool', 'shop.filter.voetenbank'],
  ['open', 'shop.filter.open'],
]

const PRICE_BANDS: [CatalogPriceBand, Key][] = [
  ['low', 'shop.filter.tot'],
  ['mid', 'shop.filter.midden'],
  ['high', 'shop.filter.vanaf'],
]

// Keep these limits in sync with the labels in PRICE_BANDS.
const LOW_PRICE_LIMIT = 2500
const MID_PRICE_LIMIT = 3500

const RECOMMENDED_SOFA_COUNT = 2
const RECOMMENDED_PART_IDS: ItemId[] = ['voetenbank', 'sierkussen']
const SOFA_PREVIEW_ASPECT = 2.2
const PART_PREVIEW_SEATS = 2

const priceBandFor = (price: number): CatalogPriceBand =>
  price < LOW_PRICE_LIMIT ? 'low' : price <= MID_PRICE_LIMIT ? 'mid' : 'high'

function matchesFilters(config: Config, filters: CatalogFilters) {
  if (filters.seats && config.seats !== filters.seats) return false
  if (filters.price && priceBandFor(totalPrice(config)) !== filters.price) return false
  if (filters.features.includes('head') && config.left !== 'head' && config.right !== 'head') return false
  if (filters.features.includes('stool') && !config.stool) return false
  if (filters.features.includes('open') && config.left !== 'open' && config.right !== 'open') return false
  return true
}

function sortSofas(items: CatalogItem[], sortOrder: CatalogSort, labelOf: (item: CatalogItem) => string) {
  switch (sortOrder) {
    case 'price-asc':
      return [...items].sort((a, b) => totalPrice(a.config) - totalPrice(b.config))
    case 'price-desc':
      return [...items].sort((a, b) => totalPrice(b.config) - totalPrice(a.config))
    case 'name':
      return [...items].sort((a, b) => labelOf(a).localeCompare(labelOf(b), undefined, { sensitivity: 'base' }))
    default:
      return items
  }
}

function FilterChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className="border border-line bg-paper px-3.5 py-2 text-[13px] leading-none transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-chosen aria-pressed:font-bold">
      {children}
    </button>
  )
}

function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-[13px] font-bold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  )
}

export function CatalogPage({ onAdd }: { onAdd: (config: Config) => void }) {
  const { t, pick } = useI18n()
  const arrived = useArrived()
  const [filters, setFilters] = useState<CatalogFilters>(NO_CATALOG_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortOrder, setSortOrder] = useState<CatalogSort>('recommended')

  const activeFilterCount = (filters.seats ? 1 : 0) + filters.features.length + (filters.price ? 1 : 0)
  const results = sortSofas(
    CATALOG.filter((sofa) => matchesFilters(sofa.config, filters)),
    sortOrder,
    (sofa) => pick(sofa.label),
  )
  const resultLabel = results.length === 1 ? t('shop.aantal.een') : t('shop.aantal', { n: results.length })

  const clearFilters = () => setFilters(NO_CATALOG_FILTERS)
  const toggleSeats = (seats: 2 | 3) => setFilters((current) => ({ ...current, seats: current.seats === seats ? null : seats }))
  const toggleFeature = (feature: CatalogFeature) => setFilters((current) => ({
    ...current,
    features: current.features.includes(feature)
      ? current.features.filter((item) => item !== feature)
      : [...current.features, feature],
  }))
  const togglePrice = (price: CatalogPriceBand) => setFilters((current) => ({
    ...current,
    price: current.price === price ? null : price,
  }))

  return (
    <main data-klaar={arrived || undefined} className="pb-24">
      <section className="px-6 pt-10 lg:px-10 lg:pt-14">
        <p className="text-[14px] text-ink-soft">{t('shop.eyebrow')}</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h1 className="heading text-[clamp(2.8rem,6vw,4.6rem)]">
            <Rise text={t('shop.titel')} />
          </h1>
          <p className="max-w-[38ch] pb-1 text-[15px] leading-snug text-ink-soft">{t('shop.lead')}</p>
        </div>
      </section>

      <section aria-label={t('shop.filters')} className="mt-8 px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-4 border-y border-line py-4">
          <button type="button" aria-expanded={filtersOpen} aria-controls="shop-filters"
            onClick={() => setFiltersOpen((open) => !open)}
            className="flex items-center gap-2 border border-ink px-5 py-2.5 text-[14px] font-bold transition-colors hover:bg-surface aria-expanded:bg-chosen">
            {t('shop.filters')}
            {activeFilterCount > 0 && (
              <span className="inline-grid size-5 place-items-center rounded-full bg-ink text-[11px] text-paper">{activeFilterCount}</span>
            )}
          </button>
          <p className="text-[14px] text-ink-soft" aria-live="polite">{resultLabel}</p>

          <label className="ml-auto flex items-center gap-3">
            <span className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-ink-soft">{t('shop.sorteer')}</span>
            <span className="relative">
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as CatalogSort)}
                className="cursor-pointer appearance-none border border-line bg-paper py-2.5 pl-3 pr-9 text-[14px] outline-none transition-colors hover:border-ink focus-visible:border-ink">
                <option value="recommended">{t('shop.sorteer.aanbevolen')}</option>
                <option value="price-asc">{t('shop.sorteer.prijs.op')}</option>
                <option value="price-desc">{t('shop.sorteer.prijs.af')}</option>
                <option value="name">{t('shop.sorteer.naam')}</option>
              </select>
              <ChevronIcon className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2" />
            </span>
          </label>
        </div>

        {filtersOpen && (
          <div id="shop-filters" className="grid gap-6 border-b border-line py-6 md:grid-cols-3">
            <FilterGroup legend={t('shop.filter.zit')}>
              {SEATS.map((seat) => (
                <FilterChip key={seat.id} pressed={filters.seats === seat.id} onClick={() => toggleSeats(seat.id)}>
                  {pick(seat.label)}
                </FilterChip>
              ))}
            </FilterGroup>

            <FilterGroup legend={t('shop.filter.uitvoering')}>
              {FEATURE_FILTERS.map(([feature, label]) => (
                <FilterChip key={feature} pressed={filters.features.includes(feature)} onClick={() => toggleFeature(feature)}>
                  {t(label)}
                </FilterChip>
              ))}
            </FilterGroup>

            <FilterGroup legend={t('shop.filter.prijs')}>
              {PRICE_BANDS.map(([priceBand, label]) => (
                <FilterChip key={priceBand} pressed={filters.price === priceBand} onClick={() => togglePrice(priceBand)}>
                  {t(label)}
                </FilterChip>
              ))}
            </FilterGroup>

            {activeFilterCount > 0 && (
              <div className="md:col-span-3">
                <button type="button" onClick={clearFilters} className="link text-[14px] font-bold">{t('shop.wis')}</button>
              </div>
            )}
          </div>
        )}

        {results.length > 0 ? (
          <ul className="mt-8 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {results.map((sofa) => (
              <SofaCard key={sofa.id} sofa={sofa} onAdd={onAdd} />
            ))}
          </ul>
        ) : (
          <div className="mt-12 bg-surface px-6 py-12 text-center">
            <p>{t('shop.leeg')}</p>
            <button type="button" onClick={clearFilters} className="link mt-3 inline-block font-bold">{t('shop.wis')}</button>
          </div>
        )}
      </section>
    </main>
  )
}

function SofaCard({ sofa, onAdd }: { sofa: CatalogItem; onAdd: (config: Config) => void }) {
  const { t, pick, money } = useI18n()
  const wishes = useWishes()
  const name = pick(sofa.label)
  const seatLabel = pick(byId(SEATS, sofa.config.seats).label)
  const price = totalPrice(sofa.config)

  return (
    <li>
      <div className="relative">
        <Link to="bank" item={sofa.id} className="group block" aria-label={`${t('shop.bekijk')}: ${name}`}>
          <SofaArch config={sofa.config} wall={sofa.wall} className="arch-klein" />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <span className="bg-paper/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur-sm">{seatLabel}</span>
          <WishButton saved={wishes.has(sofa.config)} onToggle={() => wishes.toggle(sofa.config)}
            className="pointer-events-auto -my-1 -mr-1 rounded-full bg-paper/95 backdrop-blur-sm" />
        </div>

        <div className="absolute inset-x-3 bottom-3 z-10">
          <button type="button" onClick={() => onAdd(sofa.config)}
            className="w-full bg-paper px-4 py-3 text-[13px] font-bold transition-colors hover:bg-surface">
            {t('prijs.mand')}
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="heading text-[1.9rem] leading-none">
          <Link to="bank" item={sofa.id} className="transition-colors hover:text-accent">{name}</Link>
        </h3>
        <span className="shrink-0 font-bold tabular-nums">{money(price)}</span>
      </div>
      <p className="mt-1.5 text-[14.5px] leading-snug text-ink-soft">{pick(sofa.detail)}</p>
    </li>
  )
}

export function SofaPage({ id, onAdd }: { id: string | null; onAdd: (config: Config) => void }) {
  const { t, pick, money } = useI18n()
  const wishes = useWishes()
  const selectedSofa = CATALOG.find((item) => item.id === id) ?? CATALOG[0]
  const [selectedColorId, setSelectedColorId] = useState(selectedSofa.config.color)
  const config: Config = { ...selectedSofa.config, color: selectedColorId }
  const size = dimensions(config)
  const selectedColor = byId(COLORS, selectedColorId)
  const material = byId(MATERIALS, config.material)
  const endLabels = `${pick(byId(ENDS, config.left).label)} / ${pick(byId(ENDS, config.right).label)}`

  const specifications: [Key, string][] = [
    ['shop.spec.zit', String(config.seats)],
    ['shop.spec.stof', `${pick(material.label)} · ${pick(material.fabric)}`],
    ['shop.spec.kleur', pick(selectedColor.label)],
    ['shop.spec.afmetingen', `${size.width} × ${size.depth} × ${size.height} cm`],
    ['shop.spec.uiteinden', endLabels],
    ['shop.spec.voetenbank', t(config.stool ? 'shop.spec.in' : 'shop.spec.niet')],
    ['shop.spec.code', selectedSofa.code],
  ]

  return (
    <main className="px-6 pb-24 pt-6 lg:px-10 lg:pt-8">
      <Link to="kopen" className="link inline-block text-[14px] font-bold">← {t('shop.terug')}</Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,1fr)] lg:items-start lg:gap-16">
        <div className="mx-auto w-full max-w-[34rem] lg:sticky lg:top-[calc(var(--kop)+1.5rem)] lg:mx-0">
          <SofaArch config={config} wall={selectedSofa.wall} className="arch-klein w-full" />
        </div>

        <div className="max-w-[34rem]">
          <p className="text-[14px] text-ink-soft">{t('shop.eyebrow')}</p>
          <h1 className="heading mt-1 text-[clamp(3.4rem,6vw,5rem)]">{pick(selectedSofa.label)}</h1>
          <p className="mt-4 max-w-[40ch] text-[1.18rem] leading-snug">{pick(selectedSofa.detail)}</p>
          <p className="mt-6 text-[1.2rem] font-bold tabular-nums">{money(totalPrice(config))}</p>

          <div className="mt-6">
            <p className="text-[13px] font-bold">
              {t('stap.kleur')}
              <span className="ml-2 font-normal text-ink-soft">{pick(selectedColor.label)}</span>
            </p>
            <div role="group" aria-label={t('stap.kleur')} className="mt-2 flex flex-wrap gap-2.5">
              {COLORS.map((option) => (
                <button key={option.id} type="button" onClick={() => setSelectedColorId(option.id)}
                  aria-pressed={selectedColorId === option.id}
                  aria-label={pick(option.label)} title={pick(option.label)}
                  className="grid size-10 place-items-center rounded-full border border-line p-1 transition-transform hover:scale-105 aria-pressed:ring-2 aria-pressed:ring-accent aria-pressed:ring-offset-2 aria-pressed:ring-offset-paper">
                  <span className="size-full rounded-full" style={{ background: option.hex }} />
                </button>
              ))}
            </div>
          </div>

          <dl className="mt-8 border-t border-line text-[14px]">
            {specifications.map(([key, value]) => (
              <div key={key} className="flex items-baseline justify-between gap-6 border-b border-line py-2.5">
                <dt className="text-ink-soft">{t(key)}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => onAdd(config)} className="order">
              <span>{t('prijs.mand')}</span>
              <span aria-hidden="true" className="arrow">→</span>
            </button>
            <Link to="kiezen" config={config}
              className="flex min-h-[3.75rem] items-center justify-between gap-4 border border-ink px-5 font-bold transition-colors hover:bg-surface">
              <span>{t('shop.samen')}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-4 flex items-center gap-3 text-[13px] text-ink-soft">
            <WishButton saved={wishes.has(config)} onToggle={() => wishes.toggle(config)} className="-my-2 -ml-3" />
            <span>{t(wishes.has(config) ? 'wens.bewaard' : 'wens.bewaar')}</span>
          </div>
        </div>
      </div>

      <RecommendedItems currentSofa={selectedSofa} />
    </main>
  )
}

function RecommendedItems({ currentSofa }: { currentSofa: CatalogItem }) {
  const { t, pick, money } = useI18n()
  const otherSofas = CATALOG.filter((item) => item.id !== currentSofa.id).slice(0, RECOMMENDED_SOFA_COUNT)

  return (
    <section aria-labelledby="aanbevolen-titel" className="mt-20 border-t border-line pt-8">
      <h2 id="aanbevolen-titel" className="heading text-[clamp(2rem,3vw,2.6rem)]">{t('shop.aanbevolen')}</h2>
      <p className="mt-1 text-[14px] text-ink-soft">{t('shop.aanbevolen.sub')}</p>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {otherSofas.map((sofa) => (
          <li key={sofa.id}>
            <Link to="bank" item={sofa.id} className="group block">
              <span className="arch-klein relative block aspect-[4/3] overflow-hidden"
                style={{ background: `linear-gradient(${sofa.wall} 70%, color-mix(in srgb, var(--ink) 9%, ${sofa.wall}) 70%)` }}>
                <span className="absolute inset-x-[9%] bottom-[12%] h-[42%] transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                  <SofaPic config={sofa.config} aspect={SOFA_PREVIEW_ASPECT} />
                </span>
              </span>
              <span className="mt-2.5 block text-[15px] font-bold">{pick(sofa.label)}</span>
              <span className="block text-[13px] tabular-nums text-ink-soft">{money(totalPrice(sofa.config))}</span>
            </Link>
          </li>
        ))}

        {RECOMMENDED_PART_IDS.map((id) => {
          const part = byId(ITEMS, id)
          const partLine = lineFor(id, LOOK[id].material, LOOK[id].color, PART_PREVIEW_SEATS)
          return (
            <li key={id}>
              <Link to="onderdeel" item={id} className="group block">
                <span className="arch-klein relative block aspect-[4/3] overflow-hidden bg-surface">
                  <span className="absolute inset-x-[12%] bottom-[10%] top-[18%] transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <ItemPic line={partLine} className="h-full w-full" />
                  </span>
                </span>
                <span className="mt-2.5 block text-[15px] font-bold">{pick(part.label)}</span>
                <span className="block text-[13px] tabular-nums text-ink-soft">{money(loosePrice(partLine))}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
