import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, ENDS, INTERIORS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR, configCode } from '../lib/config'
import { dimensions } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import type { Config } from '../types'
import { Mark } from './Brand'
import { FrontDims, TopDims } from './Dimensions'
import { Draai360, modelFor } from './Draai360' // NIEUW
import { RenderedSofa, useRender } from './Render'
import { RoomBack, RoomFront } from './Rooms'
import { SofaFront } from './SofaFront'
import { SofaTop } from './SofaTop'

type View = 'room' | 'drawing' | 'top' | 'draai' // NIEUW: 'draai'

// has to fit (cm)
const BOX: Record<View, { cx: number; cy: number; w: number; h: number }> = {
  room: { cx: 0, cy: -68, w: 360, h: 290 },
  drawing: { cx: 0, cy: -45, w: 360, h: 200 },
  top: { cx: 0, cy: -18, w: 370, h: 260 },
  draai: { cx: 0, cy: -68, w: 360, h: 290 }, // NIEUW
}

function fit(view: View, width: number, height: number, pad: { top: number; bottom: number; side: number }) {
  const box = BOX[view]
  const free = height - pad.top - pad.bottom
  const scale = Math.min((width - 2 * pad.side) / box.w, free / box.h)
  const w = width / scale
  const h = height / scale
  return { x: box.cx - w / 2, y: box.cy - (pad.top + free / 2) / scale, w, h, scale }
}

function padding(view: View) {
  if (view === 'room' || view === 'draai') return { top: 0, bottom: 0, side: 0 } // NIEUW: draai
  const titleBlock = window.matchMedia('(min-width: 768px)').matches
  // side: room for the px dim numbers on phones
  return { top: 24, bottom: titleBlock ? 180 : 24, side: 20 }
}

