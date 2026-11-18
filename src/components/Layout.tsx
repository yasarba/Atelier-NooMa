import type { ReactNode } from 'react'
import { useBasket } from '../hooks/useBasket'
import { usePage, usePageState, type Page } from '../lib/route'
import { CartDialog } from './Basket'
import Header from './Header'
import { Footer } from './home/Footer'

// these pages bring their own entrance, the rest fade in
const PAGES_WITH_OWN_ENTRANCE: Page[] = ['home', 'configurator', 'shop', 'story', 'parts']
// the shop pages have their own footer (or none)
const PAGES_WITHOUT_FOOTER: Page[] = ['home', 'configurator', 'part', 'checkout']

export default function Layout({ children }: { children: ReactNode }) {
  const page = usePage()
  const { lang, update } = usePageState()
  const basket = useBasket()

  // the bag button scrolls the cart page to the top instead of opening the dialog
  const openBasket = () => {
    if (page === 'cart') window.scrollTo({ top: 0 })
    else basket.openDialog()
  }

  return (
    <>
      <Header
        cartCount={basket.items.length}
        lang={lang}
        onLang={(newLang) => update({ lang: newLang })}
        onBasket={openBasket}
      />

      <div key={page} className={PAGES_WITH_OWN_ENTRANCE.includes(page) ? 'contents' : 'page-in'}>
        {children}
        {!PAGES_WITHOUT_FOOTER.includes(page) && <Footer />}
      </div>

      <CartDialog />
    </>
  )
}
