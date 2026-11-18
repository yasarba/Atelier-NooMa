import { useLayoutEffect, useRef, useState } from 'react'
import { COLORS, ENDS, INTERIORS, MATERIALS, PRODUCT_NAME, SEATS, byId } from '../data/sofa'
import { DEFAULT_INTERIOR, configCode } from '../lib/config'
import { measureSofa } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import type { Config } from '../types'
import { Mark } from './Brand'
import { FrontDimensions, TopDimensions } from './Dimensions'
import { RenderedSofa, useRender } from './Render'
import { RoomBack, RoomFront } from './Rooms'
import { SofaFront } from './SofaFront'
import { SofaTop } from './SofaTop'

type View = 'room' | 'drawing' | 'top'

// what always has to fit on screen, in cm. extra space shows more room
const BOX: Record<View, { cx: number; cy: number; width: number; height: number }> = {
  room: { cx: 0, cy: -68, width: 360, height: 290 },
  drawing: { cx: 0, cy: -45, width: 360, height: 200 },
  top: { cx: 0, cy: -18, width: 370, height: 260 },
}

function fitViewBox(view: View, width: number, height: number, pad: { top: number; bottom: number; side: number }) {
  const box = BOX[view]
  const free = height - pad.top - pad.bottom
  const scale = Math.min((width - 2 * pad.side) / box.width, free / box.height)
  const viewWidth = width / scale
  const viewHeight = height / scale
  return {
    x: box.cx - viewWidth / 2,
    y: box.cy - (pad.top + free / 2) / scale,
    width: viewWidth,
    height: viewHeight,
    scale,
  }
}

// px around the drawing, more at the bottom when the title block sits there.
// side: the dim numbers are px not cm, the box cant fit them on a phone
const DRAWING_PADDING = { top: 24, bottom: 24, aboveTitleBlock: 180, side: 20 }

function padding(view: View) {
  if (view === 'room') return { top: 0, bottom: 0, side: 0 }
  const titleBlock = window.matchMedia('(min-width: 768px)').matches
  return {
    top: DRAWING_PADDING.top,
    bottom: titleBlock ? DRAWING_PADDING.aboveTitleBlock : DRAWING_PADDING.bottom,
    side: DRAWING_PADDING.side,
  }
}

