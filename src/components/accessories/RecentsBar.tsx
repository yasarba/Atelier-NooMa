import { accessories } from '../../data/products'
import { useI18n } from '../../lib/i18n'
import { useRecents } from '../../lib/recents'
import { ProductCard } from './ProductCard'

export function RecentsBar() {
  const { t } = useI18n()
  const { ids } = useRecents()
  const items = accessories.filter((p) => ids.includes(p.id))
  if (items.length === 0) return null

  return (
    <section className="border-t border-line px-6 py-16 lg:px-10 lg:py-24" aria-label={t('recents.titel')}>
      <h2 className="heading text-[clamp(2.2rem,3.6vw,3.4rem)]">{t('recents.titel')}</h2>
      <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
        {items.map((p) => (
          <li key={p.id} className="w-56 shrink-0 snap-start">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}
