import { accessories, toneHex } from '../../data/products'
import { CATALOG } from '../../data/catalogus'
import { dimensions } from '../../lib/geometry'
import { useI18n } from '../../lib/i18n'
import { totalPrice } from '../../lib/pricing'
import { useReveal } from '../../lib/useReveal'
import { useWishlist } from '../../lib/wishlist'
import { HeartIcon } from '../Heart'
import { ItemPic } from '../ItemPic'
import { Link } from '../Link'
import { SofaCutout } from '../Render'
import { Thumb } from '../SofaFront'

export function Verlanglijst() {
  const { t, lang, pick, money } = useI18n()
  const { ids, toggle, clear } = useWishlist()
  // Verdeel de bewaarde producten in banken en accessoires.
  const head = useReveal<HTMLDivElement>()
  const items = accessories.filter((p) => ids.includes(p.id))
  const sofas = CATALOG.filter((sofa) => ids.includes(sofa.id))

  return (
    <main>
      <section className="border-t border-line px-6 py-16 lg:px-10 lg:py-24">
        <div ref={head} className="reveal">
          <p className="text-[15px] text-ink-soft">{t('verlanglijst.soort')}</p>
          <h1 className="heading mt-3 text-[clamp(3rem,5vw,5.6rem)]">{t('verlanglijst.titel')}</h1>
          <p className="mt-5 max-w-[42ch] text-[1.15rem] leading-snug text-ink-soft">{t('verlanglijst.intro')}</p>
        </div>

        {/* Toestand voor een lege lijst */}
        {items.length === 0 && sofas.length === 0 ? (
          <div className="mt-12 max-w-[30rem]">
            <p className="text-[1.1rem] font-bold">{t('verlanglijst.leeg')}</p>
            <p className="mt-2 text-ink-soft">{t('verlanglijst.leegTekst')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="kopen" className="order max-w-[18rem]"><span>{lang === 'en' ? 'Browse sofas' : 'Bekijk banken'}</span><span className="arrow" aria-hidden="true">→</span></Link>
              <Link to="accessoires" className="order max-w-[18rem]"><span>{lang === 'en' ? 'Browse accessories' : 'Bekijk accessoires'}</span><span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </div>
        ) : (
          <>
            {/* Bewaarde banken */}
            {sofas.length > 0 && <section className="mt-10" aria-labelledby="wishlist-sofas-title">
              <h2 id="wishlist-sofas-title" className="heading mb-4 text-3xl">{lang === 'en' ? 'Sofas' : 'Banken'}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {sofas.map((sofa) => {
                  const size = dimensions(sofa.config)
                  return <li key={sofa.id} className="flex flex-wrap items-center gap-4 py-5 sm:flex-nowrap sm:gap-5">
                    <div className="arch flex h-24 w-24 shrink-0 items-center p-2 sm:h-28 sm:w-28" style={{ backgroundColor: sofa.wall }}><SofaCutout interior="jaren2020" config={sofa.config} aspect={1} fallback={<Thumb config={sofa.config} />} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="heading text-[1.4rem]">{pick(sofa.name)}</p>
                      <p className="mt-0.5 text-[14px] text-ink-soft">{pick(sofa.description)} · {size.width} × {size.depth} cm</p>
                      <Link to="kiezen" config={sofa.config} className="link mt-2 inline-block text-sm font-bold">{lang === 'en' ? 'Customize' : 'Aanpassen'} →</Link>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums">{money(totalPrice(sofa.config))}</span>
                    <button type="button" onClick={() => toggle(sofa.id)} aria-label={t('verlanglijst.verwijder')} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-accent transition hover:border-accent"><HeartIcon filled className="h-4 w-4" /></button>
                  </li>
                })}
              </ul>
            </section>}
            {/* Bewaarde accessoires */}
            {items.length > 0 && <section className="mt-10" aria-labelledby="wishlist-accessories-title">
              <h2 id="wishlist-accessories-title" className="heading mb-4 text-3xl">{lang === 'en' ? 'Accessories' : 'Accessoires'}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {items.map((p) => (
                  <li key={p.id} className="flex items-center gap-5 py-5">
                    <span className="arch relative h-20 w-16 shrink-0 overflow-hidden border border-line" style={{ background: toneHex(p.tone) }}>
                      {p.part && <ItemPic line={p.part} className="absolute inset-[8%] h-[84%] w-[84%]" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="heading text-[1.4rem]">{pick(p.name)}</p>
                      <p className="mt-0.5 text-[14px] text-ink-soft">{pick(p.description)}</p>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums">{money(p.price)}</span>
                    <button type="button" onClick={() => toggle(p.id)} aria-label={t('verlanglijst.verwijder')} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-accent transition hover:border-accent"><HeartIcon filled className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            </section>}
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
