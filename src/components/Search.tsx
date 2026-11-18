import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { CATALOG, COLORS, ENDS, ITEMS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { useNav, type GoOptions, type Page } from '../lib/route'
import { find } from '../lib/search'
import type { Text } from '../types'
import { SofaArch } from './Basket'
import { Swatch } from './Configurator'
import { CrossIcon, SearchIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { LOOK, lineFor } from './Parts'
import { QUESTIONS } from './Support'

type Kind = 'layout' | 'part' | 'fabric' | 'page' | 'question'

const MAX_RESULTS = 6

interface Entry {
  kind: Kind
  key: string
  title: string
  name: string
  meta?: string
  words: string
  to: Page
  go?: GoOptions
  pic?: ReactNode
}

// words: nl and en
const PAGES: { to: Page; anchor?: string; title: Key; words: string }[] = [
  {
    to: 'shop',
    title: 'shop.title',
    words: 'kopen overzicht filters banken prijs prijzen kost kosten goedkoop collectie buy shop price',
  },
  { to: 'model', title: 'nav.model', words: '3d 360 model draaien rond bank bekijken view rotate' },
  { to: 'parts', title: 'parts.title', words: 'los onderdelen accessoires extra parts spare' },
  {
    to: 'collections',
    title: 'collections.title',
    words: 'collectie collecties nieuw nieuwe binnenkort verkoop new collection soon',
  },
  {
    to: 'giftCard',
    title: 'giftCard.title',
    words: 'cadeaubon cadeau kado kadobon bon tegoed geven gift card voucher present',
  },
  { to: 'support', title: 'support.title', words: 'hulp help vraag klantenservice service support' },
  {
    to: 'support',
    anchor: 'delivery',
    title: 'search.delivery',
    words:
      'bezorgen bezorging levertijd leveren verzenden verzendkosten retourneren terugsturen bedenktijd betalen ideal creditcard paypal klarna achteraf delivery shipping returns payment',
  },
  {
    to: 'support',
    anchor: 'care',
    title: 'support.care',
    words: 'schoonmaken vlek vlekken wassen verzorgen stofzuigen reinigen cleaning stain care',
  },
  { to: 'support', anchor: 'warranty', title: 'trust.warranty', words: 'kapot stuk defect klacht broken warranty' },
  {
    to: 'contact',
    title: 'contact.title',
    words: 'mail bellen telefoon bericht formulier adres contact email phone message address',
  },
  {
    to: 'business',
    title: 'nav.business',
    words:
      'bedrijf hotel kantoor zorg horeca offerte business office quote huur huurbank per maand abonnement lease rent monthly',
  },
  { to: 'story', title: 'story.title', words: 'over ons wie annemarie qiqoo ontwerper about designer' },
  { to: 'orders', title: 'nav.orders', words: 'bestelling bestelnummer status factuur bezorgd nm order invoice' },
  { to: 'wishlist', title: 'wishlist.title', words: 'bewaard favorieten wensenlijst hartje saved favourites wishlist' },
  {
    to: 'cart',
    title: 'cart.page',
    words: 'winkelmand winkelmandje winkelwagen winkelwagentje afrekenen kassa basket cart checkout',
  },
]

// what people type for it (zwart for ink)
const ALSO: Record<string, string> = {
  'wine-red': 'rood rode bordeaux red burgundy',
  'old-rose': 'roze pink',
  copper: 'oranje bruin bruine cognac roest orange brown rust',
  ivory: 'wit witte creme beige naturel white cream',
  ink: 'zwart zwarte antraciet grijs grijze black grey gray charcoal',
  'moss-green': 'groen groene olijf khaki green olive',
  comfort: 'wol wollen wool',
  luxury: 'teddy',
  exclusive: 'fluweel fluwelen velvet',
  2: '2-zits 2-zitsbank tweezits tweezitsbank tweezitter loveseat',
  3: '3-zits 3-zitsbank driezits driezitsbank driezitter',
  footstool: 'voetenbank poef hocker footstool ottoman',
  cushion: 'kussens pillow',
  swatches: 'staal stofstalen proefje samples',
}

const ASKED: Partial<Record<Key, string>> = {
  'question.delivery': 'levering levertijd bezorgen bezorging delivery',
  'question.returns': 'retour retourneren return',
  'question.payment': 'betalen betaling paypal klarna achteraf payment',
}

function useEntries() {
  const { t, pick } = useI18n()
  // only the language thats on (wit found with)
  const say = (...texts: Text[]) => texts.map(pick).join(' ')
  const entries: Entry[] = []

  for (const item of CATALOG) {
    const config = item.config
    const material = byId(MATERIALS, config.material)
    const color = byId(COLORS, config.color)
    entries.push({
      // product name in the name, so bank finds the layouts first
      kind: 'layout',
      key: item.id,
      title: pick(item.label),
      name: say(item.label, PRODUCT_NAME),
      meta: `${pick(material.label)} · ${pick(color.label).toLowerCase()}`,
      words: `${say(material.label, material.fabric, color.label, byId(SEATS, config.seats).label, byId(ENDS, config.left).label, byId(ENDS, config.right).label)} ${ALSO[config.color] ?? ''} ${ALSO[config.material] ?? ''} ${ALSO[config.seats]} opstelling layout ${config.stool ? ALSO.footstool : ''}`,
      to: 'sofa',
      go: { sofaId: item.id },
      pic: <SofaArch config={config} wall={item.wall} />,
    })
  }

  for (const item of ITEMS) {
    entries.push({
      kind: 'part',
      key: item.id,
      title: pick(item.label),
      name: pick(item.label),
      words: `${pick(item.text)} ${ALSO[item.id] ?? ''} ${item.group === 'part' ? 'onderdeel part' : 'accessoire extra'}`,
      to: 'part',
      go: { line: { item: item.id } },
      pic: (
        <span className="arch relative block aspect-[4/5] overflow-hidden bg-surface">
          <span className="absolute inset-x-[8%] bottom-[8%] top-[22%]">
            <ItemPic
              line={lineFor(item.id, LOOK[item.id].material, LOOK[item.id].color, 2)}
              className="h-full w-full"
            />
          </span>
        </span>
      ),
    })
  }

  for (const material of MATERIALS) {
    entries.push({
      kind: 'fabric',
      key: material.id,
      title: pick(material.label),
      name: pick(material.label),
      meta: pick(material.fabric),
      words: `${pick(material.fabric)} ${ALSO[material.id] ?? ''} stof fabric`,
      to: 'configurator',
      go: { config: { material: material.id } },
      pic: <Swatch material={material.id} color="ivory" className="aspect-[3/4] w-full" />,
    })
  }
  for (const color of COLORS) {
    entries.push({
      kind: 'fabric',
      key: color.id,
      title: pick(color.label),
      name: pick(color.label),
      words: `${ALSO[color.id] ?? ''} kleur colour color`,
      to: 'configurator',
      go: { config: { color: color.id } },
      pic: <Swatch material="basic" color={color.id} className="aspect-[3/4] w-full" />,
    })
  }

  entries.push({
    kind: 'page',
    key: 'configurator',
    title: pick(PRODUCT_NAME),
    name: pick(PRODUCT_NAME),
    to: 'configurator',
    words:
      'configurator zelf samenstellen ontwerpen bank sofa design maten afmetingen breedte diepte hoogte formaat prijs prijzen kost kosten size price',
  })
  for (const page of PAGES) {
    entries.push({
      kind: 'page',
      key: page.anchor ?? page.to,
      title: t(page.title),
      name: t(page.title),
      meta: page.anchor ? t('support.title') : undefined,
      words: page.words,
      to: page.to,
      go: page.anchor ? { anchor: page.anchor } : undefined,
    })
  }

  for (const [question, answer] of QUESTIONS) {
    entries.push({
      kind: 'question',
      key: question,
      title: t(question),
      name: '',
      words: `${t(question)} ${t(answer)} ${ASKED[question] ?? ''}`,
      to: 'support',
      go: { anchor: question.replace('.', '-') },
    })
  }
  return entries
}

export function SearchInline({
  dropdown = false,
  panel = false,
  autoFocus = false,
  onDone,
}: {
  dropdown?: boolean
  panel?: boolean
  autoFocus?: boolean
  onDone?: () => void
}) {
  const { t } = useI18n()
  const { go } = useNav()
  const entries = useEntries()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const hits = find(entries, query)
  const show = open && query.trim().length > 0
  const results = hits.slice(0, MAX_RESULTS)

  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const choose = () => {
    setOpen(false)
    setQuery('')
    onDone?.()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const first = hits[0]
    if (!first) return
    choose()
    go(first.to, first.go)
  }

  const clear = () => {
    setQuery('')
    setOpen(false)
    input.current?.focus()
  }

  return (
    <form ref={root} role="search" onSubmit={submit} className={dropdown ? 'relative flex h-full items-center' : ''}>
      <div
        className={panel ? 'flex items-center gap-2 border border-line bg-surface px-3' : 'flex items-center gap-1.5'}
      >
        <SearchIcon className={panel ? 'size-4 shrink-0 text-ink-soft' : 'size-3.5 shrink-0 opacity-60'} />
        <input
          ref={input}
          type="search"
          autoFocus={autoFocus}
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(event.target.value.trim().length > 0)
          }}
          onFocus={() => setOpen(query.trim().length > 0)}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            setOpen(false)
            input.current?.blur()
          }}
          aria-label={t('nav.search')}
          aria-expanded={show}
          placeholder={t('nav.search')}
          className={
            panel
              ? 'min-w-0 flex-1 bg-transparent py-3 text-[16px] outline-none placeholder:text-ink-soft'
              : 'w-[7.5rem] min-w-0 bg-transparent py-2 text-[12.5px] font-bold uppercase tracking-[0.16em] outline-none placeholder:opacity-60'
          }
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label={t('search.clear')}
            className={
              panel
                ? 'grid size-9 shrink-0 place-items-center hover:bg-paper'
                : 'grid size-5 shrink-0 place-items-center hover:opacity-70'
            }
          >
            <CrossIcon className={panel ? undefined : 'size-3.5'} />
          </button>
        )}
      </div>

      {show && (
        <div
          className={
            dropdown
              ? 'absolute right-0 top-full z-50 mt-2 w-[min(23rem,calc(100vw-2rem))] border border-line bg-paper/80 p-1.5 text-ink shadow-[0_18px_45px_rgba(31,28,25,0.12)] backdrop-blur-md'
              : 'mt-3 border-t border-line pt-2'
          }
        >
          {results.length ? (
            <>
              <ul>
                {results.map((hit) => (
                  <li key={hit.key}>
                    <Link
                      to={hit.to}
                      {...hit.go}
                      onClick={choose}
                      className="block px-3 py-2.5 transition-colors hover:bg-surface"
                    >
                      <span className="block text-[14px] font-bold">{hit.title}</span>
                      {hit.meta && <span className="block text-[12.5px] text-ink-soft">{hit.meta}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line px-3 py-2 text-[12px] text-ink-soft">
                {hits.length === 1 ? t('search.one') : t('search.count', { count: hits.length })}
                <span className="float-right">{t('search.enter')}</span>
              </p>
            </>
          ) : (
            <p className="px-3 py-4 text-[13px] text-ink-soft">{t('search.nothing', { query: query.trim() })}</p>
          )}
        </div>
      )}
    </form>
  )
}
