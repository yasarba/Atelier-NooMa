import { useState, type ReactNode } from 'react'
import { CATALOG, COLORS, MATERIALS, SEATS, byId } from '../data/sofa'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import { useWishlist } from '../lib/wishlist'
import { useArrived } from '../lib/useArrived'
import type { Config, MaterialId, SeatCount } from '../types'
import { SofaArch, WishButton } from './Basket'
import { Option } from './Fields'
import { Link } from './Link'
import { Rise } from './Rise'

interface Filters {
  seats: SeatCount | null
  material: MaterialId | null
  color: string | null
  stool: boolean | null
  max: number | null
}

const NONE: Filters = { seats: null, material: null, color: null, stool: null, max: null }
const PRICES = [2500, 3500]

export function CatalogPage({ onAdd }: { onAdd: (config: Config) => void }) {
  const { t, pick, money } = useI18n()
  const { ids, has, toggle } = useWishlist()
  const [filters, setFilters] = useState(NONE)
  const [open, setOpen] = useState(false)
  const arrived = useArrived()
  const withTitle = { animationDelay: '150ms' }
  const set = (patch: Partial<Filters>) => rearrange(() => setFilters((f) => ({ ...f, ...patch })))
  const { seats, material, color, stool, max } = filters
  const shown = CATALOG.filter(({ config: c }) =>
    (seats === null || c.seats === seats)
    && (material === null || c.material === material)
    && (color === null || c.color === color)
    && (stool === null || c.stool === stool)
    && (max === null || totalPrice(c) <= max))

  return (
    <main data-klaar={arrived || undefined} className="px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className="heading text-[2.8rem] lg:text-[4rem]"><Rise text={t('shop.titel')} /></h1>
        <div className="flex items-center gap-5 rise-next" style={withTitle}>
          <Link to="accessoires" className="link">{t('nav.accessoires')} →</Link>
          {ids.length > 0 && <Link to="verlanglijst" className="link">{t('wens.link', { n: ids.length })}</Link>}
        </div>
      </div>

      {/* here not on #filters */}
      <div className="rise-next" style={withTitle}>
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen((o) => !o)}
          className="mt-6 bg-surface px-4 py-3 text-[15px] font-bold aria-expanded:bg-chosen lg:hidden">
          {t('shop.filters')}
        </button>
        <div id="filters" className={`mt-6 flex-wrap gap-x-8 gap-y-5 lg:flex ${open ? 'flex' : 'hidden'}`}>
          <Filter name="zit" label={t('stap.zit')} value={seats} onPick={(v) => set({ seats: v })}
            options={SEATS.map((s) => [s.id, pick(s.label)])} />
          <Filter name="stof" label={t('stap.stof')} value={material} onPick={(v) => set({ material: v })}
            options={MATERIALS.map((m) => [m.id, pick(m.label)])} />
          <Filter name="kleur" label={t('stap.kleur')} value={color} onPick={(v) => set({ color: v })}
            options={COLORS.map((c) => [c.id, (
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="block h-3 w-3 rounded-full" style={{ background: c.hex }} />
                {pick(c.label)}
              </span>
            )])} />
          <Filter name="voetenbank" label={t('stap.voetenbank')} value={stool} onPick={(v) => set({ stool: v })}
            options={[[true, t('shop.met')], [false, t('optie.zonder')]]} />
          <Filter name="prijs" label={t('shop.prijs')} value={max} onPick={(v) => set({ max: v })}
            options={PRICES.map((p) => [p, t('shop.tot', { prijs: money(p) })])} />
        </div>
      </div>

      <p aria-live="polite" className="rise-next mt-10 text-[15px] text-ink-soft" style={withTitle}>
        {shown.length === 1 ? t('shop.aantal.een') : t('shop.aantal', { n: shown.length })}
      </p>
      {/* mt here for rearrange */}
      <div data-lijst className="rise-next mt-4">
        {shown.length ? (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {shown.map((item) => {
              const c = item.config
              return (
                <li key={item.id}>
                  <Link to="kiezen" config={c} className="group block">
                    <SofaArch config={c} wall={item.wall} />
                    <span className="mt-4 flex items-baseline justify-between gap-4">
                      <span className="heading text-[2.3rem]">{pick(item.label)}</span>
                      <span className="font-bold tabular-nums">{money(totalPrice(c))}</span>
                    </span>
                    <span className="mt-1 block text-[15px] text-ink-soft">
                      {pick(byId(MATERIALS, c.material).label)} · {pick(byId(COLORS, c.color).label).toLowerCase()} · {t('opst.breed', { cm: dimensions(c).width })}
                    </span>
                  </Link>
                  <div className="mt-3 flex items-center justify-between gap-6 text-[15px]">
                    <button type="button" onClick={() => onAdd(c)} className="link font-bold">{t('prijs.mand')}</button>
                    <WishButton saved={has(item.id)} onToggle={() => toggle(item.id)} className="-my-2.5 -mr-3" />
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="max-w-[40rem] bg-surface p-6">
            <p>{t('shop.leeg')}</p>
            <button type="button" onClick={() => rearrange(() => setFilters(NONE))} className="link mt-3">{t('shop.wis')}</button>
          </div>
        )}
      </div>
    </main>
  )
}

function Filter<T extends string | number | boolean>({ name, label, value, options, onPick }: {
  name: string
  label: string
  value: T | null
  options: [T, ReactNode][]
  onPick: (value: T | null) => void
}) {
  const { t } = useI18n()
  return (
    <fieldset>
      <legend className="text-[14px] font-bold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <Option name={name} checked={value === null} onSelect={() => onPick(null)}>{t('shop.alle')}</Option>
        {options.map(([v, text]) => (
          <Option key={String(v)} name={name} checked={value === v} onSelect={() => onPick(v)}>{text}</Option>
        ))}
      </div>
    </fieldset>
  )
}
