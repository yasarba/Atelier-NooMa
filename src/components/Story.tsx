import { PRODUCT_NAME } from '../data/sofa'
import { useI18n } from '../lib/i18n'
import { useArrived } from '../lib/useArrived'
import { useReveal } from '../lib/useReveal'
import type { Config } from '../types'
import { Mark } from './Brand'
import { RoomArch } from './Render'
import { Rise } from './Rise'

// 3 seats is too wide for a standing arch, the arms got cut off
const ROOM: Config = { seats: 2, left: 'arm', right: 'arm', stool: true, material: 'comfort', color: 'ivoor' }

export function StoryPage() {
  const { t, pick } = useI18n()
  const arrived = useArrived()
  const maker = useReveal<HTMLDivElement>()
  const quote = useReveal<HTMLQuoteElement>()
  const work = useReveal<HTMLHeadingElement>()

  return (
    <main>
      <section aria-labelledby="verhaal-titel"
        className="grid gap-10 px-6 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16 lg:px-10 lg:pb-24 lg:pt-14">
        <div data-klaar={arrived || undefined}>
          <h1 id="verhaal-titel" className="heading text-[clamp(3.6rem,11vw,8rem)]"><Rise text={t('verhaal.titel')} /></h1>
          <p className="rise-next mt-6 max-w-[34ch] text-[1.25rem] leading-snug lg:text-[1.45rem]">{t('verhaal.lead')}</p>
        </div>
        {/* on desktop as high as the screen minus header and padding, so the title is in view on a wide low screen too */}
        <RoomArch config={ROOM} label={t('verhaal.beeld', { naam: pick(PRODUCT_NAME) })}
          className="aspect-[4/5] w-full lg:aspect-auto lg:h-[calc(100svh-10.5rem)] lg:min-h-[28rem]" />
      </section>

      {/* sand, not dark: in neutraal the accent is the same black as the footer right under it */}
      <section aria-labelledby="annemarie" className="grid bg-surface lg:grid-cols-2">
        <div className="flex items-end px-6 pt-16 lg:px-12 lg:py-24">
          {/* the mark until annemarie oks a photo of herself */}
          <div aria-hidden="true"
            className="arch grid aspect-[4/5] w-full max-w-[17rem] place-items-center bg-accent text-on-accent sm:max-w-[22rem] lg:max-w-[30rem]">
            <Mark className="h-24 lg:h-32" />
          </div>
        </div>
        {/* the quote has its own trigger, on a phone its a long way under her name */}
        <div className="flex flex-col justify-center px-6 pb-16 pt-10 lg:px-12 lg:py-24">
          <div ref={maker}>
            <p className="rise-next text-[15px] text-ink-soft" style={{ animationDelay: '150ms' }}>{t('verhaal.rol')}</p>
            {/* each word is one block, so it never breaks at the hyphen (Hogeboom- on its own line looked broken) */}
            <h2 id="annemarie" className="heading mt-3 text-[clamp(2.5rem,4.8vw,5rem)]">
              <Rise text="Annemarie Hogeboom-Schop" delay={250} />
            </h2>
            <p className="rise-next mt-7 max-w-[50ch] text-[1.15rem] leading-relaxed">{t('verhaal.annemarie')}</p>
          </div>
          <blockquote ref={quote} className="mt-12">
            <p className="heading max-w-[18ch] text-[clamp(2.1rem,3.4vw,3.4rem)] leading-[1.02]">
              <Rise text={`“${t('verhaal.citaat')}”`} />
            </p>
          </blockquote>
        </div>
      </section>

      <section aria-labelledby="werk-titel" className="px-6 py-16 lg:px-10 lg:py-24">
        <h2 ref={work} id="werk-titel" className="heading text-[clamp(2.7rem,4.6vw,4.8rem)]"><Rise text={t('werk.titel')} /></h2>
        {/* phone: the arches 4/5 wide, one left one right. desktop: the arch sets the row height */}
        <div className="mt-10 grid gap-3 lg:mt-14 lg:grid-cols-12">
          <Photo className="arch aspect-[4/5] w-4/5 lg:col-span-4 lg:w-auto" />
          <Photo className="aspect-[3/2] lg:col-span-8 lg:aspect-auto" />
          <Photo className="aspect-[3/2] lg:col-span-8 lg:aspect-auto" />
          <Photo className="arch aspect-[4/5] w-4/5 justify-self-end lg:col-span-4 lg:w-auto lg:justify-self-auto" />
        </div>
      </section>
    </main>
  )
}

// just the sand shape until annemarie oks photos of her work, then pass src and alt.
// absolute so the photo itself never makes the row taller
function Photo({ src, alt = '', className }: { src?: string; alt?: string; className: string }) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} aria-hidden={!src || undefined} className={`reveal relative overflow-hidden bg-surface ${className}`}>
      {src && <img src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
    </div>
  )
}
