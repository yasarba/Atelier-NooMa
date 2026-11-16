import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { matchPath, Navigate, Route, Routes, useLocation, useParams, useSearchParams, type Params } from 'react-router'
import { CartPage } from './components/Cart'
import { CatalogPage, SofaPage } from './components/Catalog'
import { Checkout, noDetails, type CheckoutDetails } from './components/Checkout'
import { CollectiesPage } from './components/Collecties'
import { ConfiguratorPage } from './components/Configurator'
import { ContactPage } from './components/Contact'
import { FabricDefs } from './components/FabricDefs'
import { GiftPage } from './components/Gift'
import { Home } from './components/home/Home'
import Layout from './components/Layout'
import { Invoice, OrderStatus, Orders, Wishlist } from './components/OrderPages'
import { ItemPage, PartsPage } from './components/Parts'
import { RentPage } from './components/Rent'
import { StoryPage } from './components/Story'
import { NotFoundPage } from './pages/NotFoundPage'
import { SupportPage } from './components/Support'
import { CATALOG, COLORS, ITEMS, PRODUCT_NAME, byId } from './data/sofa'
import { useBasket } from './hooks/useBasket'
import { accentFrom } from './lib/color'
import { DEFAULT_INTERIOR, DESIGN_KEYS, type Address, type HouseStyle } from './lib/config'
import { I18nContext, text, type Key } from './lib/i18n'
import { PATHS, useNav, usePage, usePageState, type Page } from './lib/route'
import { nextOrderId, saveOrder } from './lib/shop'
import type { Config, Lang, Line } from './types'

const ModelPage = lazy(() => import('./components/Model3D').then((module) => ({ default: module.ModelPage })))

// same hexes as neutraal in index.css
const NEUTRAAL = { paper: '#f4f0ea', surface: '#e9e3da', ink: '#1f1c19' }
const NEUTRAAL_STYLES: HouseStyle[] = ['neutraal', 'roest', 'blauw', 'olijf']
const RENT_MONTHS = 12

export default function App() {
  const page = usePage()
  const location = useLocation()
  const { config, style, lang, address, renting, update } = usePageState()
  const { go } = useNav()
  const basket = useBasket()
  const i18n = useMemo(() => ({ lang, address }), [lang, address])
  const [checkout, setCheckout] = useState(noDetails)
  // lives here so home and configurator show the same room
  const [room, setRoom] = useState(DEFAULT_INTERIOR)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // no dialog on the basket page, the new line shows up there
  const addToBasket = (line: Line) => basket.add(line, { showDialog: page !== 'mand' })

  // test payment only, mollie comes with laravel
  const pay = (details: CheckoutDetails) => {
    const id = nextOrderId()
    saveOrder({ id, paidAt: Date.now(), items: basket.items.map((item) => item.line), ...details })
    basket.empty()
    setCheckout(noDetails())
    go('bestelling', { order: id })
  }

  // sofa colour as accent only in the configurator, the header keeps the house one
  const accent = NEUTRAAL_STYLES.includes(style)
    ? ({ '--accent': accentFrom(byId(COLORS, config.color).hex, NEUTRAAL) } as CSSProperties)
    : undefined

  const urlParams = matchPath(PATHS[page], location.pathname)?.params ?? {}

  return (
    <I18nContext.Provider value={i18n}>
      <title>{pageTitle(page, urlParams, lang, address)}</title>
      <div data-huisstijl={style} className="min-h-dvh bg-paper text-ink">
        <FabricDefs hex={byId(COLORS, config.color).hex} />
        <Layout
          lang={lang}
          onLang={(newLang) => update({ lang: newLang })}
          cartCount={basket.items.length}
          items={basket.items}
          expired={basket.expired}
          basketOpen={basket.open}
          onOpenBasket={() => basket.setOpen(true)}
          onCloseBasket={() => basket.setOpen(false)}
          onRemove={basket.remove}
        >
          <Routes>
            <Route path={PATHS.home} element={<Home onRoom={setRoom} />} />
            <Route path={PATHS.kiezen} element={
              <div style={accent} className="contents">
                <ConfiguratorRoute config={config} room={room} renting={renting}
                  onChange={(newConfig) => update({ config: newConfig })} onAdd={addToBasket} onRent={() => go('huren')} />
              </div>
            } />
            <Route path={PATHS.kopen} element={<CatalogPage onAdd={addToBasket} />} />
            <Route path={PATHS.collecties} element={<CollectiesPage />} />
            <Route path={PATHS.cadeaubon} element={<GiftPage onAdd={addToBasket} />} />
            <Route path={PATHS.bank} element={<SofaRoute onAdd={addToBasket} />} />
            <Route path={PATHS.huren} element={<RentPage />} />
            <Route path={PATHS.zakelijk} element={<RentPage />} />
            <Route path={PATHS.service} element={<SupportPage color={config.color} />} />
            <Route path={PATHS.contact} element={<ContactPage />} />
            <Route path={PATHS.mand} element={
              <CartPage items={basket.items} expired={basket.expired} config={config} onAdd={addToBasket} onRemove={basket.remove} />
            } />
            <Route path={PATHS.afrekenen} element={
              <Checkout items={basket.items} expired={basket.expired} details={checkout} onDetails={setCheckout}
                onPaid={pay} onBasket={() => go('mand')} />
            } />
            <Route path={PATHS.bestelling} element={<OrderRoute />} />
            <Route path={PATHS.bestellingen} element={<Orders />} />
            <Route path={PATHS.factuur} element={<InvoiceRoute />} />
            <Route path={PATHS.verlanglijst} element={<Wishlist onAdd={addToBasket} />} />
            <Route path={PATHS.onderdelen} element={<PartsPage />} />
            <Route path={PATHS.onderdeel} element={<PartRoute config={config} onAdd={addToBasket} />} />
            <Route path={PATHS['3d']} element={
              <Suspense fallback={<ModelLoading label={text(lang, address, 'model.laden')} />}>
                <ModelPage />
              </Suspense>
            } />
            <Route path={PATHS.verhaal} element={<StoryPage />} />
            <Route path={PATHS.onbekend} element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </div>
    </I18nContext.Provider>
  )
}

