import { COLORS, MATERIALS, byId } from '../data/sofa'
import { CATALOG, type CatalogSofa } from '../data/catalogus'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import { totalPrice } from '../lib/pricing'
import { useReveal } from '../lib/useReveal'
import type { Config } from '../types'
import { FabricTones } from './FabricDefs'
import { Footer } from './home/Footer'
import { Link } from './Link'
import { SofaCutout } from './Render'
import { SofaFront } from './SofaFront'
import { DEFAULT_INTERIOR } from '../lib/config'

export function Winkel({ onAdd }: { onAdd: (config: Config) => void }) {
  const { lang } = useI18n()
  const copy =
    lang === 'en'
      ? { title: 'Our sofas', sub: 'Pick a sofa as it is, or use it as a starting point and make it yours.' }
      : { title: 'Onze banken', sub: 'Kies een bank zoals hij is, of gebruik hem als start en maak hem helemaal van u.' }

  return (
    <>
      {/* kleuren voor alle kaarten */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          {COLORS.map((c) => (
            <FabricTones key={c.id} id={`fab-${c.id}`} hex={c.hex} />
          ))}
        </defs>
      </svg>
      <main>
        <section aria-labelledby="winkel-titel" className="px-6 py-16 lg:px-10 lg:py-24">
          <h1 id="winkel-titel" className="heading text-[clamp(2.7rem,4.6vw,4.8rem)]">{copy.title}</h1>
          <p className="mt-4 max-w-[38ch] text-[1.15rem] leading-snug text-ink-soft">{copy.sub}</p>
          <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {CATALOG.map((sofa, i) => (
              <li key={sofa.id}>
                <SofaCard sofa={sofa} delay={(i % 3) * 120} onAdd={onAdd} />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}

function SofaCard({ sofa, delay, onAdd }: { sofa: CatalogSofa; delay: number; onAdd: (config: Config) => void }) {
  const { lang, pick, money } = useI18n()
  const ref = useReveal<HTMLDivElement>(0.15)
  const { config } = sofa
  const material = byId(MATERIALS, config.material)
  const color = byId(COLORS, config.color)
  const cm = dimensions(config).width

  const text =
    lang === 'en'
      ? { customize: 'Customise in the configurator', add: 'Add to basket', wide: `${cm} cm wide` }
      : { customize: 'Aanpassen in de configurator', add: 'In winkelmand', wide: `${cm} cm breed` }

  return (
    <div ref={ref} className="reveal" style={{ transitionDelay: `${delay}ms` }}>
      <Link to="kiezen" config={config} className="group block">
        <span className="arch block aspect-[4/5] overflow-hidden" style={{ background: sofa.wall }}>
          <span className="block h-full w-full p-4 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
            <SofaCutout interior={DEFAULT_INTERIOR} config={config} aspect={4 / 5}
              fallback={
                <svg viewBox="-166 -308 332 415" className="block h-full w-full" aria-hidden="true" focusable="false">
                  <rect x={-400} y={0} width={800} height={300} fill={sofa.floor} />
                  <SofaFront config={config} mode="room" tone={`fab-${config.color}`} />
                </svg>
              } />
          </span>
        </span>
        <span className="mt-5 flex items-baseline justify-between gap-4">
          <span className="heading text-[2.5rem]">{pick(sofa.name)}</span>
          <span className="font-bold tabular-nums">{money(totalPrice(config))}</span>
        </span>
        <span className="mt-1.5 block text-[15px] text-ink-soft">{pick(sofa.tagline)}</span>
        <span className="mt-1 block text-[14px] text-ink-soft">
          {pick(material.label)} · {pick(color.label)} · {text.wide}
        </span>
      </Link>
      <div className="mt-4 flex flex-col gap-3">
        <Link to="kiezen" config={config} className="order">
          <span className="flex items-center gap-3">
            {text.customize}
            <span className="arrow" aria-hidden="true">→</span>
          </span>
        </Link>
        <button type="button" onClick={() => onAdd(config)} className="link self-start text-[15px]">
          {text.add}
        </button>
      </div>
    </div>
  )
}
