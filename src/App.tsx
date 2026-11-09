import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { CartDialog } from './components/Basket'
import { CartPage } from './components/Cart'
import { CatalogPage, SofaPage } from './components/Catalog'
import { Checkout, noDetails, type CheckoutDetails } from './components/Checkout'
import { Header } from './components/Chrome'
import { Breakdown, Intro, Presets, Steps } from './components/Configurator'
import { FabricDefs } from './components/FabricDefs'
import { Footer } from './components/home/Footer'
import { Home } from './components/home/Home'
import { Invoice, OrderStatus, Orders, Wishlist } from './components/OrderPages'
import { ItemPage, PartsPage } from './components/Parts'
import { MobileBar, Summary, type Renting } from './components/Price'
import { RentPage } from './components/Rent'
import { Stage } from './components/Stage'
import { StoryPage } from './components/Story'
import { SupportPage } from './components/Support'
import { CATALOG, COLORS, ITEMS, PRODUCT_NAME, byId } from './data/sofa'
import { accentFrom } from './lib/color'
import { DEFAULT_INTERIOR, readRent, readState, writeState, type HouseStyle, type PageState } from './lib/config'
import { I18nContext, text, useI18n } from './lib/i18n'
import { monthlyPrice, rentShare, totalPrice } from './lib/pricing'
import { NavContext, pageHash, readItem, readOrder, readPage, trackTransition, type GoOptions, type Page } from './lib/route'
import { HOLD_MS, loadBasket, newId, nextOrderId, rememberViewed, saveBasket, saveOrder } from './lib/shop'
import type { Config, Line } from './types'

const ModelPage = lazy(() => import('./components/Model3D').then((module) => ({ default: module.ModelPage })))

// same hexes as neutraal in index.css
const NEUTRAAL = { paper: '#f4f0ea', surface: '#e9e3da', ink: '#1f1c19' }
const NEUTRAAL_STYLES: HouseStyle[] = ['neutraal', 'roest', 'blauw', 'olijf']

