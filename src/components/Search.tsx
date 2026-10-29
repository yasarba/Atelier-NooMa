import { useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { CATALOG, COLORS, ENDS, ITEMS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { text, useI18n, type Key } from '../lib/i18n'
import { rearrange } from '../lib/rearrange'
import { useNav, type GoOptions, type Page } from '../lib/route'
import { find } from '../lib/search'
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
  meta?: string
  words: string
  to: Page
  go?: GoOptions
  pic?: ReactNode
}

// words: what people might type for it, both languages
const PAGES: { to: Page; anchor?: string; title: Key; words: string }[] = [
  { to: 'kopen', title: 'shop.titel', words: 'kopen overzicht filters buy shop' },
  { to: 'huren', title: 'nav.huren', words: 'huur per maand abonnement lease rent monthly' },
  { to: 'onderdelen', title: 'los.titel', words: 'los onderdelen accessoires extra parts spare' },
  { to: 'service', title: 'serv.titel', words: 'hulp help vraag klantenservice service support' },
  { to: 'service', anchor: 'levering', title: 'zoek.levering', words: 'bezorgen bezorging verzenden retourneren terugsturen bedenktijd betalen ideal creditcard delivery shipping returns payment' },
  { to: 'service', anchor: 'onderhoud', title: 'serv.onderhoud', words: 'schoonmaken vlek vlekken wassen verzorgen stofzuigen cleaning stain care' },
  { to: 'service', anchor: 'garantie', title: 'vertrouwen.garantie', words: 'kapot stuk defect klacht broken warranty' },
  { to: 'service', anchor: 'contact', title: 'voet.contact', words: 'mail bellen telefoon bericht formulier email phone message' },
  { to: 'zakelijk', title: 'balk.zakelijk', words: 'bedrijf hotel kantoor zorg horeca offerte business office quote' },
  { to: 'verhaal', title: 'verhaal.titel', words: 'over ons wie annemarie qiqoo about' },
  { to: 'bestellingen', title: 'nav.bestellingen', words: 'bestelling status factuur bezorgd order invoice' },
  { to: 'verlanglijst', title: 'wens.titel', words: 'bewaard favorieten hartje saved favourites' },
]

const GROUPS: [Kind, Key][] = [
  ['opstelling', 'voet.opstellingen'],
  ['onderdeel', 'nav.onderdelen'],
  ['stof', 'zoek.stoffen'],
  ['pagina', 'zoek.paginas'],
  ['vraag', 'vertrouwen.faq'],
]

const both = (...texts: Text[]) => texts.map((x) => `${x.nl} ${x.en}`).join(' ')

function useEntries() {
  const { t, pick } = useI18n()
  const word = (key: Key) => `${text('nl', 'u', key)} ${text('en', 'u', key)}`
  const entries: Entry[] = []

  for (const item of CATALOG) {
    const c = item.config
    const m = byId(MATERIALS, c.material)
    const color = byId(COLORS, c.color)
    entries.push({
      kind: 'opstelling', key: item.id, title: pick(item.label),
      meta: `${pick(m.label)} · ${pick(color.label).toLowerCase()}`,
      words: `${both(item.label, m.label, m.fabric, color.label, byId(SEATS, c.seats).label, byId(ENDS, c.left).label, byId(ENDS, c.right).label, PRODUCT_NAME)} opstelling layout ${c.stool ? 'voetenbank footstool' : ''}`,
      to: 'kiezen', go: { config: c }, pic: <SofaArch config={c} wall={item.wall} />,
    })
  }

  for (const item of ITEMS) {
    entries.push({
      kind: 'onderdeel', key: item.id, title: pick(item.label),
      words: `${both(item.label, item.text)} ${item.group === 'deel' ? 'onderdeel part' : 'accessoire extra'}`,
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
      kind: 'stof', key: m.id, title: pick(m.label), meta: pick(m.fabric), words: `${both(m.fabric)} stof fabric`,
      to: 'kiezen', go: { config: { material: m.id } }, pic: <Swatch material={m.id} color="ivoor" className="aspect-[3/4] w-full" />,
    })
  }
  for (const color of COLORS) {
    entries.push({
      kind: 'stof', key: color.id, title: pick(color.label), words: `${both(color.label)} kleur colour color`,
      to: 'kiezen', go: { config: { color: color.id } }, pic: <Swatch material="basis" color={color.id} className="aspect-[3/4] w-full" />,
    })
  }

  entries.push({
    kind: 'pagina', key: 'kiezen', title: pick(PRODUCT_NAME), words: 'configurator zelf samenstellen ontwerpen bank sofa design', to: 'kiezen',
  })
  for (const p of PAGES) {
    entries.push({
      kind: 'pagina', key: p.anchor ?? p.to, title: t(p.title), meta: p.anchor ? t('serv.titel') : undefined,
      words: `${word(p.title)} ${p.words}`, to: p.to, go: p.anchor ? { anchor: p.anchor } : undefined,
    })
  }

  for (const [question, answer] of QUESTIONS) {
    entries.push({
      kind: 'vraag', key: question, title: t(question), words: `${word(question)} ${word(answer)}`,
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

  // enter opens the best hit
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
        {/* a block, not an outline: its focused the whole time, an outline would be a line around it forever */}
        <label className="flex items-center gap-3 bg-surface pl-5 pr-2 transition-colors focus-within:bg-chosen">
          <span className="sr-only">{t('nav.zoeken')}</span>
          <input ref={input} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
            value={query} onChange={(e) => {
              typing.current++
              change(e.target.value)
            }} placeholder={t('zoek.vraag')}
            className="heading min-w-0 flex-1 bg-transparent py-4 text-[clamp(2rem,6vw,3.4rem)] leading-tight outline-none placeholder:text-ink-soft" />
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

      {/* flow-root so the margins stay inside, the faded copy in rearrange keeps them too */}
      <div ref={results} className="flow-root">
        {!query.trim() && (
          <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <span className="text-ink-soft">{t('zoek.bijv')}</span>
            {examples.map((example) => (
              <button key={example} type="button" onClick={() => typeIn(example)} className="link">{example}</button>
            ))}
          </div>
        )}

        {query.trim() && !hits.length && (
          <div className="mt-6 max-w-[40rem] bg-surface p-6">
            <p>{t('zoek.niets', { q: query.trim() })}</p>
            <Link to="kopen" onClick={onLeave('kopen')} className="link mt-3 inline-block font-bold">{t('shop.titel')} →</Link>
          </div>
        )}

        {GROUPS.map(([kind, title]) => {
          const list = hits.filter((hit) => hit.kind === kind)
          if (!list.length) return null
          const pics = kind === 'opstelling' || kind === 'onderdeel' || kind === 'stof'
          return (
            <section key={kind} aria-labelledby={`zoek-${kind}`} className="mt-10">
              <h2 id={`zoek-${kind}`} className="heading text-[2rem]">{t(title)}</h2>
              {pics ? (
                <ul className={`mt-4 grid gap-x-3 gap-y-5 lg:gap-x-5 ${kind === 'stof' ? 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-10' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'}`}>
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
