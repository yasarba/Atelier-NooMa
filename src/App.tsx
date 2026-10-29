import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Header, TopBar } from './components/Chrome'
import { Breakdown, Intro, Presets, Steps } from './components/Configurator'
import { FabricDefs } from './components/FabricDefs'
import { Home } from './components/home/Home'
import { HurenPage, KopenPage } from './components/ShopPages'
import { MaintenancePage, SupportPage } from './components/ServicePages'
import { Accessories } from './components/accessories/Accessories'
import { Verlanglijst } from './components/accessories/Verlanglijst'
import { ProductPage } from './components/accessories/ProductPage'
import { CartPage, MobileBar, Summary } from './components/Price'
import { Stage } from './components/Stage'
import { COLORS, PRODUCT_NAME, byId } from './data/sofa'
import { DEFAULT_INTERIOR, readState, writeState, type PageState } from './lib/config'
import { I18nContext, useI18n } from './lib/i18n'
import { totalPrice } from './lib/pricing'
import { NavContext, productHash, readPage, readProduct, type GoOptions, type Page } from './lib/route'
import { WishlistProvider } from './lib/wishlist'
import { CartProvider } from './lib/cart'
import { RecentsProvider } from './lib/recents'
import type { Config } from './types'

const PAGE_HASH: Record<Page, string> = { home: '', kiezen: '#kiezen', kopen: '#kopen', huren: '#huren', accessoires: '#accessoires', verlanglijst: '#verlanglijst', product: '', mand: '#mand', onderhoud: '#onderhoud', support: '#support' }