export function Stage({ config, room = DEFAULT_INTERIOR }: { config: Config; room?: string }) {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [view, setView] = useState<View>('room')
  const [interior, setInterior] = useState(() =>
    Math.max(
      0,
      INTERIORS.findIndex((option) => option.id === room),
    ),
  )

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const viewBox = size.width > 0 && size.height > 0 ? fitViewBox(view, size.width, size.height, padding(view)) : null
  const unitsPerPx = viewBox ? 1 / viewBox.scale : 1
  const activeRoom = INTERIORS[interior].id
  const photo = useRender(activeRoom)
  const material = byId(MATERIALS, config.material)

  const description = t('sofa.description', {
    name: pick(PRODUCT_NAME),
    seats: pick(byId(SEATS, config.seats).label),
    left: pick(byId(ENDS, config.left).label).toLowerCase(),
    right: pick(byId(ENDS, config.right).label).toLowerCase(),
    stool: config.stool ? t('sofa.withStool') : t('sofa.withoutStool'),
    fabric: `${pick(material.label)}, ${pick(material.fabric).toLowerCase()}`,
    color: pick(byId(COLORS, config.color).label).toLowerCase(),
  })

  const views: [View, string, string][] = [
    ['room', t('stage.interior'), t('stage.interior')],
    ['drawing', t('stage.drawing'), t('stage.drawing')],
    ['top', t('stage.top'), t('stage.top.short')],
  ]

  return (
    <div className="flex h-full flex-col">
      {/* see sharePodium */}
      <div
        ref={ref}
        data-podium
        className={`stage relative isolate min-h-0 flex-1 overflow-hidden ${view === 'room' ? 'bg-wall' : 'bg-paper'}`}
      >
        {viewBox && (view !== 'room' || photo === null) && (
          <svg
            key={view}
            className="view-in absolute inset-0 h-full w-full"
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
            role="img"
            aria-label={description}
          >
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
                <rect
                  x={viewBox.x}
                  y={viewBox.y}
                  width={viewBox.width}
                  height={viewBox.height}
                  fill="url(#vignette)"
                  pointerEvents="none"
                />
              </>
            )}
            {view !== 'room' && (
              <>
                <rect x={viewBox.x} y={viewBox.y} width={viewBox.width} height={viewBox.height} fill="url(#grid-50)" />
                {view === 'drawing' ? (
                  <>
                    <line
                      className="ln-floor"
                      x1={viewBox.x}
                      x2={viewBox.x + viewBox.width}
                      y1={0}
                      y2={0}
                      vectorEffect="non-scaling-stroke"
                    />
                    <SofaFront config={config} mode="drawing" animate />
                    <FrontDimensions config={config} unitsPerPx={unitsPerPx} />
                  </>
                ) : (
                  <>
                    <SofaTop config={config} animate />
                    <TopDimensions config={config} unitsPerPx={unitsPerPx} />
                  </>
                )}
              </>
            )}
          </svg>
        )}
        {view === 'room' &&
          INTERIORS.map((option) => (
            <div
              key={option.id}
              className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: option.id === activeRoom ? 1 : 0 }}
            >
              <RenderedSofa interior={option.id} config={config} frame={size} label={description} />
            </div>
          ))}
        {view === 'room' && photo === null && (
          <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
        )}
        {view !== 'room' && <TitleBlock config={config} view={view} />}
      </div>

      <div className="flex h-14 shrink-0 items-center gap-3 bg-paper px-4 text-[14px] lg:px-8 lg:text-[15px]">
        {view === 'room' ? (
          INTERIORS.length > 1 && (
            <div role="group" aria-label={t('stage.interiors')} className="flex items-center gap-1 lg:gap-2">
              {INTERIORS.map((room, i) => (
                <button
                  key={room.id}
                  type="button"
                  aria-pressed={i === interior}
                  onClick={() => setInterior(i)}
                  className="switch whitespace-nowrap"
                >
                  {pick(room.label)}
                </button>
              ))}
            </div>
          )
        ) : (
          <p className="text-ink-soft">{t('stage.sizes')}</p>
        )}

        <div role="group" aria-label={t('stage.view')} className="ml-auto flex items-center gap-1 lg:gap-2">
          {views.map(([id, label, short]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className="switch whitespace-nowrap"
            >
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
  const size = measureSofa(config)
  const material = byId(MATERIALS, config.material)
  const [now] = useState(() => new Date())
  const today = now.toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB')

  return (
    <div className="absolute bottom-6 right-6 hidden w-[300px] bg-surface text-[12.5px] leading-snug text-ink md:block">
      <div className="flex items-center gap-2 bg-ink px-3 py-2 text-paper">
        <Mark className="h-5" />
        <span className="font-bold">Atelier NooMaa</span>
        <span className="ml-auto text-paper/75">
          {t('stage.sheet')} {view === 'drawing' ? 1 : 2}/2
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-3 py-2 tabular-nums">
        <dt className="text-ink-soft">{pick(PRODUCT_NAME)}</dt>
        <dd>{view === 'drawing' ? t('stage.frontView') : t('stage.topView')}</dd>
        <dt className="text-ink-soft">{t('stage.code')}</dt>
        <dd className="font-bold">{configCode(config)}</dd>
        <dt className="text-ink-soft">{t('stage.sizes')}</dt>
        <dd>
          {size.width} × {size.depth} × {size.height}
        </dd>
        <dt className="text-ink-soft">{t('step.fabric')}</dt>
        <dd>
          {pick(material.label)} · {pick(material.fabric).toLowerCase()} ·{' '}
          {pick(byId(COLORS, config.color).label).toLowerCase()}
        </dd>
        <dt className="text-ink-soft">{t('stage.date')}</dt>
        <dd>{today}</dd>
      </dl>
    </div>
  )
}
