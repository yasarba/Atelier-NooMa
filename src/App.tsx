import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { CartDialog } from './components/Basket'
import { BusinessPage } from './components/Business'
import { Checkout, type CheckoutDetails } from './components/Checkout'
import { Header } from './components/Chrome'
import { Breakdown, Intro, Presets, Steps } from './components/Configurator'
import { FabricDefs } from './components/FabricDefs'
import { Footer } from './components/home/Footer'
import { Home } from './components/home/Home'
import { Invoice, OrderStatus, Orders } from './components/OrderPages'
import { ItemPage, PartsPage } from './components/Parts'
import { accessories as ACCESSORIES } from './data/products'
import { MobileBar, Summary, type Renting } from './components/Price'
import { Stage } from './components/Stage'
import { StoryPage } from './components/Story'
import { SupportPage } from './components/Support'
import { COLORS, ITEMS, PRODUCT_NAME, byId } from './data/sofa'
import { accentFrom } from './lib/color'
import { DEFAULT_INTERIOR, readRent, readState, writeState, type HouseStyle, type PageState } from './lib/config'
import { I18nContext, text, useI18n } from './lib/i18n'
import { isLoose, monthlyPrice, rentShare, totalPrice } from './lib/pricing'
import { NavContext, pageHash, readItem, readOrder, readPage, readProduct, trackTransition, type GoOptions, type Page } from './lib/route'
import { HOLD_MS, loadBasket, newId, nextOrderId, rememberViewed, saveBasket, saveOrder } from './lib/shop'
import { WishlistProvider } from './lib/wishlist'
import { CartProvider } from './lib/cart'
import { RecentsProvider } from './lib/recents'
import type { Config, Line } from './types'

// same hexes as neutraal in index.css
const NEUTRAAL = { paper: '#f4f0ea', surface: '#e9e3da', ink: '#1f1c19' }
const NEUTRAAL_STYLES: HouseStyle[] = ['neutraal', 'roest', 'blauw', 'olijf']
const KopenPage = lazy(() => import('./components/ShopPages').then((m) => ({ default: m.KopenPage })))
const Accessories = lazy(() => import('./components/accessories/Accessories').then((m) => ({ default: m.Accessories })))
const ProductPage = lazy(() => import('./components/accessories/ProductPage').then((m) => ({ default: m.ProductPage })))
const Verlanglijst = lazy(() => import('./components/accessories/Verlanglijst').then((m) => ({ default: m.Verlanglijst })))
const CartPage = lazy(() => import('./components/CartPage').then((m) => ({ default: m.CartPage })))
const RentPage = lazy(() => import('./components/Rent').then((m) => ({ default: m.RentPage })))