export default function App() {
  const [state, setState] = useState<PageState>(() => readState(window.location.search))
  const [page, setPage] = useState<Page>(() => readPage(window.location))
  const [productId, setProductId] = useState<string | null>(() => readProduct(window.location))
  const [basket, setBasket] = useState<Config[]>([])
  // so the configurator opens in the same room the homepage was showing
  const [room, setRoom] = useState(DEFAULT_INTERIOR)
  const { config, style, lang, address } = state
  const set = (patch: Partial<PageState>) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    // choices live in the url so u can share a design as a link
    const hash =
      page === 'home'
        ? ['#kiezen', '#kopen', '#huren', '#accessoires', '#verlanglijst', '#onderhoud', '#support'].includes(window.location.hash) || window.location.hash.startsWith('#product/')
          ? ''
          : window.location.hash
        : page === 'product'
          ? productHash(productId ?? '')
          : PAGE_HASH[page]
    try {
      window.history.replaceState(null, '', window.location.pathname + writeState(state, page === 'kiezen') + hash)
    } catch {
      // file:// can block this, thats fine
    }
    document.documentElement.lang = lang
    const titles: Record<Page, string> = {
      home: 'Atelier NooMaa',
      kiezen: `${PRODUCT_NAME[lang]} · Atelier NooMaa`,
      kopen: lang === 'en' ? 'Shop sofas · Atelier NooMaa' : 'Banken kopen · Atelier NooMaa',
      huren: lang === 'en' ? 'Rent a sofa · Atelier NooMaa' : 'Bank huren · Atelier NooMaa',
      accessoires: 'Accessoires · Atelier NooMaa',
      verlanglijst: 'Verlanglijst · Atelier NooMaa',
      product: 'Product · Atelier NooMaa',
      onderhoud: lang === 'en' ? 'Sofa maintenance · Atelier NooMaa' : 'Bankonderhoud · Atelier NooMaa',
      support: lang === 'en' ? 'Customer support · Atelier NooMaa' : 'Klantenservice · Atelier NooMaa',
      mand: lang === 'en' ? 'Your basket · Atelier NooMaa' : 'Je winkelmand · Atelier NooMaa',
    }
    document.title = titles[page]
  }, [state, page, lang, productId])

  useEffect(() => {
    const onPop = () => {
      setPage(readPage(window.location))
      setProductId(readProduct(window.location))
      setState(readState(window.location.search))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const href = (to: Page, { anchor, config: patch, product }: GoOptions = {}) => {
    const next = patch ? { ...state, config: { ...state.config, ...patch } } : state
    const hash = to === 'home' ? (anchor ? `#${anchor}` : '') : to === 'product' ? productHash(product ?? '') : PAGE_HASH[to]
    return window.location.pathname + writeState(next, to === 'kiezen') + hash
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const { anchor, config: patch, product } = options
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scroll = (smooth: boolean) => {
      const target = anchor ? document.getElementById(anchor) : null
      if (target) target.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto' })
      else window.scrollTo({ top: 0 })
    }
    try {
      window.history.pushState(null, '', href(to, options))
    } catch {
      // same file:// thing
    }
    if (to === page && !patch && !product) return scroll(true)

    const update = () => {
      flushSync(() => {
        if (patch) setState((s) => ({ ...s, config: { ...s.config, ...patch } }))
        setPage(to)
        setProductId(to === 'product' ? product ?? null : null)
      })
      scroll(false)
    }
    if (to !== page && !calm && 'startViewTransition' in document) document.startViewTransition(update)
    else update()
  }

  const addToBasket = (c: Config) => {
    setBasket((b) => [...b, c])
    go('mand')
  }

  return (
    <WishlistProvider>
      <CartProvider>
        <RecentsProvider>
          <I18nContext.Provider value={{ lang, address }}>
            <NavContext.Provider value={{ page, go, href }}>
              <div data-huisstijl={style} className="min-h-dvh bg-paper text-ink">
                <FabricDefs hex={byId(COLORS, config.color).hex} />
                {page === 'home' && <TopBar />}
                <div className="z-40 lg:sticky lg:top-0" style={{ viewTransitionName: 'kop' }}>
                  <Header cartCount={basket.length} lang={lang} onLang={(l) => set({ lang: l })}
                    onBasket={() => go('mand')} />
                </div>
                {page === 'home' ? (
                  <Home onRoom={setRoom} />
                ) : page === 'kopen' ? (
                  <KopenPage onAdd={addToBasket} />
                ) : page === 'huren' ? (
                  <HurenPage />
                ) : page === 'accessoires' ? (
                  <Accessories />
                ) : page === 'verlanglijst' ? (
                  <Verlanglijst />
                ) : page === 'product' ? (
                  <ProductPage id={productId ?? ''} />
                ) : page === 'onderhoud' ? (
                  <MaintenancePage />
                ) : page === 'support' ? (
                  <SupportPage />
                ) : page === 'mand' ? (
                  <CartPage sofas={basket} onRemoveSofa={(index) => setBasket((items) => items.filter((_, itemIndex) => itemIndex !== index))} />
                ) : (
                  <Shop config={config} room={room} onChange={(c) => set({ config: c })} onAdd={addToBasket} />
                )}
              </div>
            </NavContext.Provider>
          </I18nContext.Provider>
        </RecentsProvider>
      </CartProvider>
    </WishlistProvider>
  )
}

function Shop({ config, room, onChange, onAdd }: {
  config: Config
  room: string
  onChange: (config: Config) => void
  onAdd: (config: Config) => void
}) {
  const { t, money } = useI18n()
  const update = (patch: Partial<Config>) => onChange({ ...config, ...patch })
  const add = () => onAdd(config)

  return (
    <>
      <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <div className="sticky top-0 z-20 h-[46svh] min-h-72 lg:top-16 lg:h-[calc(100svh-4rem)]">
          <Stage config={config} room={room} />
        </div>
        <div className="pb-24 lg:pb-0">
          <Intro />
          <Presets config={config} onPick={update} />
          <Steps config={config} update={update} />
          <Breakdown config={config} />
          <Summary config={config} onAdd={add} />
        </div>
      </main>
      <MobileBar config={config} onAdd={add} />
      <p className="sr-only" aria-live="polite">
        {t('prijs.totaal')} {money(totalPrice(config))}
      </p>
    </>
  )
}
