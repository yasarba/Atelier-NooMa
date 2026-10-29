import { useState } from 'react'
import { ACCESSORY_CATEGORIES, accessories } from '../../data/products'
import { useI18n, type Key } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import { HeartIcon } from '../Heart'
import { Link } from '../Link'
import { ProductCard } from './ProductCard'

const SORTS: { id: string; label: Key }[] = [
  { id: 'aanbevolen', label: 'accessoires.sort.aanbevolen' },
  { id: 'prijs-laag', label: 'accessoires.sort.prijsLaag' },
  { id: 'prijs-hoog', label: 'accessoires.sort.prijsHoog' },
  { id: 'naam', label: 'accessoires.sort.naam' },
]

export function Accessories() {
  const { t, pick } = useI18n()
  const { ids } = useWishlist()
  const [categories, setCategories] = useState<string[]>(['alle'])
  const [sort, setSort] = useState('aanbevolen')
  const [query, setQuery] = useState('')
  const head = useReveal<HTMLDivElement>()

  const q = query.trim().toLowerCase()
  const hits = (text: { nl: string; en: string }) =>
    text.nl.toLowerCase().includes(q) || text.en.toLowerCase().includes(q)

  const toggleCategory = (id: string) => {
    setCategories((cur) => {
      if (id === 'alle') return ['alle']
      const rest = cur.filter((x) => x !== 'alle')
      const next = rest.includes(id) ? rest.filter((x) => x !== id) : [...rest, id]
      return next.length ? next : ['alle']
    })
  }

  const visible = accessories
    .filter((p) => categories.includes('alle') || categories.includes(p.category))
    .filter((p) => !q || hits(p.name) || hits(p.description))
    .sort((a, b) => {
      switch (sort) {
        case 'prijs-laag':
          return a.price - b.price
        case 'prijs-hoog':
          return b.price - a.price
        case 'naam':
          return pick(a.name).localeCompare(pick(b.name))
        default:
          return 0
      }
    })

  return (
    <main>
      <section className="border-t border-line px-6 py-16 lg:px-10 lg:py-24">
        <div ref={head} className="reveal flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[15px] text-ink-soft">{t('accessoires.soort')}</p>
            <h1 className="heading mt-3 text-[clamp(3rem,5vw,5.6rem)]">{t('accessoires.titel')}</h1>
            <p className="mt-5 max-w-[42ch] text-[1.15rem] leading-snug text-ink-soft">{t('accessoires.intro')}</p>
          </div>
          <Link to="verlanglijst" className="link inline-flex shrink-0 items-center gap-2 self-start text-[15px] font-bold lg:self-auto">
            <HeartIcon className="h-4 w-4" />
            {t('nav.verlanglijst')} <span className="tabular-nums">({ids.length})</span>
          </Link>
        </div>

        <label className="mt-8 flex max-w-md items-center gap-3 border-b border-line transition-colors focus-within:border-ink">
          <span className="sr-only">{t('accessoires.zoek')}</span>
          <svg className="h-5 w-5 shrink-0 text-ink-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('accessoires.zoekPlaceholder')}
            className="w-full bg-transparent py-3 text-[1.05rem] outline-none placeholder:text-ink-soft"
          />
        </label>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <div role="group" aria-label={t('accessoires.filter')} className="flex flex-wrap gap-2">
            {ACCESSORY_CATEGORIES.map((c) => {
              const active = categories.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCategory(c.id)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-1.5 text-[14px] transition ${
                    active ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  {pick(c.label)}
                </button>
              )
            })}
          </div>
          <label className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-ink-soft">
            {t('accessoires.sorteer')}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none rounded-md border border-line bg-surface px-3 py-1.5 text-[14px] normal-case tracking-normal text-ink outline-none focus:border-accent"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.label)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="py-16 text-ink-soft">{t('accessoires.leeg')}</p>
        ) : (
          <ul className="mt-10 grid grid-cols-3 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-8">
            {visible.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} delay={(i % 4) * 60} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
