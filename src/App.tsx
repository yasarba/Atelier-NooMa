import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Route, Routes } from 'react-router'
import { CartPage } from './components/Cart'
import { ShopPage, SofaPage } from './components/Catalog'
import { CheckoutPage, noDetails } from './components/Checkout'
import { CollectionsPage } from './components/Collections'
import { ConfiguratorPage } from './components/Configurator'
import { ContactPage } from './components/Contact'
import { FabricDefs } from './components/FabricDefs'
import { GiftCardPage } from './components/Gift'
import { HomePage } from './components/home/Home'
import Layout from './components/Layout'
import { InvoicePage, OrderPage, OrdersPage, WishlistPage } from './components/OrderPages'
import { PageTitle } from './components/PageTitle'
import { PartPage, PartsPage } from './components/Parts'
import { RentPage } from './components/Rent'
import { StoryPage } from './components/Story'
import { SupportPage } from './components/Support'
import { COLORS, byId } from './data/sofa'
import { BasketProvider } from './hooks/useBasket'
import { DEFAULT_INTERIOR } from './lib/config'
import { I18nContext, useI18n } from './lib/i18n'
import { PATHS, usePageState } from './lib/route'
import { NotFoundPage } from './pages/NotFoundPage'

// three.js is big, so the 3d page only loads when someone opens it
const ModelPage = lazy(() => import('./components/Model3D').then((module) => ({ default: module.ModelPage })))

export default function App() {
  const { config, style, lang, address } = usePageState()
  const i18n = useMemo(() => ({ lang, address }), [lang, address])
  // lives here so home and configurator show the same room
  const [room, setRoom] = useState(DEFAULT_INTERIOR)
  // lives here so going back to the cart keeps what was typed at checkout
  const [checkoutDetails, setCheckoutDetails] = useState(noDetails)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <I18nContext value={i18n}>
      <BasketProvider>
        <div data-house-style={style} className="min-h-dvh bg-paper text-ink">
          <FabricDefs hex={byId(COLORS, config.color).hex} />
          <Layout>
            <Routes>
              <Route path={PATHS.home} element={<HomePage onRoom={setRoom} />} />
              <Route path={PATHS.configurator} element={<ConfiguratorPage room={room} />} />
              <Route path={PATHS.shop} element={<ShopPage />} />
              <Route path={PATHS.sofa} element={<SofaPage />} />
              <Route path={PATHS.collections} element={<CollectionsPage />} />
              <Route path={PATHS.giftCard} element={<GiftCardPage />} />
              <Route path={PATHS.parts} element={<PartsPage />} />
              <Route path={PATHS.part} element={<PartPage />} />
              <Route
                path={PATHS.model}
                element={
                  <Suspense fallback={<ModelLoading />}>
                    <ModelPage />
                  </Suspense>
                }
              />
              {/* renting is business only, so both addresses show the rent page */}
              <Route path={PATHS.rent} element={<RentPage />} />
              <Route path={PATHS.business} element={<RentPage />} />
              <Route path={PATHS.support} element={<SupportPage />} />
              <Route path={PATHS.contact} element={<ContactPage />} />
              <Route path={PATHS.story} element={<StoryPage />} />
              <Route path={PATHS.wishlist} element={<WishlistPage />} />
              <Route path={PATHS.cart} element={<CartPage />} />
              <Route
                path={PATHS.checkout}
                element={<CheckoutPage details={checkoutDetails} onDetails={setCheckoutDetails} />}
              />
              <Route path={PATHS.order} element={<OrderPage />} />
              <Route path={PATHS.orders} element={<OrdersPage />} />
              <Route path={PATHS.invoice} element={<InvoicePage />} />
              <Route path={PATHS.notFound} element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </div>
      </BasketProvider>
    </I18nContext>
  )
}

function ModelLoading() {
  const { t } = useI18n()
  return (
    <main
      className="grid min-h-[calc(100dvh-var(--header-height))] place-items-center bg-surface px-6"
      aria-busy="true"
    >
      <PageTitle name={t('nav.model')} />
      <p role="status" className="animate-pulse bg-paper px-4 py-2 text-[14px] font-bold">
        {t('model.loading')}
      </p>
    </main>
  )
}