export default function App() {
  const [state, setState] = useState<PageState>(() => readState(window.location.search))
  const [page, setPage] = useState<Page>(() => readPage(window.location))
  const [order, setOrder] = useState(() => readOrder(window.location.hash))
  const [item, setItem] = useState(() => readItem(window.location.hash))
  const [saved] = useState(loadBasket)
  const [basket, setBasket] = useState(saved.items)
  const [expired, setExpired] = useState(saved.expired)
  const [basketOpen, setBasketOpen] = useState(false)
  const [checkout, setCheckout] = useState(noDetails)
  // same room as the homepage
  const [room, setRoom] = useState(DEFAULT_INTERIOR)
  const [renting, setRenting] = useState(() => readPage(window.location) === 'kiezen' && readRent(window.location.search))
  const [rentMonths, setRentMonths] = useState(12)
  const { config, style, lang, address } = state
  const set = (patch: Partial<PageState>) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    // in the url so a design can be shared
    const hash = page === 'home' ? (readPage({ hash: window.location.hash, search: '' }) === 'home' ? window.location.hash : '') : pageHash(page, order, item)
    try {
      window.history.replaceState(null, '', window.location.pathname + writeState(state, page === 'kiezen', page === 'kiezen' && renting) + hash)
    } catch {
      // file:// can block this
    }
    document.documentElement.lang = lang
    const title: Partial<Record<Page, string>> = {
      kiezen: PRODUCT_NAME[lang],
      kopen: text(lang, address, 'shop.titel'),
      bank: CATALOG.find((sofa) => sofa.id === item)?.label[lang] ?? text(lang, address, 'shop.titel'),
      huren: text(lang, address, 'nav.huren'),
      service: text(lang, address, 'serv.titel'),
      mand: text(lang, address, 'mand.pagina'),
      afrekenen: text(lang, address, 'mand.afrekenen'),
      bestelling: text(lang, address, 'best.nummer', { nr: order ?? '' }),
      bestellingen: text(lang, address, 'best.lijst'),
      factuur: `${text(lang, address, 'best.factuur')} ${order ?? ''}`,
      zakelijk: text(lang, address, 'balk.zakelijk'),
      verhaal: text(lang, address, 'verhaal.titel'),
      verlanglijst: text(lang, address, 'wens.titel'),
      onderdelen: text(lang, address, 'los.titel'),
      onderdeel: ITEMS.find((i) => i.id === item)?.label[lang] ?? text(lang, address, 'los.titel'),
      '3d': text(lang, address, 'nav.model'),
    }
    document.title = title[page] ? `${title[page]} · Atelier NooMaa` : 'Atelier NooMaa'
  }, [state, page, order, item, lang, address, renting])

  useEffect(() => {
    const onPop = () => {
      setPage(readPage(window.location))
      setOrder(readOrder(window.location.hash))
      setItem(readItem(window.location.hash))
      setState(readState(window.location.search))
      setRenting(readRent(window.location.search))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // laatst bekeken
  useEffect(() => {
    if (page !== 'kiezen') return
    const timer = window.setTimeout(() => rememberViewed(config), 1500)
    return () => window.clearTimeout(timer)
  }, [page, config])

  useEffect(() => saveBasket(basket), [basket])

  useEffect(() => {
    if (!basket.length) return
    const first = Math.min(...basket.map((item) => item.heldUntil))
    const timer = window.setTimeout(() => {
      setBasket((b) => b.filter((item) => item.heldUntil > Date.now()))
      setExpired(true)
    }, Math.max(0, first - Date.now()))
    return () => window.clearTimeout(timer)
  }, [basket])

  const href = (to: Page, { anchor, config: patch, order: nr, item: part, rent }: GoOptions = {}) => {
    const next = patch ? { ...state, config: { ...state.config, ...patch } } : state
    const hash = to === 'home' ? (anchor ? `#${anchor}` : '') : pageHash(to, nr ?? order, part ?? item)
    return window.location.pathname + writeState(next, to === 'kiezen', to === 'kiezen' && rent) + hash
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const { anchor, config: patch, order: nr, item: part } = options
    const rent = to === 'kiezen' && !!options.rent
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scroll = (smooth: boolean) => {
      const target = anchor ? document.getElementById(anchor) : null
      // questions from search open
      if (target instanceof HTMLDetailsElement) target.open = true
      if (target) target.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto' })
      else window.scrollTo({ top: 0 })
    }
    try {
      window.history.pushState(null, '', href(to, options))
    } catch {
      // same file:// thing
    }
    if (to === page && !patch && (!nr || nr === order) && (!part || part === item)) {
      setRenting(rent)
      return scroll(true)
    }

    const update = () => {
      flushSync(() => {
        if (patch) setState((s) => ({ ...s, config: { ...s.config, ...patch } }))
        if (nr) setOrder(nr)
        if (part) setItem(part)
        setRenting(rent)
        setPage(to)
      })
      scroll(false)
    }
    if (to !== page && !calm && 'startViewTransition' in document) {
      // no morph from an open dialog
      const covered = !!document.querySelector('dialog[open]')
      sharePodium(covered)
      const transition = document.startViewTransition(() => {
        update()
        sharePodium(covered)
      })
      trackTransition(transition.finished)
    } else update()
  }

  const addToBasket = (line: Line) => {
    setBasket((b) => [...b, { id: newId(), line, heldUntil: Date.now() + HOLD_MS }])
    setExpired(false)
    // the page already shows it
    if (page !== 'mand') setBasketOpen(true)
  }

  const removeFromBasket = (ids: string[]) => setBasket((b) => b.filter((item) => !ids.includes(item.id)))

  // no real payment yet
  const pay = (details: CheckoutDetails) => {
    const id = nextOrderId()
    saveOrder({ id, paidAt: Date.now(), items: basket.map((item) => item.line), ...details })
    setBasket([])
    setExpired(false)
    setCheckout(noDetails())
    go('bestelling', { order: id })
  }

  // own order bar at the bottom
  const shop = page === 'home' || page === 'kiezen' || page === 'onderdeel'
  // kiezen has its own morph
  const fade = !['home', 'kiezen', 'kopen', 'verhaal', 'onderdelen'].includes(page)
  // accent from the sofa only in the configurator
  const accent = NEUTRAAL_STYLES.includes(style)
    ? ({ '--accent': accentFrom(byId(COLORS, config.color).hex, NEUTRAAL) } as CSSProperties)
    : undefined

  return (
    <I18nContext.Provider value={{ lang, address }}>
      <NavContext.Provider value={{ page, go, href }}>
        <div data-huisstijl={style} className="min-h-dvh bg-paper text-ink">
          <FabricDefs hex={byId(COLORS, config.color).hex} />
          <Header cartCount={basket.length} lang={lang} onLang={(l) => set({ lang: l })}
            onBasket={() => (page === 'mand' ? window.scrollTo({ top: 0 }) : setBasketOpen(true))} />
          <div key={page} className={fade ? 'page-in' : 'contents'}>
            {page === 'home' && <Home onRoom={setRoom} />}
            {page === 'kiezen' && (
              <div style={accent} className="contents">
                <Shop config={config} room={room} onChange={(c) => set({ config: c })} onAdd={addToBasket}
                  renting={renting ? { months: rentMonths, onRent: () => go('huren') } : undefined} />
              </div>
            )}
            {page === 'kopen' && <CatalogPage onAdd={addToBasket} />}
            {page === 'bank' && <SofaPage key={item ?? 'default'} id={item} onAdd={addToBasket} />}
            {page === 'huren' && <RentPage config={config} months={rentMonths} onMonths={setRentMonths} />}
            {page === 'service' && <SupportPage color={config.color} />}
            {page === 'mand' && <CartPage items={basket} expired={expired} config={config} onAdd={addToBasket} onRemove={removeFromBasket} />}
            {page === 'afrekenen' && <Checkout items={basket} expired={expired} details={checkout} onDetails={setCheckout} onPaid={pay} onBasket={() => go('mand')} />}
            {page === 'bestelling' && <OrderStatus key={order} id={order} />}
            {page === 'bestellingen' && <Orders />}
            {page === 'verlanglijst' && <Wishlist onAdd={addToBasket} />}
            {page === 'onderdelen' && <PartsPage />}
            {page === 'onderdeel' && <ItemPage key={item} id={item} config={config} onAdd={addToBasket} />}
            {page === '3d' && (
              <Suspense fallback={<ModelLoading label={text(lang, address, 'model.laden')} />}>
                <ModelPage />
              </Suspense>
            )}
            {page === 'factuur' && <Invoice key={order} id={order} />}
            {page === 'zakelijk' && <RentPage config={config} months={rentMonths} onMonths={setRentMonths} />}
            {page === 'verhaal' && <StoryPage />}
            {!shop && page !== 'afrekenen' && <Footer />}
          </div>
          <CartDialog open={basketOpen} items={basket} expired={expired}
            onClose={() => setBasketOpen(false)} onRemove={removeFromBasket} />
        </div>
      </NavContext.Provider>
    </I18nContext.Provider>
  )
}

function ModelLoading({ label }: { label: string }) {
  return (
    <main className="grid min-h-[calc(100dvh-var(--kop))] place-items-center bg-surface px-6" aria-busy="true">
      <p role="status" className="animate-pulse bg-paper px-4 py-2 text-[14px] font-bold">{label}</p>
    </main>
  )
}

// only when mostly on screen
// covered: a dialog is open
function sharePodium(covered: boolean) {
  const el = document.querySelector<HTMLElement>('[data-podium]')
  if (!el) return
  const r = el.getBoundingClientRect()
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)
  el.style.viewTransitionName = !covered && visible > r.height / 2 ? 'podium' : ''
}

function Shop({ config, room, onChange, onAdd, renting }: {
  config: Config
  room: string
  onChange: (config: Config) => void
  onAdd: (config: Config) => void
  renting?: Renting
}) {
  const { t, money } = useI18n()
  const update = (patch: Partial<Config>) => onChange({ ...config, ...patch })
  const add = () => onAdd(config)

  return (
    <>
      <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <div className="sticky top-(--kop) z-20 h-[46svh] min-h-72 transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--kop))]">
          <Stage config={config} room={room} />
        </div>
        <div>
          <Intro />
          <Presets config={config} onPick={update} />
          <Steps config={config} update={update} />
          <Breakdown config={config} />
          <Summary config={config} onAdd={add} renting={renting} />
          <MobileBar config={config} onAdd={add} renting={renting} />
        </div>
      </main>
      <p className="sr-only" aria-live="polite">
        {t('prijs.totaal')} {renting ? `${money(monthlyPrice(config, rentShare(renting.months)))} ${t('huur.permaand')}` : money(totalPrice(config))}
      </p>
    </>
  )
}
