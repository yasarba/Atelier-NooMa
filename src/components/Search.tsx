import { useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { CATALOG, COLORS, ENDS, ITEMS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { rearrange } from '../lib/rearrange'
import { useNav, type GoOptions, type Page } from '../lib/route'
import { find } from '../lib/search'
import { loadRecent } from '../lib/shop'
import type { Text } from '../types'
import { SofaArch } from './Basket'
import { Swatch } from './Configurator'
import { CrossIcon } from './Icon'
import { ItemPic } from './ItemPic'
import { Link } from './Link'
import { LOOK, lineFor } from './Parts'
import { QUESTIONS } from './Support'

type Kind = 'opstelling' | 'onderdeel' | 'stof' | 'pagina' | 'vraag'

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
  { to: 'kopen', title: 'shop.titel', words: 'kopen overzicht filters banken prijs prijzen kost kosten goedkoop collectie buy shop price' },
  { to: 'huren', title: 'nav.huren', words: 'huur huurbank per maand abonnement lease rent monthly' },
  { to: 'onderdelen', title: 'los.titel', words: 'los onderdelen accessoires extra parts spare' },
  { to: 'service', title: 'serv.titel', words: 'hulp help vraag klantenservice service support' },
  { to: 'service', anchor: 'levering', title: 'zoek.levering', words: 'bezorgen bezorging levertijd leveren verzenden verzendkosten retourneren terugsturen bedenktijd betalen ideal creditcard paypal klarna achteraf delivery shipping returns payment' },
  { to: 'service', anchor: 'onderhoud', title: 'serv.onderhoud', words: 'schoonmaken vlek vlekken wassen verzorgen stofzuigen reinigen cleaning stain care' },
  { to: 'service', anchor: 'garantie', title: 'vertrouwen.garantie', words: 'kapot stuk defect klacht broken warranty' },
  { to: 'service', anchor: 'contact', title: 'voet.contact', words: 'mail bellen telefoon bericht formulier adres email phone message address' },
  { to: 'zakelijk', title: 'balk.zakelijk', words: 'bedrijf hotel kantoor zorg horeca offerte business office quote' },
  { to: 'verhaal', title: 'verhaal.titel', words: 'over ons wie annemarie qiqoo ontwerper about designer' },
  { to: 'bestellingen', title: 'nav.bestellingen', words: 'bestelling bestelnummer status factuur bezorgd nm order invoice' },
  { to: 'verlanglijst', title: 'wens.titel', words: 'bewaard favorieten wensenlijst hartje saved favourites wishlist' },
  { to: 'mand', title: 'mand.pagina', words: 'winkelmand winkelmandje winkelwagen winkelwagentje afrekenen kassa basket cart checkout' },
]

// what people type for it (zwart for ink)
const ALSO: Record<string, string> = {
  wijnrood: 'rood rode bordeaux red burgundy',
  oudroze: 'roze pink',
  koper: 'oranje bruin bruine cognac roest orange brown rust',
  ivoor: 'wit witte creme beige naturel white cream',
  ink: 'zwart zwarte antraciet grijs grijze black grey gray charcoal',
  mosgroen: 'groen groene olijf khaki green olive',
  comfort: 'wol wollen wool',
  luxe: 'teddy',
  exclusief: 'fluweel fluwelen velvet',
  2: '2-zits 2-zitsbank tweezits tweezitsbank tweezitter loveseat',
  3: '3-zits 3-zitsbank driezits driezitsbank driezitter',
  voetenbank: 'voetenbank poef hocker footstool ottoman',
  sierkussen: 'kussens pillow',
  stalen: 'staal stofstalen proefje samples',
}

const ASKED: Partial<Record<Key, string>> = {
  'vraag.levering': 'levering levertijd bezorgen bezorging delivery',
  'vraag.retour': 'retour retourneren return',
  'vraag.betalen': 'betalen betaling paypal klarna achteraf payment',
}

const GROUPS: [Kind, Key][] = [
  ['opstelling', 'voet.opstellingen'],
  ['onderdeel', 'nav.onderdelen'],
  ['stof', 'zoek.stoffen'],
  ['pagina', 'zoek.paginas'],
  ['vraag', 'vertrouwen.faq'],
]

function useEntries() {
  const { t, pick } = useI18n()
  // only the language thats on (wit found with)
  const say = (...texts: Text[]) => texts.map(pick).join(' ')
  const entries: Entry[] = []

  for (const item of CATALOG) {
    const c = item.config
    const m = byId(MATERIALS, c.material)
    const color = byId(COLORS, c.color)
    entries.push({
      // its a bank too
      kind: 'opstelling', key: item.id, title: pick(item.label), name: say(item.label, PRODUCT_NAME),
      meta: `${pick(m.label)} · ${pick(color.label).toLowerCase()}`,
      words: `${say(m.label, m.fabric, color.label, byId(SEATS, c.seats).label, byId(ENDS, c.left).label, byId(ENDS, c.right).label)} ${ALSO[c.color] ?? ''} ${ALSO[c.material] ?? ''} ${ALSO[c.seats]} opstelling layout ${c.stool ? ALSO.voetenbank : ''}`,
      to: 'kiezen', go: { config: c }, pic: <SofaArch config={c} wall={item.wall} />,
    })
  }

  for (const item of ITEMS) {
    entries.push({
      kind: 'onderdeel', key: item.id, title: pick(item.label), name: pick(item.label),
      words: `${pick(item.text)} ${ALSO[item.id] ?? ''} ${item.group === 'deel' ? 'onderdeel part' : 'accessoire extra'}`,
      to: 'onderdeel', go: { item: item.id },
      pic: (
        <span className="arch relative block aspect-[4/5] overflow-hidden bg-surface">
          <span className="absolute inset-x-[8%] bottom-[8%] top-[22%]">
            <ItemPic line={lineFor(item.id, LOOK[item.id].material, LOOK[item.id].color, 2)} className="h-full w-full" />
          </span>
        </span>
      ),
    })
  }

  for (const m of MATERIALS) {
    entries.push({
      kind: 'stof', key: m.id, title: pick(m.label), name: pick(m.label), meta: pick(m.fabric), words: `${pick(m.fabric)} ${ALSO[m.id] ?? ''} stof fabric`,
      to: 'kiezen', go: { config: { material: m.id } }, pic: <Swatch material={m.id} color="ivoor" className="aspect-[3/4] w-full" />,
    })
  }
  for (const color of COLORS) {
    entries.push({
      kind: 'stof', key: color.id, title: pick(color.label), name: pick(color.label), words: `${ALSO[color.id] ?? ''} kleur colour color`,
      to: 'kiezen', go: { config: { color: color.id } }, pic: <Swatch material="basis" color={color.id} className="aspect-[3/4] w-full" />,
    })
  }

  entries.push({
    kind: 'pagina', key: 'kiezen', title: pick(PRODUCT_NAME), name: pick(PRODUCT_NAME), to: 'kiezen',
    words: 'configurator zelf samenstellen ontwerpen bank sofa design maten afmetingen breedte diepte hoogte formaat prijs prijzen kost kosten size price',
  })
  for (const p of PAGES) {
    entries.push({
      kind: 'pagina', key: p.anchor ?? p.to, title: t(p.title), name: t(p.title), meta: p.anchor ? t('serv.titel') : undefined,
      words: p.words, to: p.to, go: p.anchor ? { anchor: p.anchor } : undefined,
    })
  }

  for (const [question, answer] of QUESTIONS) {
    entries.push({
      kind: 'vraag', key: question, title: t(question), name: '', words: `${t(question)} ${t(answer)} ${ASKED[question] ?? ''}`,
      to: 'service', go: { anchor: question.replace('.', '-') },
    })
  }
  return entries
}

export function SearchPanel({ input, onLeave }: { input: RefObject<HTMLInputElement | null>; onLeave: (to: Page) => () => void }) {
  const { t, pick } = useI18n()
  const { go } = useNav()
  const entries = useEntries()
  const [query, setQuery] = useState('')
  const hits = find(entries, query)
  // best hit first, enter opens it
  const groups = GROUPS.filter(([kind]) => hits.some((hit) => hit.kind === kind))
    .sort(([a], [b]) => hits.findIndex((hit) => hit.kind === a) - hits.findIndex((hit) => hit.kind === b))
  const recent: Entry[] = query.trim() ? [] : loadRecent().map((c, i) => ({
    kind: 'opstelling', key: String(i), title: pick(byId(SEATS, c.seats).label), name: '',
    meta: `${pick(byId(MATERIALS, c.material).label)} · ${pick(byId(COLORS, c.color).label).toLowerCase()}`,
    words: '', to: 'kiezen', go: { config: c }, pic: <SofaArch config={c} />,
  }))
  const examples = [
    pick(byId(CATALOG, 'lounge').label), pick(byId(ITEMS, 'voetenbank').label), pick(byId(COLORS, 'ivoor').label),
    t('nav.huren'), t('vertrouwen.levering'),
  ]

  const results = useRef<HTMLDivElement>(null)
  const typing = useRef(0)

  const change = (value: string) => rearrange(() => setQuery(value), results.current)

  const typeIn = (value: string) => {
    const run = ++typing.current
    input.current?.focus()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change(value)
    Array.from(value).forEach((_, i) => {
      window.setTimeout(() => run === typing.current && change(value.slice(0, i + 1)), (i + 1) * 60)
    })
  }

  const clear = () => {
    typing.current++
    change('')
    input.current?.focus()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const first = hits[0]
    if (!first) return
    onLeave(first.to)()
    go(first.to, first.go)
  }

  return (
    <div className="pb-8">
      <form role="search" onSubmit={submit} className="sticky top-0 z-10 bg-paper pb-2 pt-4 lg:pt-6">
        <label className="flex items-center gap-3 bg-surface pl-5 pr-2 transition-colors focus-within:bg-chosen">
          <span className="sr-only">{t('nav.zoeken')}</span>
          <input ref={input} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
            value={query} onChange={(e) => {
              typing.current++
              change(e.target.value)
            }} placeholder={t('zoek.vraag')}
            className="heading min-w-0 flex-1 bg-transparent py-4 text-[clamp(1.5rem,6vw,3.4rem)] leading-tight outline-none placeholder:text-ink-soft" />
          {query && (
            <button type="button" onClick={clear} aria-label={t('zoek.wis')} className="grid size-11 shrink-0 place-items-center hover:bg-paper">
              <CrossIcon />
            </button>
          )}
        </label>
      </form>

      <p aria-live="polite" className="sr-only">
        {query.trim() && (hits.length === 1 ? t('zoek.een') : t('zoek.aantal', { n: hits.length }))}
      </p>

      {/* flow-root for the copy in rearrange */}
      <div ref={results} className="flow-root">
        {!query.trim() && (
          <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <span className="text-ink-soft">{t('zoek.bijv')}</span>
            {examples.map((example) => (
              <button key={example} type="button" onClick={() => typeIn(example)} className="link">{example}</button>
            ))}
          </div>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="zoek-laatst" className="mt-10">
            <h2 id="zoek-laatst" className="heading text-[2rem]">{t('lijst.laatst')}</h2>
            <Cards list={recent} onLeave={onLeave} />
          </section>
        )}

        {query.trim() && !hits.length && (
          <div className="mt-6 max-w-[40rem] bg-surface p-6">
            <p>{t('zoek.niets', { q: query.trim() })}</p>
            <Link to="kopen" onClick={onLeave('kopen')} className="link mt-3 inline-block font-bold">{t('shop.titel')} →</Link>
          </div>
        )}

        {groups.map(([kind, title]) => {
          const list = hits.filter((hit) => hit.kind === kind)
          const pics = kind === 'opstelling' || kind === 'onderdeel' || kind === 'stof'
          return (
            <section key={kind} aria-labelledby={`zoek-${kind}`} className="mt-10">
              <h2 id={`zoek-${kind}`} className="heading text-[2rem]">{t(title)}</h2>
              {pics ? (
                <Cards list={list} small={kind === 'stof'} onLeave={onLeave} />
              ) : (
                <ul className="mt-4 grid gap-1.5 lg:grid-cols-2">
                  {list.map((hit) => (
                    <li key={hit.key}>
                      <Link to={hit.to} {...hit.go} onClick={onLeave(hit.to)} className="block h-full bg-surface px-5 py-4 transition-colors hover:bg-chosen">
                        <span className="block font-bold">{hit.title}</span>
                        {hit.meta && <span className="block text-[14px] text-ink-soft">{hit.meta}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

function Cards({ list, small = false, onLeave }: { list: Entry[]; small?: boolean; onLeave: (to: Page) => () => void }) {
  return (
    <ul className={`mt-4 grid gap-x-3 gap-y-5 lg:gap-x-5 ${small ? 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-10' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'}`}>
      {list.map((hit) => (
        <li key={hit.key}>
          <Link to={hit.to} {...hit.go} onClick={onLeave(hit.to)} className="block">
            {hit.pic}
            <span className="mt-2 block text-[15px] font-bold leading-tight">{hit.title}</span>
            {hit.meta && <span className="block text-[13px] text-ink-soft">{hit.meta}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}
