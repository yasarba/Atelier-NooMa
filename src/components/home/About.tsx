import { useLayoutEffect, useRef, useState } from 'react'
import { PRESETS, PRODUCT_NAME, byId } from '../../data/sofa'
import { configCode } from '../../lib/config'
import { measureSofa } from '../../lib/geometry'
import { useI18n } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import type { Config } from '../../types'
import { Mark } from '../Brand'
import { TopDimensions } from '../Dimensions'
import { Link } from '../Link'
import { Rise } from '../Rise'
import { SofaTop } from '../SofaTop'

const LOUNGE: Config = { ...byId(PRESETS, 'lounge').modules, material: 'basis', color: 'ink' }

export function About() {
  const { t } = useI18n()
  const text = useReveal<HTMLDivElement>()
  const sheet = useReveal<HTMLDivElement>(0.3)

  return (
    // sand like on verhaal (black ran into the footer)
    <section id="over-ons" aria-labelledby="over-titel" className="grid bg-surface lg:grid-cols-2">
      <div className="flex flex-col justify-end px-6 py-16 lg:px-12 lg:py-24">
        <div ref={text}>
          <p className="rise-next text-[15px] text-ink-soft" style={{ animationDelay: '150ms' }}>{t('nav.overons')}</p>
          <h2 id="over-titel" className="heading mt-3 max-w-[12ch] text-[clamp(2.9rem,5vw,5.4rem)]">
            <Rise text={t('over.titel')} delay={250} />
          </h2>
          <p className="rise-next mt-7 max-w-[52ch] text-[1.15rem] leading-relaxed">{t('over.tekst')}</p>
          <Link to="verhaal" className="rise-next link mt-9 inline-block text-[15px] font-bold">{t('over.link')} →</Link>
        </div>
      </div>
      {/* a clipped element never counts as visible */}
      <div ref={sheet} className="relative min-h-[26rem] lg:min-h-[40rem]">
        <div className="wipe absolute inset-0">
          <PlanDrawing />
        </div>
      </div>
    </section>
  )
}

export const BOX = { cx: 6, cy: -22, width: 400, height: 270 }

function PlanDrawing() {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const sofaSize = measureSofa(LOUNGE)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const bottom = size.width >= 640 ? 150 : 24
  const free = size.height - 24 - bottom
  const scale = Math.min(size.width / BOX.width, free / BOX.height)
  const viewBox = size.width > 0 && free > 0 ? {
    x: BOX.cx - size.width / scale / 2,
    y: BOX.cy - (24 + free / 2) / scale,
    width: size.width / scale,
    height: size.height / scale,
  } : null

  return (
    <div ref={ref} className="absolute inset-0">
      {viewBox && (
        <svg className="solid absolute inset-0 h-full w-full [--cut:var(--surface)]" viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`} aria-hidden="true" focusable="false">
          <SofaTop config={LOUNGE} />
          <TopDimensions config={LOUNGE} unitsPerPx={1 / scale} widthAndDepthOnly />
        </svg>
      )}
      <div className="absolute bottom-6 right-6 hidden w-[17rem] bg-paper text-[12.5px] leading-snug sm:block">
        <div className="flex items-center gap-2 bg-ink px-3 py-2 text-paper">
          <Mark className="h-5" />
          <span className="font-bold">Atelier NooMaa</span>
          <span className="ml-auto text-paper/75">{t('podium.blad')} 2/2</span>
        </div>
        <p className="px-3 pt-2 font-bold">{t('over.blad')}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-3 pb-2 pt-1 tabular-nums">
          <dt className="text-ink-soft">{pick(PRODUCT_NAME)}</dt>
          <dd>{t('podium.bovenaanzicht')}</dd>
          <dt className="text-ink-soft">{t('podium.code')}</dt>
          <dd className="font-bold">{configCode(LOUNGE)}</dd>
          <dt className="text-ink-soft">{t('podium.maten')}</dt>
          <dd>{sofaSize.width} × {sofaSize.depth} × {sofaSize.height}</dd>
          <dt className="text-ink-soft">{t('over.ontwerp')}</dt>
          <dd>QIQOO</dd>
        </dl>
      </div>
    </div>
  )
}
