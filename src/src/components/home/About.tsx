import { useLayoutEffect, useRef, useState } from 'react'
import { PRESETS, PRODUCT_NAME, byId } from '../../data/sofa'
import { configCode } from '../../lib/config'
import { dimensions } from '../../lib/geometry'
import { useI18n } from '../../lib/i18n'
import { useReveal } from '../../lib/useReveal'
import type { Config } from '../../types'
import { Mark } from '../Brand'
import { TopDims } from '../Dimensions'
import { Placeholder } from '../Link'
import { SofaTop } from '../SofaTop'

const LOUNGE: Config = { ...byId(PRESETS, 'lounge').modules, material: 'basis', color: 'ink' }

export function About() {
  const { t } = useI18n()
  const text = useReveal<HTMLDivElement>()
  const sheet = useReveal<HTMLDivElement>(0.3)

  return (
    <section id="over-ons" aria-labelledby="over-titel" className="grid lg:grid-cols-2">
      <div className="on-dark flex flex-col justify-end bg-accent px-6 py-16 text-on-accent lg:px-12 lg:py-24">
        <div ref={text} className="reveal">
          <p className="text-[15px]">{t('nav.overons')}</p>
          <h2 id="over-titel" className="heading mt-3 max-w-[12ch] text-[clamp(2.9rem,5vw,5.4rem)] text-on-accent">
            {t('over.titel')}
          </h2>
          <p className="mt-7 max-w-[36ch] text-[1.15rem] leading-relaxed">{t('over.tekst')}</p>
          <Placeholder className="link link-light mt-9 inline-block text-[15px] font-bold">{t('over.link')} →</Placeholder>
        </div>
      </div>
      {/* watch the sheet, a fully clipped element never counts as visible */}
      <div ref={sheet} className="relative min-h-[26rem] border-b border-line bg-paper lg:min-h-[40rem] lg:border-b-0">
        <div className="wipe absolute inset-0">
          <PlanDrawing />
        </div>
      </div>
    </section>
  )
}

export const BOX = { cx: 6, cy: -22, w: 400, h: 270 }

function PlanDrawing() {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const d = dimensions(LOUNGE)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const bottom = size.w >= 640 ? 150 : 24
  const free = size.h - 24 - bottom
  const scale = Math.min(size.w / BOX.w, free / BOX.h)
  const vb = size.w > 0 && free > 0 ? {
    x: BOX.cx - size.w / scale / 2,
    y: BOX.cy - (24 + free / 2) / scale,
    w: size.w / scale,
    h: size.h / scale,
  } : null

  return (
    <div ref={ref} className="absolute inset-0">
      {vb && (
        <svg className="absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} aria-hidden="true" focusable="false">
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#grid-50)" />
          <SofaTop config={LOUNGE} />
          <TopDims config={LOUNGE} k={1 / scale} />
        </svg>
      )}
      <div className="absolute bottom-6 right-6 hidden w-[17rem] border border-ink bg-paper text-[12.5px] leading-snug sm:block">
        <div className="flex items-center gap-2 border-b border-ink px-3 py-2">
          <Mark className="h-5" />
          <span className="font-bold">Atelier NooMaa</span>
          <span className="ml-auto text-ink-soft">{t('podium.blad')} 2/2</span>
        </div>
        <p className="px-3 pt-2 font-bold">{t('over.blad')}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-3 pb-2 pt-1 tabular-nums">
          <dt className="text-ink-soft">{pick(PRODUCT_NAME)}</dt>
          <dd>{t('podium.bovenaanzicht')}</dd>
          <dt className="text-ink-soft">{t('podium.code')}</dt>
          <dd className="font-bold">{configCode(LOUNGE)}</dd>
          <dt className="text-ink-soft">{t('podium.maten')}</dt>
          <dd>{d.width} × {d.depth} × {d.height}</dd>
          <dt className="text-ink-soft">{t('over.ontwerp')}</dt>
          <dd>QIQOO</dd>
        </dl>
      </div>
    </div>
  )
}
