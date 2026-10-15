import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COLORS, INTERIORS, MATERIALS, PRESETS, byId } from '../../data/sofa'
import { DEFAULT_INTERIOR, sameModules } from '../../lib/config'
import { useI18n } from '../../lib/i18n'
import { totalPrice } from '../../lib/pricing'
import type { Config } from '../../types'
import { Link } from '../Link'
import { RenderedSofa, useRender } from '../Render'
import { RoomBack, RoomFront } from '../Rooms'
import { SofaFront } from '../SofaFront'

export const SOFA: Config = { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'luxe', color: 'ink' }

const DWELL = 7000 // ms per room

export const BOX = { cx: 0, cy: -84, w: 470, h: 290 }

function fit(width: number, height: number) {
  const scale = Math.min(width / BOX.w, height / BOX.h)
  const w = width / scale
  const h = height / scale
  return { x: BOX.cx - w / 2, y: BOX.cy - h / 2, w, h }
}

export function Hero({ onRoom }: { onRoom: (room: string) => void }) {
  const { t } = useI18n()
  return (
    <section aria-labelledby="held-titel"
      className="flex flex-col lg:grid lg:h-[calc(100svh-6.25rem)] lg:min-h-[34rem] lg:grid-cols-[minmax(26rem,0.68fr)_minmax(0,1fr)]">
      <div className="order-2 flex flex-col px-6 pb-14 pt-9 lg:order-1 lg:justify-center lg:px-10 lg:pb-16 lg:pt-10">
        <p className="text-[15px] text-ink-soft">{t('held.soort')}</p>
        <h1 id="held-titel" className="heading mt-3 whitespace-pre-line text-[clamp(3.6rem,5.7vw,7rem)]">{t('held.titel')}</h1>
        <p className="mt-6 max-w-[30ch] text-[1.2rem] leading-snug">{t('held.lead')}</p>
        <Link to="kiezen" config={SOFA} className="order mt-9 max-w-[23rem]">
          <span>{t('held.cta')}</span>
          <span className="arrow" aria-hidden="true">→</span>
        </Link>
        <Link to="home" anchor="opstellingen" className="link mt-4 self-start text-[15px]">
          {t('held.opstellingen')}
        </Link>
      </div>
      <div className="order-1 flex min-h-0 flex-col lg:order-2">
        <HeroImage onRoom={onRoom} />
      </div>
    </section>
  )
}

function HeroImage({ onRoom }: { onRoom: (room: string) => void }) {
  const { t, pick, money } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [index, setIndex] = useState(() => Math.max(0, INTERIORS.findIndex((r) => r.id === DEFAULT_INTERIOR)))
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [seen, setSeen] = useState(true)
  const room = INTERIORS[index]
  const photo = useRender(room.id)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let onScreen = true
    // only switch rooms when someone can actually see it
    const update = () => setSeen(onScreen && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => onRoom(room.id), [room.id, onRoom])

  const vb = size.w > 0 && size.h > 0 ? fit(size.w, size.h) : null
  const preset = PRESETS.find((p) => sameModules(p.modules, SOFA))
  const caption = t('held.foto', {
    opstelling: preset ? pick(preset.label) : '',
    stof: pick(byId(MATERIALS, SOFA.material).fabric).toLowerCase(),
    kleur: pick(byId(COLORS, SOFA.color).label).toLowerCase(),
  })

  return (
    <>
      <div ref={ref} className="relative isolate h-[56svh] min-h-80 overflow-hidden bg-ink lg:h-auto lg:flex-1"
        style={{ viewTransitionName: 'podium' }}>
        {vb && (
          <svg className="absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img"
            aria-label={t('held.beeld', { kamer: pick(room.label).toLowerCase() })}>
            <RoomBack active={room.id} />
            <SofaFront config={SOFA} mode="room" tone={`fab-${SOFA.color}`} />
            <RoomFront active={room.id} />
            <defs>
              <radialGradient id="held-vignet" cx="50%" cy="42%" r="75%">
                <stop offset=".55" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity=".28" />
              </radialGradient>
            </defs>
            <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="url(#held-vignet)" pointerEvents="none" />
          </svg>
        )}
        {INTERIORS.map((r) => (
          <div key={r.id} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: r.id === room.id ? 1 : 0 }}>
            <RenderedSofa interior={r.id} config={SOFA} frame={size} label={t('held.beeld', { kamer: pick(r.label).toLowerCase() })} />
          </div>
        ))}
        {!photo && <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />}
      </div>

      <div className="flex h-14 shrink-0 items-center gap-5 border-b border-line bg-paper px-4 text-[14px] lg:gap-7 lg:border-b-0 lg:px-8 lg:text-[15px]">
        {INTERIORS.length > 1 && (
          <>
            <div role="group" aria-label={t('held.interieurs')} className="flex items-center gap-5 lg:gap-7">
              {INTERIORS.map((r, i) => (
                <button key={r.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="era">
                  {pick(r.label)}
                  {i === index && (
                    <span aria-hidden="true" className="era-progress"
                      style={{ animationDuration: `${DWELL}ms`, animationPlayState: playing && seen ? 'running' : 'paused' }}
                      onAnimationEnd={() => setIndex((n) => (n + 1) % INTERIORS.length)} />
                  )}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setPlaying((p) => !p)}
              className="flex items-center gap-2 py-2 text-ink-soft transition-colors hover:text-ink">
              <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden="true">
                <path fill="currentColor" d={playing ? 'M1.5 1h2.5v8H1.5zM6 1h2.5v8H6z' : 'M2 1l7 4-7 4z'} />
              </svg>
              {playing ? t('held.pauze') : t('held.speel')}
            </button>
          </>
        )}
        <Link to="kiezen" config={SOFA} className={`link ml-auto truncate text-ink-soft ${INTERIORS.length > 1 ? 'max-md:hidden' : ''}`}>
          {caption} · <span className="font-bold text-ink tabular-nums">{money(totalPrice(SOFA))}</span>
        </Link>
      </div>
    </>
  )
}
