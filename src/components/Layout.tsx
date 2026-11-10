import type { ReactNode } from 'react'
import { useNav } from '../lib/route'
import type { BasketItem } from '../lib/shop'
import type { Lang } from '../types'
import { CartDialog } from './Basket'
import Header from './Header'
import { Footer } from './home/Footer'

// these pages bring their own entrance, the rest fade in
const NO_FADE = ['home', 'kiezen', 'kopen', 'verhaal', 'onderdelen']
// the shop pages have their own footer (or none)
const NO_FOOTER = ['home', 'kiezen', 'onderdeel', 'afrekenen']

export default function Layout({ children, lang, onLang, cartCount, items, expired, basketOpen, onOpenBasket, onCloseBasket, onRemove }: {
  children: ReactNode
  lang: Lang
  onLang: (lang: Lang) => void
  cartCount: number
  items: BasketItem[]
  expired: boolean
  basketOpen: boolean
  onOpenBasket: () => void
  onCloseBasket: () => void
  onRemove: (ids: string[]) => void
}) {
  const { page } = useNav()

  // the bag button scrolls the bag page to the top instead of opening the dialog
  const onBasket = () => {
    if (page === 'mand') window.scrollTo({ top: 0 })
    else onOpenBasket()
  }

  return (
    <>
      <Header cartCount={cartCount} lang={lang} onLang={onLang} onBasket={onBasket} />

      <div key={page} className={NO_FADE.includes(page) ? 'contents' : 'page-in'}>
        {children}
        {!NO_FOOTER.includes(page) && <Footer />}
      </div>

      <CartDialog open={basketOpen} items={items} expired={expired}
        onClose={onCloseBasket} onRemove={onRemove} />
    </>
  )
}
