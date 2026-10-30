import { useEffect, useMemo, useState } from 'react'
import { ACCESSORY_CATEGORIES, accessories, toneHex } from '../../data/products'
import { useCart } from '../../lib/cart'
import { useI18n } from '../../lib/i18n'
import { useRecents } from '../../lib/recents'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import { HeartIcon } from '../Heart'
import { Link } from '../Link'
import { ProductCard } from './ProductCard'
import { RecentsBar } from './RecentsBar'
import { ItemPic } from '../ItemPic'

export function ProductPage({ id }: { id: string }) {
  const { t, pick, money } = useI18n()
  const { has, toggle } = useWishlist()
  const { add } = useCart()
  const { ids: recents, touch } = useRecents()
  const head = useReveal<HTMLDivElement>()
  const [added, setAdded] = useState(false)

  const product = accessories.find((p) => p.id === id) ?? null
  const category = product ? ACCESSORY_CATEGORIES.find((c) => c.id === product.category) : undefined

  useEffect(() => {
    if (product) touch(product.id)
  }, [product, touch])

  const recommendations = useMemo(() => {
    if (!product) return []
    const seen = new Set<string>([product.id])
    const list = []
    // recently viewed first, then same category, then the rest
    for (const rid of recents) {
      if (!seen.has(rid)) {
        const p = accessories.find((x) => x.id === rid)
        if (p) {
          seen.add(rid)
          list.push(p)
        }
      }
    }
    for (const p of accessories) {
      if (!seen.has(p.id) && p.category === product.category) {
        seen.add(p.id)
        list.push(p)
      }
    }
    for (const p of accessories) {
      if (!seen.has(p.id)) {
        seen.add(p.id)
        list.push(p)
      }
    }
    return list.slice(0, 6)
  }, [product, recents])

  if (!product) {
    return (
      <main>
        <section className="border-t border-line px-6 py-24 text-center lg:px-10">
          <p className="text-[1.1rem]">{t('product.nietGevonden')}</p>
          <Link to="accessoires" className="link mt-4 inline-block text-[15px] font-bold">
            {t('product.terug')} →
          </Link>
        </section>
      </main>
    )
  }

  const wished = has(product.id)

  const addToCart = () => {
    add(product.id)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <main>
      <section className="border-t border-line px-6 py-10 lg:px-10 lg:py-16">
        <Link to="accessoires" className="link text-[15px]">
          ← {t('product.terug')}
        </Link>
        <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-10">
          <div ref={head} className="reveal shrink-0">
            <div className="relative h-56 w-56 overflow-hidden rounded-lg sm:h-64 sm:w-64" style={{ background: toneHex(product.tone) }}>
              <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
              {product.part && <ItemPic line={product.part} className="absolute inset-[10%] h-[80%] w-[80%]" />}
              {product.nieuw && (
                <span className="absolute left-2 top-2 rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent shadow-sm">
                  {t('accessoires.nieuw')}
                </span>
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-ink-soft">{category ? pick(category.label) : ''}</p>
            <h1 className="heading mt-3 text-[clamp(2.6rem,4.5vw,4.2rem)]">{pick(product.name)}</h1>
            <p className="mt-4 max-w-[46ch] text-[1.15rem] leading-snug text-ink-soft">{pick(product.story)}</p>
            <p className="mt-6 text-[1.8rem] font-extrabold tabular-nums">{money(product.price)}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={addToCart} className="order max-w-[24rem]">
                <span>{added ? t('accessoires.toegevoegd') : t('prijs.mand')}</span>
                <span className="arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                onClick={() => toggle(product.id)}
                aria-pressed={wished}
                aria-label={wished ? t('accessoires.wish.weg') : t('accessoires.wish.voeg')}
                className={`inline-flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-full border transition hover:scale-105 ${
                  wished ? 'border-accent text-accent' : 'border-line text-ink'
                }`}
              >
                <HeartIcon filled={wished} className="h-6 w-6" />
              </button>
            </div>
            <p className="mt-4 text-[13px] text-ink-soft">{t('prijs.btw')}</p>
            <p className="mt-6 flex items-start gap-3 border-t border-line pt-5 text-[14px] leading-snug text-ink-soft">
              <span aria-hidden="true" className="mt-0.5 text-copper">→</span>
              {t('feit.levering.tekst')}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line px-6 py-12 lg:px-10 lg:py-16" aria-label={t('product.kenmerken')}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <dl className="grid grid-cols-2 gap-px border border-line bg-line">
              <div className="bg-paper p-5">
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-ink-soft">{t('product.materiaal')}</dt>
                <dd className="mt-1.5 text-[15px] font-bold">{pick(product.material)}</dd>
              </div>
              <div className="bg-paper p-5">
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-ink-soft">{t('product.afmetingen')}</dt>
                <dd className="mt-1.5 text-[15px] font-bold tabular-nums">{pick(product.size)}</dd>
              </div>
            </dl>
            <div className="mt-8">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-soft">{t('product.onderhoud')}</p>
              <p className="mt-1.5 text-[15px] leading-snug text-ink-soft">{pick(product.care)}</p>
            </div>
          </div>
          <div>
            <h2 className="heading text-[2rem]">{t('product.kenmerken')}</h2>
            <ul className="mt-5 space-y-3">
              {product.features.map((feature) => (
                <li key={pick(feature)} className="flex items-start gap-3 text-[15px]">
                  <span aria-hidden="true" className="mt-0.5 font-bold text-copper">—</span>
                  <span>{pick(feature)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {recommendations.length > 0 && (
        <section className="border-t border-line px-6 py-16 lg:px-10 lg:py-24">
          <h2 className="heading text-[clamp(2.2rem,3.6vw,3.4rem)]">{t('product.aanbevolen')}</h2>
          <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
            {recommendations.map((p) => (
              <li key={p.id} className="w-56 shrink-0 snap-start">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <RecentsBar />
    </main>
  )
}