// fills in the design so the url shares the sofa
function ConfiguratorRoute({ config, room, renting, onChange, onAdd, onRent }: {
  config: Config
  room: string
  renting: boolean
  onChange: (config: Config) => void
  onAdd: (line: Line) => void
  onRent: () => void
}) {
  const [params] = useSearchParams()
  const { target } = useNav()
  const hasFullDesign = DESIGN_KEYS.every((key) => params.has(key))

  return (
    <>
      {!hasFullDesign && <Navigate replace to={target('kiezen', { rent: renting })} />}
      <ConfiguratorPage config={config} room={room} onChange={onChange} onAdd={onAdd}
        renting={renting ? { months: RENT_MONTHS, onRent } : undefined} />
    </>
  )
}

// the keys remount a page when only the id in the url changes
function SofaRoute({ onAdd }: { onAdd: (line: Line) => void }) {
  const { item = null } = useParams()
  return <SofaPage key={item ?? 'default'} id={item} onAdd={onAdd} />
}

function PartRoute({ config, onAdd }: { config: Config; onAdd: (line: Line) => void }) {
  const part = useParams()['*'] || null
  return <ItemPage key={part} id={part} config={config} onAdd={onAdd} />
}

function OrderRoute() {
  const { order = null } = useParams()
  return <OrderStatus key={order} id={order} />
}

function InvoiceRoute() {
  const { order = null } = useParams()
  return <Invoice key={order} id={order} />
}

function pageTitle(page: Page, urlParams: Params, lang: Lang, address: Address) {
  const say = (key: Key, vars?: Record<string, string>) => text(lang, address, key, vars)
  const order = urlParams.order ?? ''
  const partId = urlParams['*']?.split('/')[0]
  const sofa = CATALOG.find((catalogSofa) => catalogSofa.id === urlParams.item)
  const part = ITEMS.find((catalogPart) => catalogPart.id === partId)

  const titles: Partial<Record<Page, string>> = {
    kiezen: PRODUCT_NAME[lang],
    kopen: say('shop.titel'),
    collecties: say('col.titel'),
    cadeaubon: say('bon.titel'),
    bank: sofa?.label[lang] ?? say('shop.titel'),
    huren: say('nav.huren'),
    service: say('serv.titel'),
    contact: say('contact.titel'),
    mand: say('mand.pagina'),
    afrekenen: say('mand.afrekenen'),
    bestelling: say('best.nummer', { nr: order }),
    bestellingen: say('best.lijst'),
    factuur: `${say('best.factuur')} ${order}`,
    zakelijk: say('balk.zakelijk'),
    verhaal: say('verhaal.titel'),
    verlanglijst: say('wens.titel'),
    onderdelen: say('los.titel'),
    onderdeel: part?.label[lang] ?? say('los.titel'),
    '3d': say('nav.model'),
    onbekend: say('nietgevonden.titel'),
  }
  const title = titles[page]
  return title ? `${title} · Atelier NooMaa` : 'Atelier NooMaa'
}

function ModelLoading({ label }: { label: string }) {
  return (
    <main className="grid min-h-[calc(100dvh-var(--kop))] place-items-center bg-surface px-6" aria-busy="true">
      <p role="status" className="animate-pulse bg-paper px-4 py-2 text-[14px] font-bold">{label}</p>
    </main>
  )
}
