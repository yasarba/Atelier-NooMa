import { useState } from 'react'
import { toneHex, type Accessory } from '../../data/products'
import { useCart } from '../../lib/cart'
import { useI18n } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import { HeartIcon } from '../Heart'
import { Link } from '../Link'

export function ProductCard({ product, delay = 0 }: { product: Accessory; delay?: number }) {
  const { t, pick, money } = useI18n()
  const { has, toggle } = useWishlist()
  const { add, cart } = useCart()
  const ref = useReveal<HTMLElement>(0.15)
  const [added, setAdded] = useState(false)

  const wished = has(product.id)
  const inCart = (cart[product.id] ?? 0) > 0

  const addToCart = () => {
    add(product.id)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article ref={ref} className="reveal relative" style={{ transitionDelay: `${delay}ms` }}>
      <Link to="product" product={product.id} className="group block">
        <span className="arch relative block aspect-[4/5] overflow-hidden" style={{ background: toneHex(product.tone) }}>
          <span className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
          {product.nieuw && (
            <span className="absolute left-3 top-3 rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-accent shadow-sm">
              {t('accessoires.nieuw')}
            </span>
          )}
        </span>
        <span className="mt-5 flex items-baseline justify-between gap-4">
          <span className="min-w-0">
            <span className="heading block text-[1.5rem]">{pick(product.name)}</span>
            <span className="mt-1 block text-[14px] leading-snug text-ink-soft">{pick(product.description)}</span>
          </span>
          <span className="shrink-0 font-bold tabular-nums">{money(product.price)}</span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={wished}
        aria-label={wished ? t('accessoires.wish.weg') : t('accessoires.wish.voeg')}
        className={`absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition hover:scale-110 ${
          wished ? 'border-accent bg-paper text-accent' : 'border-line bg-paper text-ink'
        }`}
      >
        <HeartIcon filled={wished} className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={addToCart}
        className={`mt-4 w-full border py-2.5 text-[14px] font-bold transition ${
          added || inCart ? 'border-accent bg-accent text-on-accent' : 'border-ink text-ink hover:bg-ink hover:text-paper'
        }`}
      >
        {added ? `✓ ${t('accessoires.toegevoegd')}` : `${inCart ? '' : '+ '}${t('accessoires.inMand')}`}
      </button>
    </article>
  )
}
