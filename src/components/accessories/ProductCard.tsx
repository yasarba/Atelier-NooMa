import { useState } from 'react'
import type { Accessory } from '../../data/products'
import { useCart } from '../../lib/cart'
import { useI18n } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import type { Config } from '../../types'
import { HeartIcon } from '../Heart'
import { Link } from '../Link'
import { ItemPic } from '../ItemPic'
import { SofaCutout } from '../Render'
import { Thumb } from '../SofaFront'

export function ProductCard({ product, delay = 0, alwaysShowAction = false, compact = false }: { product: Accessory; delay?: number; alwaysShowAction?: boolean; compact?: boolean }) {
  const { t, pick, money } = useI18n()
  const { has, toggle } = useWishlist()
  const { add, cart } = useCart()
  const ref = useReveal<HTMLElement>(0.15)
  const [added, setAdded] = useState(false)

  const wished = has(product.id)
  const inCart = (cart[product.id] ?? 0) > 0

  // Use the real part render when this card represents a bankonderdeel.
  const sofaConfig: Config = { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'basis', color: product.tone }

  const addToCart = () => {
    add(product.id)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article ref={ref} className={`reveal group relative ${compact ? 'flex h-full flex-col' : ''}`} style={{ transitionDelay: `${delay}ms` }}>
      <div className="relative">
        <Link to="product" product={product.id} className="block" aria-label={pick(product.name)}>
          <div className={`arch relative block ${compact ? 'aspect-[4/3]' : 'aspect-[5/5]'} overflow-hidden`} style={{ background: '#e9e1d3' }}>
            {product.part ? (
              <ItemPic line={product.part} className="absolute inset-[10%] h-[80%] w-[80%]" />
            ) : (
              <SofaCutout interior="jaren2020" config={sofaConfig} aspect={compact ? 4 / 3 : 1} fallback={<Thumb config={sofaConfig} />} />
            )}
            <span className="grain pointer-events-none absolute inset-1" aria-hidden="true" />
          </div>
        </Link>

        {product.nieuw && (
          <span className="absolute left-3 top-3 z-10 inline-flex h-11 items-center rounded-full border border-line bg-paper px-4 text-[11px] font-bold uppercase tracking-wider text-accent shadow-sm">
            {t('accessoires.nieuw')}
          </span>
        )}

        <button
          type="button"
          onClick={addToCart}
          className={`absolute inset-x-3 bottom-3 z-10 border py-2 text-[14px] font-bold shadow-sm transition-all duration-200 ${alwaysShowAction ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100'} ${
            added || inCart ? 'border-accent bg-accent text-on-accent' : 'border-ink bg-paper text-ink'
          }`}
        >
          {added ? `✓ ${t('accessoires.toegevoegd')}` : inCart ? `✓ ${t('accessoires.inMand')}` : t('accessoires.koop')}
        </button>
      </div>

      <Link to="product" product={product.id} className={`flex items-baseline justify-between gap-3 ${compact ? 'mt-0 min-h-28 flex-1 px-3 pt-3' : 'mt-3'}`}>
        <span className="min-w-0">
          <span className="heading block text-[1.5rem]">{pick(product.name)}</span>
          <span className="mt-1 block text-[12px] leading-snug text-ink-soft">{pick(product.description)}</span>
        </span>
        <span className="shrink-0 font-bold tabular-nums">{money(product.price)}</span>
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
    </article>
  )
}
