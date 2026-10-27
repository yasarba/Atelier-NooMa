import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Header, TopBar } from './components/Chrome'
import { Breakdown, Intro, Presets, Steps } from './components/Configurator'
import { FabricDefs } from './components/FabricDefs'
import { Home } from './components/home/Home'
import { HurenPage, KopenPage } from './components/ShopPages'
import { MaintenancePage, SupportPage } from './components/ServicePages'
import { CartDialog, MobileBar, Summary } from './components/Price'
import { Stage } from './components/Stage'
import { COLORS, PRODUCT_NAME, byId } from './data/sofa'
import { DEFAULT_INTERIOR, readState, writeState, type PageState } from './lib/config'
import { I18nContext, useI18n } from './lib/i18n'
import { totalPrice } from './lib/pricing'
import { NavContext, readPage, type GoOptions, type Page } from './lib/route'
import type { Config } from './types'

export default function App() {
  const [state, setState] = useState<PageState>(() => readState(window.location.search))
  const [page, setPage] = useState<Page>(() => readPage(window.location))
  const [basket, setBasket] = useState<Config[]>([])
  const [basketOpen, setBasketOpen] = useState(false)
  // so the configurator opens in the same room the homepage was showing
  const [room, setRoom] = useState(DEFAULT_INTERIOR)
  const { config, style, lang, address } = state
  const set = (patch: Partial<PageState>) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    // choices live in the url so u can share a design as a link
    const pageHashes: Partial<Record<Page, string>> = { kiezen: '#kiezen', kopen: '#kopen', huren: '#huren', onderhoud: '#onderhoud', support: '#support' }
    const hash = pageHashes[page] ?? (Object.values(pageHashes).includes(window.location.hash) ? '' : window.location.hash)
    try {
      window.history.replaceState(null, '', window.location.pathname + writeState(state, page === 'kiezen') + hash)
    } catch {
      // file:// can block this, thats fine
    }
    document.documentElement.lang = lang
    document.title = page === 'kiezen' ? `${PRODUCT_NAME[lang]} · Atelier NooMaa`
      : page === 'kopen' ? (lang === 'en' ? 'Shop sofas · Atelier NooMaa' : 'Banken kopen · Atelier NooMaa')
      : page === 'huren' ? (lang === 'en' ? 'Rent a sofa · Atelier NooMaa' : 'Bank huren · Atelier NooMaa')
        : page === 'onderhoud' ? (lang === 'en' ? 'Sofa maintenance · Atelier NooMaa' : 'Bankonderhoud · Atelier NooMaa')
          : page === 'support' ? (lang === 'en' ? 'Customer support · Atelier NooMaa' : 'Klantenservice · Atelier NooMaa')
          : 'Atelier NooMaa'
  }, [state, page, lang])

  useEffect(() => {
    const onPop = () => {
      setPage(readPage(window.location))
      setState(readState(window.location.search))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const href = (to: Page, { anchor, config: patch }: GoOptions = {}) => {
    const next = patch ? { ...state, config: { ...state.config, ...patch } } : state
    const pageHashes: Partial<Record<Page, string>> = { kiezen: '#kiezen', kopen: '#kopen', huren: '#huren', onderhoud: '#onderhoud', support: '#support' }
    const hash = pageHashes[to] ?? (anchor ? `#${anchor}` : '')
    return window.location.pathname + writeState(next, to === 'kiezen') + hash
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const { anchor, config: patch } = options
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
    if (to === page && !patch) return scroll(true)

    const update = () => {
      flushSync(() => {
        if (patch) setState((s) => ({ ...s, config: { ...s.config, ...patch } }))
        setPage(to)
      })
      scroll(false)
    }
    if (to !== page && !calm && 'startViewTransition' in document) document.startViewTransition(update)
    else update()
  }

  const addToBasket = (c: Config) => {
    setBasket((b) => [...b, c])
    setBasketOpen(true)
  }

  return (
    <I18nContext.Provider value={{ lang, address }}>
      <NavContext.Provider value={{ page, go, href }}>
        <div data-huisstijl={style} className="min-h-dvh bg-paper text-ink">
          <FabricDefs hex={byId(COLORS, config.color).hex} />
          {page === 'home' && <TopBar />}
          <div className="z-40 lg:sticky lg:top-0" style={{ viewTransitionName: 'kop' }}>
            <Header cartCount={basket.length} lang={lang} onLang={(l) => set({ lang: l })}
              onBasket={() => (basket.length ? setBasketOpen(true) : go('kiezen'))} />
          </div>
          {page === 'home' ? (
            <Home onRoom={setRoom} />
          ) : page === 'kopen' ? (
            <KopenPage onAdd={addToBasket} />
          ) : page === 'huren' ? (
            <HurenPage />
          ) : page === 'onderhoud' ? (
            <MaintenancePage />
          ) : page === 'support' ? (
            <SupportPage />
          ) : (
            <Shop config={config} room={room} onChange={(c) => set({ config: c })} onAdd={addToBasket} />
          )}
          <CartDialog open={basketOpen} onClose={() => setBasketOpen(false)}
            config={basket.length ? basket[basket.length - 1] : config} />
        </div>
      </NavContext.Provider>
    </I18nContext.Provider>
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
