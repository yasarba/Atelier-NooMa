import { useMemo, useState } from 'react'
import { CATALOG, type CatalogSofa } from '../data/catalogus'
import { COLORS, MATERIALS } from '../data/sofa'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { useWishlist } from '../lib/wishlist'
import { totalPrice } from '../lib/pricing'
import { configCode } from '../lib/config'
import { deleteSavedDesign, readSavedDesigns, type SavedDesign } from '../lib/savedDesigns'
import type { Config, EndId, MaterialId } from '../types'
import { Link } from './Link'
import { SofaCutout } from './Render'
import { Thumb } from './SofaFront'
import { Footer } from './home/Footer'

type SeatFilter = 'all' | '2' | '3'
type MaterialFilter = 'all' | MaterialId
type ColorFilter = 'all' | string
type EndFilter = 'all' | EndId

const NO_PRICE_LIMIT = Number.MAX_SAFE_INTEGER

// Kopenpagina
// Gemaakt door: DigiMinds (Thierry C)
export function KopenPage({ onAdd }: { onAdd: (config: Config) => void }) {
  const { t, lang, pick, money } = useI18n()
  const { ids: favorites, toggle: toggleWishlist } = useWishlist()

  // Zoek- en filterkeuzes
  const [query, setQuery] = useState('')
  const [seats, setSeats] = useState<SeatFilter>('all')
  const [material, setMaterial] = useState<MaterialFilter>('all')
  const [color, setColor] = useState<ColorFilter>('all')
  const [maxPrice, setMaxPrice] = useState(NO_PRICE_LIMIT)
  const [maxWidth, setMaxWidth] = useState(350)
  const [endType, setEndType] = useState<EndFilter>('all')
  const [withStool, setWithStool] = useState(false)
  const [sort, setSort] = useState<'recommended' | 'low' | 'high'>('recommended')

  // Opgeslagen ontwerpen en open panelen
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(readSavedDesigns)
  const [savedDesignsOpen, setSavedDesignsOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [detailsId, setDetailsId] = useState<string | null>(null)

  // Pas zoeken, filters en sorteren toe op de catalogus
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const filtered = CATALOG.filter((item) => {
      const price = totalPrice(item.config)
      const size = dimensions(item.config)
      const fabric = MATERIALS.find((entry) => entry.id === item.config.material)!
      const shade = COLORS.find((entry) => entry.id === item.config.color)!
      const searchableText = [
        item.name.nl, item.name.en,
        item.description.nl, item.description.en,
        fabric.label.nl, fabric.label.en,
        fabric.fabric.nl, fabric.fabric.en,
        shade.label.nl, shade.label.en,
      ]
      const matchesSearch = !q || searchableText.some((text) => text.toLocaleLowerCase().includes(q))
      return (seats === 'all' || item.config.seats === Number(seats))
        && (material === 'all' || item.config.material === material)
        && (color === 'all' || item.config.color === color)
        && price <= maxPrice
        && size.width <= maxWidth
        && (endType === 'all' || item.config.left === endType || item.config.right === endType)
        && (!withStool || item.config.stool)
        && matchesSearch
    })
    if (sort === 'low') return filtered.sort((a, b) => totalPrice(a.config) - totalPrice(b.config))
    if (sort === 'high') return filtered.sort((a, b) => totalPrice(b.config) - totalPrice(a.config))
    return filtered
  }, [seats, material, color, maxPrice, maxWidth, endType, withStool, sort, query])

  // Houd banken in de gekozen vergelijkvolgorde
  const compared = compareIds
    .map((id) => CATALOG.find((item) => item.id === id))
    .filter((item): item is CatalogSofa => Boolean(item))

  const resetFilters = () => {
    setSeats('all')
    setMaterial('all')
    setColor('all')
    setMaxPrice(NO_PRICE_LIMIT)
    setMaxWidth(350)
    setEndType('all')
    setWithStool(false)
    setSort('recommended')
  }

  const toggleCompare = (id: string) => {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((itemId) => itemId !== id)
      return current.length < 3 ? [...current, id] : current
    })
  }

  return (
    <>
      <main>
        <section className="px-6 pb-14 pt-5 lg:px-8 lg:pb-20 lg:pt-10" aria-label={lang === 'en' ? 'Sofa collection' : 'Bankencollectie'}>
          <div className="relative mb-9 min-h-48 overflow-hidden border-b border-line pb-8 sm:min-h-56 lg:mb-12 lg:min-h-64">
            <svg className="pointer-events-none absolute right-2 top-[-2rem] h-52 w-52 opacity-30 sm:right-[8%] sm:h-64 sm:w-64 lg:right-[12%] lg:top-[-3.5rem] lg:h-80 lg:w-80" viewBox="0 0 280 280" fill="none" aria-hidden="true">
              <path d="M242 18C213 42 161 25 168 58c5 22 61 13 54 39-8 31-100 3-112 33-11 28 77 31 86 54 11 27-67 34-56 63 9 22 70 13 84-8 12-19-20-37-41-28-18 8-15 31 1 38" stroke="var(--wijnrood)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="relative z-10 max-w-2xl pt-4 sm:pt-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">Atelier NooMaa · {lang === 'en' ? 'The collection' : 'De collectie'}</p>
              <h1 className="heading mt-3 text-[clamp(3.4rem,7vw,6rem)]">{lang === 'en' ? 'Find your sofa' : 'Vind uw bank'}</h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">{lang === 'en' ? 'Explore the collection and find the design that feels right for your home.' : 'Ontdek de collectie en vind het ontwerp dat bij uw huis past.'}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="mr-1 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">{lang === 'en' ? 'Colours' : 'Kleuren'}</span>
                {COLORS.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setColor((current) => current === swatch.id ? 'all' : swatch.id)}
                    aria-label={lang === 'en' ? 'Filter by ' + pick(swatch.label) : 'Filter op ' + pick(swatch.label)}
                    aria-pressed={color === swatch.id}
                    title={pick(swatch.label)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-line transition hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-accent aria-pressed:ring-offset-2"
                  >
                    <span className="h-5 w-5 rounded-full" style={{ backgroundColor: swatch.hex }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <p className="text-sm text-ink-soft" aria-live="polite">{visible.length} {lang === 'en' ? (visible.length === 1 ? 'design' : 'designs') : (visible.length === 1 ? 'ontwerp' : 'ontwerpen')}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="shop-filters" className="border border-line px-3.5 py-2 text-sm font-bold transition-colors hover:bg-surface">
                {lang === 'en' ? 'Filters' : 'Filters'} <span aria-hidden="true" className="ml-1">{filtersOpen ? '−' : '+'}</span>
              </button>
              <button type="button" onClick={() => setSavedDesignsOpen((open) => !open)} aria-expanded={savedDesignsOpen} aria-controls="saved-designs" className="border border-line px-3.5 py-2 text-sm font-bold transition-colors hover:bg-surface">
                {lang === 'en' ? 'My designs' : 'Mijn ontwerpen'} ({savedDesigns.length})
              </button>
              <button type="button" onClick={() => setCompareOpen((open) => !open)} aria-expanded={compareOpen} aria-controls="sofa-comparison" disabled={!compared.length} className="border border-line px-3.5 py-2 text-sm font-bold transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-45">
                {lang === 'en' ? 'Compare' : 'Vergelijken'} ({compared.length})
              </button>
            </div>
          </div>
          <label className="mb-5 flex max-w-md items-center gap-3 border-b border-line transition-colors focus-within:border-ink">
            <span className="sr-only">{t('accessoires.zoek')}</span>
            <svg className="h-5 w-5 shrink-0 text-ink-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('accessoires.zoekPlaceholder')} className="w-full bg-transparent py-3 text-[1.05rem] outline-none placeholder:text-ink-soft" />
          </label>
          {compareOpen && <ComparePanel items={compared} onClose={() => setCompareOpen(false)} onRemove={toggleCompare} />}
          {savedDesignsOpen && <section id="saved-designs" className="mb-8 border-b border-line pb-7" aria-labelledby="saved-designs-title">
            <h2 id="saved-designs-title" className="heading mb-5 text-3xl">{lang === 'en' ? 'Saved designs' : 'Bewaarde ontwerpen'}</h2>
            {savedDesigns.length ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {savedDesigns.map((design) => <SavedDesignCard key={design.id} design={design} lang={lang} money={money}
                onDelete={() => { deleteSavedDesign(design.id); setSavedDesigns(readSavedDesigns()) }} />)}
            </ul> : <p className="text-sm text-ink-soft">{lang === 'en' ? 'Save a design in the configurator and it will appear here.' : 'Bewaar een ontwerp in de configurator; u vindt het hier terug.'}</p>}
          </section>}
          <div className="block">
            <aside id="shop-filters" aria-label={lang === 'en' ? 'Filters' : 'Filters'} className={`${filtersOpen ? 'mb-8 grid gap-x-5 gap-y-5 border-b border-line bg-surface/60 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4' : 'hidden'}`}>
              <div className="flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
                <h2 className="heading text-3xl">{lang === 'en' ? 'Refine' : 'Verfijn'}</h2>
                <button type="button" onClick={resetFilters} className="link text-sm">{lang === 'en' ? 'Reset' : 'Wis filters'}</button>
              </div>
              <label className="block text-sm font-bold" htmlFor="filter-seats">{lang === 'en' ? 'Seats' : 'Zitplaatsen'}
                <select id="filter-seats" value={seats} onChange={(e) => setSeats(e.target.value as SeatFilter)} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value="all">{lang === 'en' ? 'All sizes' : 'Alle formaten'}</option><option value="2">{lang === 'en' ? '2 seats' : '2 zitplaatsen'}</option><option value="3">{lang === 'en' ? '3 seats' : '3 zitplaatsen'}</option>
                </select>
              </label>
              <label className="block text-sm font-bold" htmlFor="filter-fabric">{lang === 'en' ? 'Fabric' : 'Stof'}
                <select id="filter-fabric" value={material} onChange={(e) => setMaterial(e.target.value as MaterialFilter)} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value="all">{lang === 'en' ? 'All fabrics' : 'Alle stoffen'}</option>{MATERIALS.map((item) => <option key={item.id} value={item.id}>{pick(item.label)}</option>)}
                </select>
              </label>
              <label className="block text-sm font-bold" htmlFor="filter-color">{lang === 'en' ? 'Colour' : 'Kleur'}
                <select id="filter-color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value="all">{lang === 'en' ? 'All colours' : 'Alle kleuren'}</option>{COLORS.map((item) => <option key={item.id} value={item.id}>{pick(item.label)}</option>)}
                </select>
              </label>
              <label className="block text-sm font-bold" htmlFor="filter-price">{lang === 'en' ? 'Maximum price' : 'Maximale prijs'}
                <select id="filter-price" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value={NO_PRICE_LIMIT}>{lang === 'en' ? 'No maximum' : 'Geen maximum'}</option><option value={2000}>{lang === 'en' ? 'Up to €2,000' : 'Tot € 2.000'}</option><option value={2750}>{lang === 'en' ? 'Up to €2,750' : 'Tot € 2.750'}</option><option value={3500}>{lang === 'en' ? 'Up to €3,500' : 'Tot € 3.500'}</option>
                </select>
              </label>
              <label className="block text-sm font-bold" htmlFor="filter-width">{lang === 'en' ? 'Maximum width' : 'Maximale breedte'}
                <select id="filter-width" value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value={350}>{lang === 'en' ? 'Any width' : 'Alle breedtes'}</option><option value={300}>{lang === 'en' ? 'Up to 300 cm' : 'Tot 300 cm'}</option><option value={250}>{lang === 'en' ? 'Up to 250 cm' : 'Tot 250 cm'}</option><option value={220}>{lang === 'en' ? 'Up to 220 cm' : 'Tot 220 cm'}</option>
                </select>
              </label>
              <label className="block text-sm font-bold" htmlFor="filter-ends">{lang === 'en' ? 'End style' : 'Uiteinden'}
                <select id="filter-ends" value={endType} onChange={(e) => setEndType(e.target.value as EndFilter)} className="mt-2 w-full border border-line bg-paper px-3 py-2.5 font-normal">
                  <option value="all">{lang === 'en' ? 'Any style' : 'Alle uitvoeringen'}</option><option value="open">{lang === 'en' ? 'Open end' : 'Open uiteinde'}</option><option value="arm">{lang === 'en' ? 'Armrest' : 'Armleuning'}</option><option value="head">{lang === 'en' ? 'Headrest' : 'Hoofdsteun'}</option>
                </select>
              </label>
              <label className="mt-2 flex items-center gap-3 text-sm"><input type="checkbox" checked={withStool} onChange={(e) => setWithStool(e.target.checked)} className="accent-[var(--accent)]" />{lang === 'en' ? 'With footstool' : 'Met voetenbank'}</label>
            </aside>

            <div>
              <div className="mb-5 flex justify-end">
                <label className="flex items-center gap-2 text-sm" htmlFor="sort-sofas">{lang === 'en' ? 'Sort' : 'Sorteren'}
                  <select id="sort-sofas" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="border border-line bg-paper px-2.5 py-2">
                    <option value="recommended">{lang === 'en' ? 'Recommended' : 'Aanbevolen'}</option><option value="low">{lang === 'en' ? 'Price: low to high' : 'Prijs: laag naar hoog'}</option><option value="high">{lang === 'en' ? 'Price: high to low' : 'Prijs: hoog naar laag'}</option>
                  </select>
                </label>
              </div>
              {visible.length ? (
                <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-7 xl:gap-y-14">
                  {visible.map((sofa) => (
                    <li key={sofa.id}>
                      <ProductCard
                        item={sofa}
                        favorite={favorites.includes(sofa.id)}
                        comparing={compareIds.includes(sofa.id)}
                        compareDisabled={compareIds.length >= 3 && !compareIds.includes(sofa.id)}
                        detailsOpen={detailsId === sofa.id}
                        onToggleDetails={() => setDetailsId((id) => id === sofa.id ? null : sofa.id)}
                        onCompare={() => toggleCompare(sofa.id)}
                        onFavorite={() => toggleWishlist(sofa.id)}
                        onAdd={onAdd}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="border border-line px-6 py-12 text-center">
                  <p className="heading text-3xl">{lang === 'en' ? 'No sofas found' : 'Geen banken gevonden'}</p>
                  <p className="mt-3 text-ink-soft">{lang === 'en' ? 'Try changing a filter or save a design for later.' : 'Pas een filter aan of bewaar een ontwerp voor later.'}</p>
                  <button type="button" onClick={resetFilters} className="link mt-5">{lang === 'en' ? 'Clear filters' : 'Wis filters'}</button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

// Een eerder opgeslagen bankontwerp
function SavedDesignCard({ design, lang, money, onDelete }: {
  design: SavedDesign
  lang: 'nl' | 'en'
  money: (amount: number) => string
  onDelete: () => void
}) {
  const date = new Date(design.createdAt).toLocaleDateString(lang === 'en' ? 'en-GB' : 'nl-NL')
  return (
    <li className="grid grid-cols-[7rem_1fr] gap-4 border border-line p-3">
      <div className="flex aspect-[4/3] items-center bg-surface p-2"><SofaCutout interior="jaren2020" config={design.config} aspect={4 / 3} fallback={<Thumb config={design.config} />} /></div>
      <div className="min-w-0 py-1">
        <h3 className="font-bold">{lang === 'en' ? 'Sofa no. 1' : 'Bank nr. 1'} · {configCode(design.config)}</h3>
        <p className="mt-1 text-sm text-ink-soft">{date} · {money(totalPrice(design.config))}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link to="kiezen" config={design.config} className="link font-bold">{lang === 'en' ? 'Continue designing' : 'Verder ontwerpen'} →</Link>
          <button type="button" onClick={onDelete} className="link text-ink-soft">{lang === 'en' ? 'Remove' : 'Verwijderen'}</button>
        </div>
      </div>
    </li>
  )
}

// Bankkaart met verlanglijst, details en vergelijken
function ProductCard({ item, favorite, comparing, compareDisabled, detailsOpen, onToggleDetails, onCompare, onFavorite, onAdd }: {
  item: CatalogSofa
  favorite: boolean
  comparing: boolean
  compareDisabled: boolean
  detailsOpen: boolean
  onToggleDetails: () => void
  onCompare: () => void
  onFavorite: () => void
  onAdd: (config: Config) => void
}) {
  const { lang, pick, money } = useI18n()
  const dimensionsText = dimensions(item.config)
  const label = pick(item.name)
  return (
    <article className="group">
      <div className="relative">
        <Link to="kiezen" config={item.config} aria-label={`${lang === 'en' ? 'Customize' : 'Pas aan'} ${label}`} className="arch block aspect-[4/5] overflow-hidden px-5 pb-8 pt-12 sm:px-7 sm:pt-16" style={{ backgroundColor: item.wall }}>
          <SofaCutout interior="jaren2020" config={item.config} aspect={4 / 5} fallback={<Thumb config={item.config} />} />
        </Link>
        <button type="button" onClick={onFavorite} aria-pressed={favorite}
          aria-label={favorite ? (lang === 'en' ? `Remove ${label} from wishlist` : `${label} van verlanglijst halen`) : (lang === 'en' ? `Save ${label} to wishlist` : `${label} op verlanglijst zetten`)}
          className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper/90 text-2xl leading-none transition-transform hover:scale-105 aria-pressed:text-accent sm:right-5 sm:top-5">
          <span aria-hidden="true">{favorite ? '♥' : '♡'}</span>
        </button>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="heading text-[2rem] sm:text-[2.25rem]">{label}</h3>
        <p className="shrink-0 text-right text-[15px] font-extrabold tabular-nums">{money(totalPrice(item.config))}</p>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{pick(item.description)}</p>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-ink-soft">
        <span>{dimensionsText.width} × {dimensionsText.depth} cm · {pick(MATERIALS.find((material) => material.id === item.config.material)!.label)}</span>
        <span>{lang === 'en' ? 'indicative price' : 'richtprijs'}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <button type="button" onClick={onToggleDetails} aria-expanded={detailsOpen} aria-controls={`product-details-${item.id}`} className="link text-sm font-bold">{detailsOpen ? (lang === 'en' ? 'Hide details' : 'Details sluiten') : (lang === 'en' ? 'View details' : 'Bekijk details')}</button>
        <button type="button" onClick={onCompare} disabled={compareDisabled} aria-pressed={comparing} className="text-sm font-bold text-ink-soft transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40">{comparing ? (lang === 'en' ? 'Remove compare' : 'Uit vergelijking') : (lang === 'en' ? 'Compare' : 'Vergelijk')}</button>
      </div>
      {detailsOpen && <div id={`product-details-${item.id}`} className="mt-3 border-t border-line pt-3">
        <h4 className="text-sm font-bold">{lang === 'en' ? 'Design details' : 'Details van dit ontwerp'}</h4>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs leading-relaxed">
          <dt className="text-ink-soft">{lang === 'en' ? 'Configuration' : 'Opstelling'}</dt><dd>{configCode(item.config)}</dd>
          <dt className="text-ink-soft">{lang === 'en' ? 'Dimensions (w × d × h)' : 'Afmetingen (b × d × h)'}</dt><dd>{dimensionsText.width} × {dimensionsText.depth} × {dimensionsText.height} cm</dd>
          <dt className="text-ink-soft">{lang === 'en' ? 'Fabric' : 'Stof'}</dt><dd>{pick(MATERIALS.find((material) => material.id === item.config.material)!.label)} · {pick(MATERIALS.find((material) => material.id === item.config.material)!.fabric)}</dd>
          <dt className="text-ink-soft">{lang === 'en' ? 'Colour' : 'Kleur'}</dt><dd>{pick(COLORS.find((entry) => entry.id === item.config.color)!.label)}</dd>
          <dt className="text-ink-soft">{lang === 'en' ? 'Footstool' : 'Voetenbank'}</dt><dd>{item.config.stool ? (lang === 'en' ? 'Included' : 'Inbegrepen') : (lang === 'en' ? 'Not included' : 'Niet inbegrepen')}</dd>
        </dl>
      </div>}
      <div className="mt-3 flex items-center justify-between gap-4">
        <Link to="kiezen" config={item.config} className="link text-sm font-bold">{lang === 'en' ? 'Customize' : 'Aanpassen'} →</Link>
        <button type="button" onClick={() => onAdd(item.config)} className="text-sm font-bold">{lang === 'en' ? 'Choose sofa' : 'Kies deze bank'} <span aria-hidden="true">→</span></button>
      </div>
    </article>
  )
}

// Vergelijk maximaal drie banken naast elkaar
function ComparePanel({ items, onClose, onRemove }: {
  items: CatalogSofa[]
  onClose: () => void
  onRemove: (id: string) => void
}) {
  const { lang, pick, money } = useI18n()
  const rows: { label: string; value: (item: CatalogSofa) => string }[] = [
    { label: lang === 'en' ? 'Indicative price' : 'Richtprijs', value: (item) => money(totalPrice(item.config)) },
    { label: lang === 'en' ? 'Seats' : 'Zitplaatsen', value: (item) => String(item.config.seats) },
    { label: lang === 'en' ? 'Dimensions (w × d × h)' : 'Afmetingen (b × d × h)', value: (item) => { const d = dimensions(item.config); return `${d.width} × ${d.depth} × ${d.height} cm` } },
    { label: lang === 'en' ? 'Fabric' : 'Stof', value: (item) => pick(MATERIALS.find((entry) => entry.id === item.config.material)!.label) },
    { label: lang === 'en' ? 'Colour' : 'Kleur', value: (item) => pick(COLORS.find((entry) => entry.id === item.config.color)!.label) },
    { label: lang === 'en' ? 'Ends' : 'Uiteinden', value: (item) => `${endName(item.config.left, lang)} / ${endName(item.config.right, lang)}` },
    { label: lang === 'en' ? 'Footstool' : 'Voetenbank', value: (item) => item.config.stool ? (lang === 'en' ? 'Yes' : 'Ja') : (lang === 'en' ? 'No' : 'Nee') },
  ]
  return (
    <section id="sofa-comparison" className="mb-8 border border-line bg-surface/60 p-4 sm:p-5" aria-labelledby="sofa-comparison-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div><h2 id="sofa-comparison-title" className="heading text-3xl">{lang === 'en' ? 'Compare designs' : 'Vergelijk ontwerpen'}</h2><p className="mt-1 text-sm text-ink-soft">{lang === 'en' ? 'Compare up to three sofas side by side.' : 'Vergelijk maximaal drie banken naast elkaar.'}</p></div>
        <button type="button" onClick={onClose} className="link text-sm">{lang === 'en' ? 'Close' : 'Sluiten'} ×</button>
      </div>
      {items.length ? <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead><tr className="border-b border-line"><th scope="col" className="min-w-36 px-3 py-3 font-bold">{lang === 'en' ? 'Feature' : 'Eigenschap'}</th>{items.map((item) => <th scope="col" key={item.id} className="min-w-44 px-3 py-3 align-top"><div className="flex items-start justify-between gap-3"><span className="heading text-2xl">{pick(item.name)}</span><button type="button" onClick={() => onRemove(item.id)} aria-label={`${lang === 'en' ? 'Remove' : 'Verwijder'} ${pick(item.name)}`} className="text-ink-soft hover:text-ink">×</button></div><Link to="kiezen" config={item.config} className="link mt-2 inline-block text-xs font-bold">{lang === 'en' ? 'Customize' : 'Aanpassen'} →</Link></th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.label} className="border-b border-line last:border-0"><th scope="row" className="px-3 py-3 font-medium text-ink-soft">{row.label}</th>{items.map((item) => <td key={item.id} className="px-3 py-3">{row.value(item)}</td>)}</tr>)}</tbody>
        </table>
      </div> : <p className="text-sm text-ink-soft">{lang === 'en' ? 'Choose designs with the Compare button on a product card.' : 'Kies banken met de knop Vergelijk op een productkaart.'}</p>}
    </section>
  )
}

function endName(end: EndId, lang: 'nl' | 'en') {
  if (end === 'arm') return lang === 'en' ? 'Armrest' : 'Armleuning'
  if (end === 'head') return lang === 'en' ? 'Headrest' : 'Hoofdsteun'
  return lang === 'en' ? 'Open' : 'Open'
}

// Voorbeelden waarbij een bank huren handig kan zijn
const rentalMoments = [
  { nl: ['Tijdelijk thuis', 'Een comfortabele plek tijdens een verbouwing, verhuizing of tussen twee woonplekken in.'], en: ['A temporary home', 'A comfortable place during a renovation, move or transition between homes.'] },
  { nl: ['Werk en ontvangst', 'Een warme zithoek voor een kantoor, studio, beurs of ontvangstruimte.'], en: ['Work and welcome', 'A welcoming seating area for an office, studio, event or reception.'] },
  { nl: ['Projectinrichting', 'Een modulaire bank die past bij de ruimte en de looptijd van uw project.'], en: ['Project interiors', 'A modular sofa that fits your space and the duration of your project.'] },
]

// Verhuurpagina
// Gemaakt door: DigiMinds (Thierry C)
export function HurenPage() {
  const { lang, pick } = useI18n()
  const featured = CATALOG.slice(2, 5)
  return (
    <>
    <main>
      <section className="relative overflow-hidden bg-ink px-6 py-16 text-paper lg:px-10 lg:py-28" aria-labelledby="rental-title">
        <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-paper/15 lg:right-[8%] lg:top-8 lg:h-[34rem] lg:w-[34rem]" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-paper/70">{lang === 'en' ? 'Flexible use' : 'Flexibel gebruik'}</p>
          <h1 id="rental-title" className="heading mt-5 max-w-[11ch] text-[clamp(3.6rem,8vw,7.5rem)] text-paper">{lang === 'en' ? 'A sofa for as long as you need it.' : 'Een bank zolang u hem nodig heeft.'}</h1>
          <p className="mt-7 max-w-[43ch] text-lg leading-relaxed text-paper/80">{lang === 'en' ? 'Rent a modular NooMaa sofa for a home, workplace or project. Choose a design and tell us what you need; rental period, delivery and price are agreed in a personal quote.' : 'Huur een modulaire NooMaa bank voor thuis, op het werk of voor een project. Kies een ontwerp en vertel ons wat u nodig heeft; huurperiode, bezorging en prijs stemmen we af in een persoonlijk voorstel.'}</p>
          <Link to="kopen" className="mt-8 inline-flex min-h-12 items-center gap-4 bg-paper px-5 font-bold text-ink transition-colors hover:bg-surface">{lang === 'en' ? 'Explore the sofas' : 'Bekijk de banken'} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="px-6 py-16 lg:px-10 lg:py-24" aria-labelledby="rental-why">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Made to adapt' : 'Gemaakt om aan te passen'}</p>
            <h2 id="rental-why" className="heading mt-4 max-w-[11ch] text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'Good design, with room to move.' : 'Goed ontwerp, met ruimte om mee te bewegen.'}</h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-3">
            {rentalMoments.map((moment, index) => {
              const [title, copy] = lang === 'en' ? moment.en : moment.nl
              return <article key={title} className="border-t border-line pt-5"><span className="heading text-3xl text-copper">0{index + 1}</span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{copy}</p></article>
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface px-6 py-16 lg:px-10 lg:py-24" aria-labelledby="rental-designs">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'Start with a design' : 'Begin met een ontwerp'}</p><h2 id="rental-designs" className="heading mt-4 text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'A good place to start.' : 'Een goed begin.'}</h2></div>
          <Link to="kopen" className="link font-bold">{lang === 'en' ? 'See all designs' : 'Bekijk alle ontwerpen'} →</Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {featured.map((sofa) => <li key={sofa.id} className="bg-paper">
            <div className="p-5" style={{ backgroundColor: sofa.wall }}><div className="aspect-[4/3]"><SofaCutout interior="jaren2020" config={sofa.config} aspect={4 / 3} fallback={<Thumb config={sofa.config} />} /></div></div>
            <div className="p-5"><h3 className="heading text-3xl">{pick(sofa.name)}</h3><p className="mt-2 text-sm text-ink-soft">{pick(sofa.description)}</p><Link to="kiezen" config={sofa.config} className="link mt-4 inline-block text-sm font-bold">{lang === 'en' ? 'View this design' : 'Bekijk dit ontwerp'} →</Link></div>
          </li>)}
        </ul>
      </section>

      <section className="px-6 py-16 lg:px-10 lg:py-24" aria-labelledby="rental-steps">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-copper">{lang === 'en' ? 'How it works' : 'Zo werkt het'}</p><h2 id="rental-steps" className="heading mt-4 max-w-[10ch] text-[clamp(2.8rem,5vw,5rem)]">{lang === 'en' ? 'A clear plan, together.' : 'Samen een helder plan.'}</h2><p className="mt-5 max-w-[40ch] leading-relaxed text-ink-soft">{lang === 'en' ? 'Rental is arranged personally, so the right sofa, timing and practical details fit your situation.' : 'Verhuur regelen we persoonlijk, zodat de bank, looptijd en praktische afspraken bij uw situatie passen.'}</p></div>
          <ol className="grid gap-0 sm:grid-cols-3">
            {(lang === 'en' ? [['01', 'Choose', 'Pick a design and adapt it in the configurator.'], ['02', 'Discuss', 'Share your location, timing and expected rental period with our team.'], ['03', 'Plan', 'We confirm availability, delivery, collection and the rental quote together.']] : [['01', 'Kies', 'Kies een ontwerp en pas het aan in de configurator.'], ['02', 'Bespreek', 'Deel uw locatie, planning en gewenste huurperiode met ons team.'], ['03', 'Plan', 'We stemmen beschikbaarheid, bezorging, ophalen en het voorstel samen af.']]).map(([number, title, text]) => <li key={number} className="border-t border-line py-5 sm:px-5 first:sm:pl-0"><span className="heading text-3xl text-copper">{number}</span><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="bg-ink px-6 py-12 text-paper lg:px-10" aria-label={lang === 'en' ? 'Rental enquiry' : 'Verhuur bespreken'}>
        <div className="flex flex-wrap items-center justify-between gap-6"><div><h2 className="heading text-4xl text-paper">{lang === 'en' ? 'Looking for a sofa for your project?' : 'Een bank nodig voor uw project?'}</h2><p className="mt-3 text-paper/75">{lang === 'en' ? 'Tell us what you have in mind and we will work out the options with you.' : 'Vertel ons wat u zoekt, dan bekijken we samen de mogelijkheden.'}</p></div><Link to="kiezen" className="inline-flex min-h-12 items-center gap-4 border border-paper/60 px-5 font-bold text-paper hover:bg-paper hover:text-ink">{lang === 'en' ? 'Configure a sofa' : 'Stel een bank samen'} <span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
    <Footer />
    </>
  )
}
