import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { INTERIORS } from '../../data/sofa'
import { DEFAULT_INTERIOR } from '../../lib/config'
import { useI18n } from '../../lib/i18n'
import { readPage } from '../../lib/route'
import { useArrived } from '../../lib/useArrived'
import type { Config } from '../../types'
import { Mark } from '../Brand'
import { Link } from '../Link'
import { RenderedSofa, useRender, useRenderLoaded, useVideo, type Video } from '../Render'
import { Rise } from '../Rise'
import { RoomBack, RoomFront } from '../Rooms'
import { SofaFront } from '../SofaFront'

export const SOFA: Config = { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'luxe', color: 'ink' }

const DWELL = 7000 // ms per room
// phones and other tall screens get the narrow video
const TALL = '(max-aspect-ratio: 1/1)'

export const BOX = { cx: 0, cy: -84, w: 470, h: 290 }

function fit(width: number, height: number) {
  const scale = Math.min(width / BOX.w, height / BOX.h)
  const w = width / scale
  const h = height / scale
  return { x: BOX.cx - w / 2, y: BOX.cy - h / 2, w, h }
}

// only when the site opens on the homepage, not when u come back to it later
let splashLeft = readPage(window.location) === 'home'

export function Hero({ onRoom }: { onRoom: (room: string) => void }) {
  const { t } = useI18n()
  const portrait = usePortrait()
  const video = useVideo(DEFAULT_INTERIOR, portrait)
  const ready = useArrived(useRenderLoaded(DEFAULT_INTERIOR, SOFA, video?.poster))
  const [splash, setSplash] = useState(() => splashLeft && !ready)
  const [firstVisit] = useState(splash)
  const [waited, setWaited] = useState(!splash)
  const open = ready && waited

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
      {/* no settle with the video, its camera moves in while this zooms out and together it looked like shaking */}
      <HeroImage onRoom={onRoom} settle={firstVisit && !video} start={open} portrait={portrait} />
      {/* phone: title on the wall above the sofa. desktop: one line on the rug under it */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-6 pt-24 lg:flex-row lg:items-end lg:gap-10 lg:px-10 lg:pb-8">
        <h1 id="held-titel" className="heading text-[clamp(3.2rem,13vw,4.4rem)] lg:whitespace-nowrap lg:text-[min(6.2vw,8rem)] lg:leading-[0.9]">
          <Rise text={t('held.titel')} brClass="lg:hidden" />
        </h1>
        <div className="rise-next flex gap-2 sm:max-w-[23rem] lg:mb-2 lg:max-w-none lg:shrink-0">
          <Link to="kiezen" config={SOFA} className="order pointer-events-auto lg:w-auto lg:gap-10">
            <span>{t('held.cta')}</span>
            <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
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

function usePortrait() {
  const [portrait, setPortrait] = useState(() => window.matchMedia(TALL).matches)
  useEffect(() => {
    const query = window.matchMedia(TALL)
    const update = () => setPortrait(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return portrait
}

// settle: the photo zooms out a little as the splash goes, only on the first visit.
// start: the splash is gone and the title is up, only then things start moving
function HeroImage({ onRoom, settle, start, portrait }: {
  onRoom: (room: string) => void
  settle: boolean
  start: boolean
  portrait: boolean
}) {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [index, setIndex] = useState(() => Math.max(0, INTERIORS.findIndex((r) => r.id === DEFAULT_INTERIOR)))
  const [seen, setSeen] = useState(true)
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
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
              <HeroRoom interior={r.id} frame={size} portrait={portrait} play={r.id === room.id && start && seen}
                kamer={pick(r.label).toLowerCase()} />
            </div>
          ))}
          {photo === null && <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />}
        </div>
      </div>

      {INTERIORS.length > 1 && (
        <div role="group" aria-label={t('held.interieurs')}
          className="absolute right-4 top-4 z-10 flex items-center gap-1 bg-paper px-2 text-[14px] lg:right-8 lg:top-6 lg:gap-2 lg:text-[15px]">
          {INTERIORS.map((r, i) => (
            <button key={r.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="era">
              {pick(r.label)}
              {i === index && (
                <span aria-hidden="true" className="era-progress"
                  style={{ animationDuration: `${DWELL}ms`, animationPlayState: seen && !calm ? 'running' : 'paused' }}
                  onAnimationEnd={() => setIndex((n) => (n + 1) % INTERIORS.length)} />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

// the moving room when there is a video for it, the still render otherwise
function HeroRoom({ interior, frame, portrait, play, kamer }: {
  interior: string
  frame: { w: number; h: number }
  portrait: boolean
  play: boolean
  kamer: string
}) {
  const { t } = useI18n()
  const video = useVideo(interior, portrait)
  if (!video) return <RenderedSofa interior={interior} config={SOFA} frame={frame} label={t('held.beeld', { kamer })} />
  // key: turning a tablet swaps breed and smal, the new video has to start fresh
  return <HeroVideo key={video.h264} video={video} play={play} label={t('held.video', { kamer })} />
}

// the poster is the first frame of the loop, so nothing jumps when it starts playing
function HeroVideo({ video, play, label }: { video: Video; play: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // play() fails when the browser blocks autoplay (low power mode), the poster just stays then
    if (play) el.play().catch(() => {})
    else el.pause()
  }, [play])
  return (
    <video ref={ref} poster={video.poster} muted loop playsInline preload="auto" aria-label={label}
      className="absolute inset-0 h-full w-full object-cover object-[50%_70%]">
      <source src={video.av1} type='video/mp4; codecs="av01.0.08M.10"' />
      <source src={video.h264} type="video/mp4" />
    </video>
  )
}
