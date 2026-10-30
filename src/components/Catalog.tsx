import { useRef, useState, type ReactNode } from 'react'
import { CATALOG, COLORS, MATERIALS, SEATS, byId } from '../data/sofa'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { rearrange } from '../lib/rearrange'
import { useWishes } from '../lib/shop'
import { useArrived } from '../lib/useArrived'
import type { Config, MaterialId, SeatCount } from '../types'
import { SofaArch, WishButton } from './Basket'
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
  const { wishes, has, toggle } = useWishes()
  const [filters, setFilters] = useState(NONE)
  const [open, setOpen] = useState(false)
  const arrived = useArrived()
  const withTitle = { animationDelay: '150ms' }
  const list = useRef<HTMLDivElement>(null)
  const change = (update: (f: Filters) => Filters) => {
    rearrange(() => setFilters(update))
    // sticky filters, so you can be far down the list
    if (list.current && list.current.getBoundingClientRect().top < 0) {
      list.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }
  const set = (patch: Partial<Filters>) => change((f) => ({ ...f, ...patch }))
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
        {wishes.length > 0 && (
          <Link to="verlanglijst" className="link rise-next" style={withTitle}>{t('wens.link', { n: wishes.length })}</Link>
        )}
      </div>

      <div className="lg:mt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-x-12">
        {/* here not on #filters. scrolls on its own on low screens */}
        <div className="rise-next lg:sticky lg:top-[calc(var(--kop)+1rem)] lg:-mx-4 lg:-my-2 lg:flex lg:max-h-[calc(100svh-var(--kop)-2rem)] lg:flex-col lg:overflow-y-auto lg:px-4 lg:py-2" style={withTitle}>
          <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen((o) => !o)}
            className="mt-6 bg-surface px-4 py-3 text-[15px] font-bold aria-expanded:bg-chosen lg:hidden">
            {t('shop.filters')}
          </button>
          <div id="filters" className={`mt-6 flex-wrap gap-x-8 gap-y-5 lg:mt-5 lg:flex lg:flex-col lg:flex-nowrap lg:gap-y-6 ${open ? 'flex' : 'hidden'}`}>
            <Filter label={t('stap.zit')} value={seats} onPick={(v) => set({ seats: v })}
              options={SEATS.map((s) => [s.id, pick(s.label)])} />
            <Filter label={t('stap.stof')} value={material} onPick={(v) => set({ material: v })}
              options={MATERIALS.map((m) => [m.id, pick(m.label)])} />
            <Filter label={t('stap.kleur')} value={color} onPick={(v) => set({ color: v })}
              options={COLORS.map((c) => [c.id, (
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="arch block h-3.5 w-2.5" style={{ background: c.hex }} />
                  {pick(c.label)}
                </span>
              )])} />
            <Filter label={t('stap.voetenbank')} value={stool} onPick={(v) => set({ stool: v })}
              options={[[true, t('shop.met')], [false, t('optie.zonder')]]} />
            <Filter label={t('shop.prijs')} value={max} onPick={(v) => set({ max: v })}
              options={PRICES.map((p) => [p, t('shop.tot', { prijs: money(p) })])} />
          </div>
          <div className="mt-10 flex items-baseline justify-between gap-4 text-[15px] lg:order-first lg:mt-0">
            <p aria-live="polite" className="text-ink-soft">
              {shown.length === 1 ? t('shop.aantal.een') : t('shop.aantal', { n: shown.length })}
            </p>
            {shown.length > 0 && Object.values(filters).some((v) => v !== null) && (
              <button type="button" onClick={() => change(() => NONE)} className="link">{t('shop.wis')}</button>
            )}
          </div>
        </div>

        {/* mt here for rearrange */}
        <div ref={list} data-lijst className="rise-next mt-4 scroll-mt-[calc(var(--kop)+1rem)] lg:mt-0 lg:scroll-mt-[calc(var(--kop)+1.5rem)]">
          {shown.length ? (
            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:gap-x-8 xl:grid-cols-3 min-[112.5rem]:grid-cols-4">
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
                      <WishButton saved={has(c)} onToggle={() => toggle(c)} className="-my-2.5 -mr-3" />
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="max-w-[40rem] bg-surface p-6">
              <p>{t('shop.leeg')}</p>
              <button type="button" onClick={() => change(() => NONE)} className="link mt-3">{t('shop.wis')}</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function Filter<T extends string | number | boolean>({ label, value, options, onPick }: {
  label: string
  value: T | null
  options: [T, ReactNode][]
  onPick: (value: T | null) => void
}) {
  return (
    <fieldset>
      <legend className="text-[14px] font-bold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5 lg:-mx-2.5 lg:grid lg:grid-cols-2 lg:gap-0.5">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onPick(value === v ? null : v)}
            className="bg-surface px-4 py-3 text-left text-[15px] leading-snug aria-pressed:bg-chosen aria-pressed:font-bold lg:bg-transparent lg:px-2.5 lg:py-1.5 lg:not-aria-pressed:hover:bg-surface">
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
