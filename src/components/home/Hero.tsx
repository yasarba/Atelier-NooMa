import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { INTERIORS } from '../../data/sofa'
import { useArrived } from '../../hooks/useArrived'
import { usePortrait } from '../../hooks/usePortrait'
import { DEFAULT_INTERIOR } from '../../lib/config'
import { useI18n } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/motion'
import { readPage } from '../../lib/route'
import type { Config } from '../../types'
import { Mark } from '../Brand'
import { Link } from '../Link'
import { RenderedSofa, useRender, useRenderLoaded, useVideo, type Video } from '../Render'
import { Rise } from '../Rise'
import { RoomBack, RoomFront } from '../Rooms'
import { SofaFront } from '../SofaFront'

const SOFA: Config = { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'luxury', color: 'ink' }

const ROOM_DWELL_MS = 7000
// the mark stays at least this long so it can fade in
const SPLASH_MIN_MS = 1000

export const BOX = { cx: 0, cy: -84, width: 470, height: 290 }

function fitViewBox(width: number, height: number) {
  const scale = Math.min(width / BOX.width, height / BOX.height)
  const viewWidth = width / scale
  const viewHeight = height / scale
  return { x: BOX.cx - viewWidth / 2, y: BOX.cy - viewHeight / 2, width: viewWidth, height: viewHeight }
}

// the splash only when the site opens on the home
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

  // firstVisit never changes, so this runs once like the splash
  useEffect(() => {
    splashLeft = false
    if (!firstVisit) return
    const timer = window.setTimeout(() => setWaited(true), SPLASH_MIN_MS)
    return () => window.clearTimeout(timer)
  }, [firstVisit])

  return (
    <section
      data-ready={open || undefined}
      aria-labelledby="hero-title"
      className="relative h-svh min-h-[36rem] -mt-[calc(4rem+1px)] lg:-mt-[calc(7.5rem+2px)]"
    >
      {splash && <Splash leaving={open} onGone={() => setSplash(false)} />}
      {/* with the video this looked like shaking */}
      <HeroImage onRoom={onRoom} settle={firstVisit && !video} start={open} portrait={portrait} />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-6 pt-24 lg:flex-row lg:items-end lg:gap-10 lg:px-10 lg:pb-8">
        <h1
          id="hero-title"
          className="heading text-[clamp(3.2rem,13vw,4.4rem)] lg:whitespace-nowrap lg:text-[min(6.2vw,8rem)] lg:leading-[0.9]"
        >
          <Rise text={t('hero.title')} lineBreakClass="lg:hidden" />
        </h1>
        <div className="rise-next flex gap-2 sm:max-w-[23rem] lg:mb-2 lg:max-w-none lg:shrink-0">
          <Link to="configurator" config={SOFA} className="order pointer-events-auto lg:w-auto lg:gap-10">
            <span>{t('hero.cta')}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function Splash({ leaving, onGone }: { leaving: boolean; onGone: () => void }) {
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={(event) => event.animationName === 'splash-out' && onGone()}
      className={`fixed inset-0 z-50 grid place-items-center bg-paper ${leaving ? 'splash-out' : ''}`}
    >
      <Mark className="splash-mark h-14 text-ink" />
    </div>
  )
}

// start: splash gone and title up
function HeroImage({
  onRoom,
  settle,
  start,
  portrait,
}: {
  onRoom: (room: string) => void
  settle: boolean
  start: boolean
  portrait: boolean
}) {
  const { t, pick } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      INTERIORS.findIndex((option) => option.id === DEFAULT_INTERIOR),
    ),
  )
  const [seen, setSeen] = useState(true)
  const [calm] = useState(prefersReducedMotion)
  const room = INTERIORS[index]
  const photo = useRender(room.id)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let onScreen = true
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

  const viewBox = size.width > 0 && size.height > 0 ? fitViewBox(size.width, size.height) : null

  return (
    <>
      <div ref={ref} data-podium className="absolute inset-0 isolate overflow-hidden bg-wall">
        <div className={`absolute inset-0 ${settle ? 'hero-photo' : ''}`}>
          {viewBox && photo === null && (
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
              role="img"
              aria-label={t('hero.image', { room: pick(room.label).toLowerCase() })}
            >
              <RoomBack active={room.id} />
              <SofaFront config={SOFA} mode="room" tone={`fab-${SOFA.color}`} />
              <RoomFront active={room.id} />
              <defs>
                <radialGradient id="hero-vignette" cx="50%" cy="42%" r="75%">
                  <stop offset=".55" stopColor="#000" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity=".28" />
                </radialGradient>
              </defs>
              <rect
                x={viewBox.x}
                y={viewBox.y}
                width={viewBox.width}
                height={viewBox.height}
                fill="url(#hero-vignette)"
                pointerEvents="none"
              />
            </svg>
          )}
          {INTERIORS.map((option) => (
            <div
              key={option.id}
              className="absolute inset-0 transition-opacity duration-1000"
              style={{ opacity: option.id === room.id ? 1 : 0 }}
            >
              <HeroRoom
                interior={option.id}
                frame={size}
                portrait={portrait}
                play={option.id === room.id && start && seen}
                roomName={pick(option.label).toLowerCase()}
              />
            </div>
          ))}
          {photo === null && <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />}
        </div>
      </div>

      {INTERIORS.length > 1 && (
        <div
          role="group"
          aria-label={t('hero.interiors')}
          className="absolute right-4 top-4 z-10 flex items-center gap-1 bg-paper px-2 text-[14px] lg:right-8 lg:top-6 lg:gap-2 lg:text-[15px]"
        >
          {INTERIORS.map((option, i) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="era"
            >
              {pick(option.label)}
              {i === index && (
                <span
                  aria-hidden="true"
                  className="era-progress"
                  style={{
                    animationDuration: `${ROOM_DWELL_MS}ms`,
                    animationPlayState: seen && !calm ? 'running' : 'paused',
                  }}
                  onAnimationEnd={() => setIndex((current) => (current + 1) % INTERIORS.length)}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function HeroRoom({
  interior,
  frame,
  portrait,
  play,
  roomName,
}: {
  interior: string
  frame: { width: number; height: number }
  portrait: boolean
  play: boolean
  roomName: string
}) {
  const { t } = useI18n()
  const video = useVideo(interior, portrait)
  if (!video)
    return <RenderedSofa interior={interior} config={SOFA} frame={frame} label={t('hero.image', { room: roomName })} />
  // key: a fresh video when a tablet turns
  return <HeroVideo key={video.h264} video={video} play={play} label={t('hero.video', { room: roomName })} />
}

// poster is the first frame
function HeroVideo({ video, play, label }: { video: Video; play: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // blocked autoplay (low power mode)
    if (play) el.play().catch(() => {})
    else el.pause()
  }, [play])
  return (
    <video
      ref={ref}
      poster={video.poster}
      muted
      loop
      playsInline
      preload="auto"
      aria-label={label}
      className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
    >
      <source src={video.av1} type='video/mp4; codecs="av01.0.08M.10"' />
      <source src={video.h264} type="video/mp4" />
    </video>
  )
}