export default function App() {
  const [state, setState] = useState<PageState>(() => readState(window.location.search))
  const [page, setPage] = useState<Page>(() => readPage(window.location))
  const [order, setOrder] = useState(() => readOrder(window.location.hash))
  const [item, setItem] = useState(() => readItem(window.location.hash))
  const [productId, setProductId] = useState(() => readProduct(window.location))
  const [saved] = useState(loadBasket)
  const [basket, setBasket] = useState(saved.items)
  const [sofas, setSofas] = useState<Config[]>([])
  const [expired, setExpired] = useState(saved.expired)
  const [basketOpen, setBasketOpen] = useState(false)
  // same room as the homepage
  const [room, setRoom] = useState(DEFAULT_INTERIOR)
  const [renting, setRenting] = useState(() => readPage(window.location) === 'kiezen' && readRent(window.location.search))
  const [rentMonths, setRentMonths] = useState(12)
  const { config, style, lang, address } = state
  const set = (patch: Partial<PageState>) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    // in the url so a design can be shared
    const hash = page === 'home' ? (readPage({ hash: window.location.hash, search: '' }) === 'home' ? window.location.hash : '') : pageHash(page, order, item, productId)
    try {
      window.history.replaceState(null, '', window.location.pathname + writeState(state, page === 'kiezen', page === 'kiezen' && renting) + hash)
    } catch {
      // file:// can block this
    }
    document.documentElement.lang = lang
    const title: Partial<Record<Page, string>> = {
      kiezen: PRODUCT_NAME[lang],
      kopen: text(lang, address, 'shop.titel'),
      mand: text(lang, address, 'mand.titel'),
      accessoires: text(lang, address, 'los.titel'),
      product: ACCESSORIES.find((p) => p.id === productId)?.name[lang] ?? text(lang, address, 'los.titel'),
      onderhoud: text(lang, address, 'serv.titel'),
      support: text(lang, address, 'serv.titel'),
      huren: text(lang, address, 'nav.huren'),
      service: text(lang, address, 'serv.titel'),
      afrekenen: text(lang, address, 'mand.afrekenen'),
      bestelling: text(lang, address, 'best.nummer', { nr: order ?? '' }),
      bestellingen: text(lang, address, 'best.lijst'),
      factuur: `${text(lang, address, 'best.factuur')} ${order ?? ''}`,
      zakelijk: text(lang, address, 'balk.zakelijk'),
      verhaal: text(lang, address, 'verhaal.titel'),
      verlanglijst: text(lang, address, 'wens.titel'),
      onderdelen: text(lang, address, 'los.titel'),
      onderdeel: ITEMS.find((i) => i.id === item)?.label[lang] ?? text(lang, address, 'los.titel'),
    }
    document.title = title[page] ? `${title[page]} · Atelier NooMaa` : 'Atelier NooMaa'
  }, [state, page, order, item, productId, lang, address, renting])

  useEffect(() => {
    const onPop = () => {
      setPage(readPage(window.location))
      setOrder(readOrder(window.location.hash))
      setItem(readItem(window.location.hash))
      setProductId(readProduct(window.location))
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

  const href = (to: Page, { anchor, config: patch, order: nr, item: part, product, rent }: GoOptions = {}) => {
    const next = patch ? { ...state, config: { ...state.config, ...patch } } : state
    const hash = to === 'home' ? (anchor ? `#${anchor}` : '') : pageHash(to, nr ?? order, part ?? item, product ?? productId)
    return window.location.pathname + writeState(next, to === 'kiezen', to === 'kiezen' && rent) + hash
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const { anchor, config: patch, order: nr, item: part, product } = options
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
    if (to === page && !patch && (!nr || nr === order) && (!part || part === item) && (!product || product === productId)) {
      setRenting(rent)
      return scroll(true)
    }

    const update = () => {
      flushSync(() => {
        if (patch) setState((s) => ({ ...s, config: { ...s.config, ...patch } }))
        if (nr) setOrder(nr)
        if (part) setItem(part)
        setProductId(to === 'product' ? product ?? null : null)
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
    if (!isLoose(line)) {
      setSofas((items) => [...items, line])
      setExpired(false)
      go('mand')
      return
    }
    setBasket((b) => [...b, { id: newId(), line, heldUntil: Date.now() + HOLD_MS }])
    setExpired(false)
    setBasketOpen(true)
  }

  // no real payment yet
  const pay = (details: CheckoutDetails) => {
    const id = nextOrderId()
    saveOrder({ id, paidAt: Date.now(), items: basket.map((item) => item.line), ...details })
    setBasket([])
    setExpired(false)
    go('bestelling', { order: id })
  }

  // own order bar at the bottom
  const shop = page === 'home' || page === 'kiezen' || page === 'kopen' || page === 'onderdeel'
  // kiezen has its own morph
  const fade = !['home', 'kiezen', 'kopen', 'verhaal', 'onderdelen'].includes(page)
  // accent from the sofa only in the configurator
  const accent = NEUTRAAL_STYLES.includes(style)
    ? ({ '--accent': accentFrom(byId(COLORS, config.color).hex, NEUTRAAL) } as CSSProperties)
    : undefined

  return (
      <WishlistProvider>
       <CartProvider>
        <RecentsProvider>
      <I18nContext.Provider value={{ lang, address }}>
      <NavContext.Provider value={{ page, go, href }}>
        <div data-huisstijl={style} className="min-h-dvh bg-paper text-ink">
          <FabricDefs hex={byId(COLORS, config.color).hex} />
          <Header cartCount={basket.length + sofas.length} lang={lang} onLang={(l) => set({ lang: l })}
            onBasket={() => go('mand')} />
          <div key={page} className={fade ? 'page-in' : 'contents'}>
            <Suspense fallback={<div aria-busy="true" className="min-h-[35vh]" />}>
            {page === 'home' && <Home onRoom={setRoom} />}
            {page === 'kiezen' && (
              <div style={accent} className="contents">
                <Shop config={config} room={room} onChange={(c) => set({ config: c })} onAdd={addToBasket}
                  renting={renting ? { months: rentMonths, onRent: () => go('huren') } : undefined} />
              </div>
            )}
            {page === 'kopen' && <KopenPage onAdd={addToBasket} />}
            {page === 'accessoires' && <Accessories />}
            {page === 'product' && <ProductPage id={productId ?? ''} />}
            {page === 'huren' && <RentPage config={config} months={rentMonths} onMonths={setRentMonths} />}
            {page === 'mand' && <CartPage sofas={sofas} parts={basket.filter((item) => isLoose(item.line))}
              onRemoveSofa={(index) => setSofas((items) => items.filter((_, i) => i !== index))}
              onRemovePart={(id) => setBasket((items) => items.filter((item) => item.id !== id))} />}
            {(page === 'service' || page === 'support' || page === 'onderhoud') && <SupportPage color={config.color} />}
            {page === 'afrekenen' && <Checkout items={basket} expired={expired} onPaid={pay} onBasket={() => setBasketOpen(true)} />}
            {page === 'bestelling' && <OrderStatus key={order} id={order} />}
            {page === 'bestellingen' && <Orders />}
            {page === 'verlanglijst' && <Verlanglijst />}
            {page === 'onderdelen' && <PartsPage />}
            {page === 'onderdeel' && <ItemPage key={item} id={item} config={config} onAdd={addToBasket} />}
            {page === 'factuur' && <Invoice key={order} id={order} />}
            {page === 'zakelijk' && <BusinessPage />}
            {page === 'verhaal' && <StoryPage />}
            {!shop && page !== 'afrekenen' && <Footer />}
            </Suspense>
          </div>
          <CartDialog open={basketOpen} items={basket} expired={expired}
            onClose={() => setBasketOpen(false)}
            onRemove={(id) => setBasket((b) => b.filter((item) => item.id !== id))}
            // already on afrekenen: just fold shut
            onCheckout={() => (page === 'afrekenen' ? setBasketOpen(false) : go('afrekenen'))} />
        </div>
      </NavContext.Provider>
    </I18nContext.Provider>
        </RecentsProvider>
       </CartProvider>
      </WishlistProvider>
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
        <div className="sticky top-(--kop) z-20 h-[46svh] min-h-72 transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-4rem)]">
          <Stage config={config} room={room} />
        </div>
        <div className="pb-24 lg:pb-0">
          <Intro />
          <Presets config={config} onPick={update} />
          <Steps config={config} update={update} />
          <Breakdown config={config} />
          <Summary config={config} onAdd={add} renting={renting} />
        </div>
      </main>
      <MobileBar config={config} onAdd={add} renting={renting} />
      <p className="sr-only" aria-live="polite">
        {t('prijs.totaal')} {renting ? `${money(monthlyPrice(config, rentShare(renting.months)))} ${t('huur.permaand')}` : money(totalPrice(config))}
      </p>
    </>
  )
}
