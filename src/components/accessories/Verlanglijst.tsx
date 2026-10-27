import { accessories, toneHex } from '../../data/products'
import { useI18n } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import { HeartIcon } from '../Heart'
import { Link } from '../Link'

export function Verlanglijst() {
  const { t, pick, money } = useI18n()
  const { ids, toggle, clear } = useWishlist()
  const head = useReveal<HTMLDivElement>()
  const items = accessories.filter((p) => ids.includes(p.id))

  return (
    <main>
      <section className="border-t border-line px-6 py-16 lg:px-10 lg:py-24">
        <div ref={head} className="reveal">
          <p className="text-[15px] text-ink-soft">{t('verlanglijst.soort')}</p>
          <h1 className="heading mt-3 text-[clamp(3rem,5vw,5.6rem)]">{t('verlanglijst.titel')}</h1>
          <p className="mt-5 max-w-[42ch] text-[1.15rem] leading-snug text-ink-soft">{t('verlanglijst.intro')}</p>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 max-w-[30rem]">
            <p className="text-[1.1rem] font-bold">{t('verlanglijst.leeg')}</p>
            <p className="mt-2 text-ink-soft">{t('verlanglijst.leegTekst')}</p>
            <Link to="accessoires" className="order mt-8 max-w-[23rem]">
              <span>{t('verlanglijst.terug')}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {items.map((p) => (
                <li key={p.id} className="flex items-center gap-5 py-5">
                  <span className="arch h-20 w-16 shrink-0 border border-line" style={{ background: toneHex(p.tone) }} />
                  <div className="min-w-0 flex-1">
                    <p className="heading text-[1.4rem]">{pick(p.name)}</p>
                    <p className="mt-0.5 text-[14px] text-ink-soft">{pick(p.description)}</p>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums">{money(p.price)}</span>
                  <button
                    type="button"
                    onClick={() => toggle(p.id)}
                    aria-label={t('verlanglijst.verwijder')}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-accent transition hover:border-accent"
                  >
                    <HeartIcon filled className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <button type="button" onClick={clear} className="link text-[14px] text-ink-soft hover:text-ink">
                {t('verlanglijst.wis')}
              </button>
              <Link to="accessoires" className="link text-[15px] font-bold">
                {t('verlanglijst.terug')} →
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
