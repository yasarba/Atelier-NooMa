import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { INTERIORS } from '../../data/sofa'
import { DEFAULT_INTERIOR } from '../../lib/config'
import { useI18n } from '../../lib/i18n'
import { pageTransition, readPage } from '../../lib/route'
import type { Config } from '../../types'
import { Mark } from '../Brand'
import { Link } from '../Link'
import { RenderedSofa, useRender, useRenderLoaded } from '../Render'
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

// only when the site opens on the homepage, not when u come back to it later
let splashLeft = readPage(window.location) === 'home'

// wait for melodrama and the room, otherwise the title swaps font halfway through coming in.
// back from another page those are there already, then it waits for the page transition to finish
function useReady() {
  const room = useRenderLoaded(DEFAULT_INTERIOR, SOFA)
  const [fonts, setFonts] = useState(() => document.fonts.check('500 1em Melodrama'))
  const [settled, setSettled] = useState(false)
  const [late, setLate] = useState(false)

  useEffect(() => {
    let live = true
    pageTransition().finally(() => live && setSettled(true))
    document.fonts.load('500 1em Melodrama').finally(() => live && setFonts(true))
    // slow connection, show it anyway
    const timer = window.setTimeout(() => setLate(true), 2500)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [])

  return settled && ((room && fonts) || late)
}

export function Hero({ onRoom }: { onRoom: (room: string) => void }) {
  const { t } = useI18n()
  const ready = useReady()
  const [splash, setSplash] = useState(() => splashLeft && !ready)
  const [firstVisit] = useState(splash)
  const [waited, setWaited] = useState(!splash)
  const open = ready && waited
  const title = t('held.titel')
  let n = 0

  useEffect(() => {
    splashLeft = false
    if (!splash) return
    // long enough for the mark to fade in, a fast connection would just flash it
    const timer = window.setTimeout(() => setWaited(true), 1000)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section data-klaar={open || undefined} aria-labelledby="held-titel" className="relative -mt-16 h-svh min-h-[36rem]">
      {splash && <Splash leaving={open} onGone={() => setSplash(false)} />}
      <HeroImage onRoom={onRoom} settle={firstVisit} />
      {/* phone: title on the wall above the sofa. desktop: one line on the rug under it */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-6 pt-24 lg:flex-row lg:items-end lg:gap-10 lg:px-10 lg:pb-8">
        <h1 id="held-titel" className="heading text-[clamp(3.2rem,13vw,4.4rem)] lg:whitespace-nowrap lg:text-[min(6.2vw,8rem)] lg:leading-[0.9]">
          <span className="sr-only">{title.replace('\n', ' ')}</span>
          {/* each word slides up out of its own line, see .held-word */}
          <span aria-hidden="true">
            {title.split('\n').map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <><br className="lg:hidden" /> </>}
                {line.split(' ').map((word, j) => (
                  <Fragment key={j}>
                    {j > 0 && ' '}
                    <span className="held-mask">
                      <span className="held-word" style={{ animationDelay: `${150 + n++ * 90}ms` }}>{word}</span>
                    </span>
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </span>
        </h1>
        <Link to="kiezen" config={SOFA} className="order held-cta pointer-events-auto sm:max-w-[23rem] lg:mb-2 lg:w-auto lg:shrink-0 lg:gap-10">
          <span>{t('held.cta')}</span>
          <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

// first visit: the mark on paper until the room is loaded, then it fades out
function Splash({ leaving, onGone }: { leaving: boolean; onGone: () => void }) {
  return (
    <div aria-hidden="true" onAnimationEnd={(e) => e.animationName === 'splash-weg' && onGone()}
      className={`fixed inset-0 z-50 grid place-items-center bg-paper ${leaving ? 'splash-weg' : ''}`}>
      <Mark className="splash-mark h-14 text-ink" />
    </div>
  )
}

// settle: the photo zooms out a little as the splash goes, only on the first visit
function HeroImage({ onRoom, settle }: { onRoom: (room: string) => void; settle: boolean }) {
  const { t, pick } = useI18n()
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

  return (
    <>
      <div ref={ref} data-podium className="absolute inset-0 isolate overflow-hidden bg-wall">
        <div className={`absolute inset-0 ${settle ? 'held-foto' : ''}`}>
          {/* the drawn room only when there are no renders (one-file build), not while they load */}
          {vb && photo === null && (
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
          {photo === null && <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />}
        </div>
      </div>

      {INTERIORS.length > 1 && (
        <div className="absolute right-4 top-4 z-10 flex items-center gap-1 bg-paper px-2 text-[14px] lg:right-8 lg:top-6 lg:gap-3 lg:text-[15px]">
          <div role="group" aria-label={t('held.interieurs')} className="flex items-center gap-1 lg:gap-2">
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
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t('held.pauze') : t('held.speel')}
            className="grid size-9 place-items-center text-ink-soft transition-colors hover:text-ink">
            <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden="true">
              <path fill="currentColor" d={playing ? 'M1.5 1h2.5v8H1.5zM6 1h2.5v8H6z' : 'M2 1l7 4-7 4z'} />
            </svg>
          </button>
        </div>
      )}
    </>
  )
}