export function Stage({ config, room = DEFAULT_INTERIOR }: { config: Config; room?: string }) {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>('room')
  const [interior, setInterior] = useState(() => Math.max(0, INTERIORS.findIndex((r) => r.id === room)))

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // NIEUW: terug naar interieur als er geen 3D-model is voor deze opstelling
  useEffect(() => {
    if (view === 'draai' && !modelFor(config)) setView('room')
  }, [config, view])

  const vb = size.w > 0 && size.h > 0 ? fit(view, size.w, size.h, padding(view)) : null
  const k = vb ? 1 / vb.scale : 1
  const activeRoom = INTERIORS[interior].id
  const photo = useRender(activeRoom)
  const material = byId(MATERIALS, config.material)

  const description = t('bank.beschrijving', {
    naam: pick(PRODUCT_NAME),
    zit: pick(byId(SEATS, config.seats).label),
    links: pick(byId(ENDS, config.left).label).toLowerCase(),
    rechts: pick(byId(ENDS, config.right).label).toLowerCase(),
    voetenbank: config.stool ? t('bank.met') : t('bank.zonder'),
    stof: `${pick(material.label)}, ${pick(material.fabric).toLowerCase()}`,
    kleur: pick(byId(COLORS, config.color).label).toLowerCase(),
  })

  const views: [View, string, string][] = [
    ['room', t('podium.interieur'), t('podium.interieur')],
    ['drawing', t('podium.tekening'), t('podium.tekening')],
    ['top', t('podium.boven'), t('podium.boven.kort')],
    // NIEUW: 360-knop alleen als er een model is
    ...(modelFor(config) ? [['draai', '360°', '360°'] as [View, string, string]] : []),
  ]

  return (
    <div className="flex h-full flex-col">
      {/* see sharePodium */}
      <div ref={ref} data-podium className={`stage relative isolate min-h-0 flex-1 overflow-hidden ${view === 'room' ? 'bg-wall' : 'bg-paper'}`}>
        {vb && view !== 'draai' && (view !== 'room' || photo === null) && ( // NIEUW: view !== 'draai'
          <svg key={view} className="view-in absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
            role="img" aria-label={description}>
            {view === 'room' && (
              <>
                <RoomBack active={activeRoom} />
                <SofaFront config={config} mode="room" animate />
                <RoomFront active={activeRoom} />
                <defs>
                  <radialGradient id="vignette" cx="50%" cy="42%" r="75%">
                    <stop offset=".55" stopColor="#000" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity=".28" />
                  </radialGradient>
                </defs>
                <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#vignette)" pointerEvents="none" />
              </>
            )}
            {view !== 'room' && (
              <>
                <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#grid-50)" />
                {view === 'drawing' ? (
                  <>
                    <line className="ln-floor" x1={vb.x} x2={vb.x + vb.w} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
                    <SofaFront config={config} mode="drawing" animate />
                    <FrontDims config={config} k={k} />
                  </>
                ) : (
                  <>
                    <SofaTop config={config} animate />
                    <TopDims config={config} k={k} />
                  </>
                )}
              </>
            )}
          </svg>
        )}
        {view === 'room' && INTERIORS.map((r) => (
          <div key={r.id} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: r.id === activeRoom ? 1 : 0 }}>
            <RenderedSofa interior={r.id} config={config} frame={size} label={description} />
          </div>
        ))}
        {view === 'room' && photo === null && <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />}
        {/* NIEUW: 3D-weergave + titelblok alleen bij tekening/boven */}
        {view === 'draai' && <Draai360 config={config} />}
        {(view === 'drawing' || view === 'top') && <TitleBlock config={config} view={view} />}
      </div>

      <div className="flex h-14 shrink-0 items-center gap-3 bg-paper px-4 text-[14px] lg:px-8 lg:text-[15px]">
        {view === 'room' ? INTERIORS.length > 1 && (
          <div role="group" aria-label={t('podium.interieurs')} className="flex items-center gap-1 lg:gap-2">
            {INTERIORS.map((room, i) => (
              <button key={room.id} type="button" aria-pressed={i === interior}
                onClick={() => setInterior(i)} className="switch whitespace-nowrap">
                {pick(room.label)}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-ink-soft">{t('podium.maten')}</p>
        )}

        <div role="group" aria-label={t('podium.weergave')} className="ml-auto flex items-center gap-1 lg:gap-2">
          {views.map(([id, label, short]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="switch whitespace-nowrap">
              <span className="max-sm:hidden">{label}</span>
              <span className="sm:hidden">{short}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function TitleBlock({ config, view }: { config: Config; view: View }) {
  const { t, pick, lang } = useI18n()
  const d = dimensions(config)
  const material = byId(MATERIALS, config.material)
  const today = new Date().toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB')

  return (
    <div className="absolute bottom-6 right-6 hidden w-[300px] bg-surface text-[12.5px] leading-snug text-ink md:block">
      <div className="flex items-center gap-2 bg-ink px-3 py-2 text-paper">
        <Mark className="h-5" />
        <span className="font-bold">Atelier NooMaa</span>
        <span className="ml-auto text-paper/75">
          {t('podium.blad')} {view === 'drawing' ? 1 : 2}/2
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-3 py-2 tabular-nums">
        <dt className="text-ink-soft">{pick(PRODUCT_NAME)}</dt>
        <dd>{view === 'drawing' ? t('podium.vooraanzicht') : t('podium.bovenaanzicht')}</dd>
        <dt className="text-ink-soft">{t('podium.code')}</dt>
        <dd className="font-bold">{configCode(config)}</dd>
        <dt className="text-ink-soft">{t('podium.maten')}</dt>
        <dd>
          {d.width} × {d.depth} × {d.height}
        </dd>
        <dt className="text-ink-soft">{t('stap.stof')}</dt>
        <dd>
          {pick(material.label)} · {pick(material.fabric).toLowerCase()} · {pick(byId(COLORS, config.color).label).toLowerCase()}
        </dd>
        <dt className="text-ink-soft">{t('podium.datum')}</dt>
        <dd>{today}</dd>
      </dl>
    </div>
  )
}