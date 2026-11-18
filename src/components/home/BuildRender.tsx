import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Config } from '../../types'

type Box = [number, number, number, number]
type Way = 'forward' | 'back'

export interface Build {
  // px of the frames (fabric boxes too)
  size: [number, number]
  // last frame of each step
  holds: number[]
  layers: Record<string, Box>
  // per step forward-<n>.mp4, and back-<n>.mp4 is the same one backwards
  clips?: number
  dir: string
}

const DIR = './renders/modern/build'
// sofa spot in the frame (0 to 1)
const FOCUS = { wide: { x: 0.6, y: 0.5 }, narrow: { x: 0.5, y: 0.4 } }
// seconds before a stop that the text comes in
const LEAD = 0.2
// ms, keep in step with .build-sharp
const FADE = 300
const WAYS: Way[] = ['forward', 'back']

let loading: Promise<Record<string, Build> | null> | undefined
let loaded: Record<string, Build> | null | undefined

function loadBuilds() {
  // fails on file://
  loading ??= fetch(`${DIR}/manifest.json`)
    .then((response) => (response.ok ? (response.json() as Promise<Record<string, Build>>) : null))
    .catch(() => null)
    .then((builds) => {
      for (const [format, build] of Object.entries(builds ?? {})) build.dir = `${DIR}/${format}`
      return (loaded = builds)
    })
  return loading
}

// undefined while loading, null without renders
export function useBuild(portrait: boolean): Build | null | undefined {
  const [builds, setBuilds] = useState(loaded)
  useEffect(() => {
    let live = true
    loadBuilds().then((result) => live && setBuilds(result))
    return () => {
      live = false
    }
  }, [])
  if (builds === undefined) return undefined
  return builds?.[portrait ? 'narrow' : 'wide'] ?? null
}

// like object-fit cover but around focus
function coverFrame(
  frameWidth: number,
  frameHeight: number,
  imageWidth: number,
  imageHeight: number,
  focus: { x: number; y: number },
) {
  const scale = Math.max(frameWidth / imageWidth, frameHeight / imageHeight)
  const width = imageWidth * scale
  const height = imageHeight * scale
  return {
    x: Math.min(0, Math.max(frameWidth - width, frameWidth / 2 - focus.x * width)),
    y: Math.min(0, Math.max(frameHeight - height, frameHeight / 2 - focus.y * height)),
    width,
    height,
  }
}

// target is a frame: a stop, or 0 before the first one. call wake after changing it
// one clip per step in a plain video tag, decoding them ourselves lagged on phones
// onStop gets the coming stop, -1 while moving
export function BuildRender({
  build,
  portrait,
  target,
  wake,
  moving,
  onStop,
  calm,
  config,
  label,
}: {
  build: Build
  portrait: boolean
  target: RefObject<number>
  wake: RefObject<() => void>
  moving: RefObject<boolean>
  onStop: (step: number) => void
  calm: boolean
  config: Config
  label: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const videos = useRef<Record<Way, (HTMLVideoElement | null)[]>>({ forward: [], back: [] })
  // the room before the first step, then one per stop
  const stills = useRef<(HTMLImageElement | null)[]>([])
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [near, setNear] = useState(false)
  const [dressed, setDressed] = useState(false)
  const focus = FOCUS[portrait ? 'narrow' : 'wide']
  const clips = calm ? 0 : (build.clips ?? 0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // loads on the first scroll, not together with the hero video
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      if (window.scrollY <= 0 || el.getBoundingClientRect().top > window.innerHeight * 2) return
      setNear(true)
      window.removeEventListener('scroll', check)
    }
    window.addEventListener('scroll', check, { passive: true })
    check()
    return () => window.removeEventListener('scroll', check)
  }, [])

  const reportStop = useEffectEvent(onStop)
  useEffect(() => {
    if (!near) return
    // the same object the video refs fill, kept for the cleanup
    const playerVideos = videos.current
    const { holds } = build
    const last = holds.length - 1
    const stop = new AbortController()
    const urls = new Map<string, string>()
    // -1 is frame 0, before the first stop
    const place = (frame: number) => holds.indexOf(frame)
    let at = place(target.current)
    let busy = false
    let shown: HTMLVideoElement | undefined
    let resting: number | null = null
    let told: number | null = null
    let topLayer = 0
    let animationFrame = 0
    let timer = 0
    let settle = 0

    const clip = (way: Way, index: number) =>
      index >= 0 && index <= last ? (videos.current[way][index] ?? undefined) : undefined
    const tell = (step: number) => {
      if (step === told) return
      told = step
      reportStop(step)
    }
    // fades in over the rest, the old ones go once its covered
    const still = (step: number | null) => {
      const on = step === null ? undefined : (stills.current[step + 1] ?? undefined)
      if (on && !on.hasAttribute('data-on')) {
        on.style.zIndex = String(++topLayer)
        on.setAttribute('data-on', '')
      }
      const off = () => stills.current.forEach((img) => img !== on && img?.removeAttribute('data-on'))
      clearTimeout(timer)
      if (on) timer = window.setTimeout(off, FADE)
      else off()
    }
    // only the clips next to u get a source, every loaded video keeps a decoder busy
    const prepare = () => {
      const keep = [clip('forward', at + 1), clip('back', at)]
      for (const way of WAYS) {
        videos.current[way].forEach((video, index) => {
          if (!video || video === shown) return
          const url = keep.includes(video) ? urls.get(`${way}-${index + 1}`) : undefined
          if (url && video.src !== url) video.src = url
          else if (url && video.currentTime) video.currentTime = 0
          else if (!url && video.hasAttribute('src')) {
            video.removeAttribute('src')
            video.load()
          }
        })
      }
    }
    const rest = () => {
      if (resting === at) return
      resting = at
      // oxlint-disable-next-line react/immutability -- BuildUp hands over its refs so the player can report back
      moving.current = false
      still(at)
      tell(at)
      setDressed(at === last)
    }
    // no video, skipping steps or reduced motion: fades to the still
    const jump = (step: number) => {
      at = step
      resting = null
      busy = true
      moving.current = true
      prepare()
      still(step)
      tell(step)
      setDressed(step === last)
      settle = window.setTimeout(() => {
        busy = false
        next()
      }, FADE)
    }
    const next = () => {
      if (busy) return
      const goal = place(target.current)
      if (goal === at) return rest()
      const down = goal > at
      const stepClip = () => (down ? clip('forward', at + 1) : clip('back', at))
      // one step plays its clip, more steps at once jump
      const video = Math.abs(goal - at) === 1 ? stepClip() : undefined
      if (!video?.src) return jump(goal)
      busy = true
      resting = null
      moving.current = true
      tell(-1)
      setDressed(false)
      video.play().then(
        () => {
          if (stop.signal.aborted) return
          shown?.removeAttribute('data-on')
          video.setAttribute('data-on', '')
          shown = video
          still(null)
          const tick = () => {
            animationFrame = 0
            // paused without ending: the browser stopped it (hidden tab), skip the rest
            if (video.ended || video.paused) {
              at = goal
              busy = false
              prepare()
              return next()
            }
            if (video.duration - video.currentTime <= LEAD && place(target.current) === goal) tell(goal)
            animationFrame = requestAnimationFrame(tick)
          }
          animationFrame = requestAnimationFrame(tick)
        },
        () => {
          if (stop.signal.aborted) return
          // blocked autoplay (low power mode)
          busy = false
          jump(goal)
        },
      )
    }

    // all steps down first, going back up is rarer
    const fetchClips = async () => {
      for (const way of WAYS) {
        for (let clipNumber = 1; clipNumber <= clips; clipNumber++) {
          const response = await fetch(`${build.dir}/${way}-${clipNumber}.mp4`, {
            signal: stop.signal,
            priority: 'low',
          })
          if (!response.ok) continue
          const blob = await response.blob()
          if (stop.signal.aborted) return
          urls.set(`${way}-${clipNumber}`, URL.createObjectURL(blob))
          prepare()
        }
      }
    }

    // oxlint-disable-next-line react/immutability -- BuildUp hands over its refs so the player can report back
    wake.current = next
    rest()
    fetchClips().catch(() => {})
    return () => {
      stop.abort()
      cancelAnimationFrame(animationFrame)
      clearTimeout(timer)
      clearTimeout(settle)
      wake.current = () => {}
      moving.current = false
      for (const way of WAYS) {
        for (const video of playerVideos[way]) {
          if (!video) continue
          video.pause()
          video.removeAttribute('src')
          video.removeAttribute('data-on')
          video.load()
        }
      }
      for (const url of urls.values()) URL.revokeObjectURL(url)
    }
  }, [near, build, clips, target, wake, moving])

  const frame = size.width ? coverFrame(size.width, size.height, build.size[0], build.size[1], focus) : null

  return (
    <div ref={ref} role="img" aria-label={label} className="absolute inset-0">
      {near && (
        <div
          className="absolute inset-0"
          style={frame ? { left: frame.x, top: frame.y, width: frame.width, height: frame.height } : undefined}
        >
          {WAYS.map((way) =>
            Array.from({ length: clips }, (_, index) => (
              <video
                key={`${way}-${index}`}
                ref={(el) => {
                  videos.current[way][index] = el
                }}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                aria-hidden="true"
                className="build-clip absolute inset-0 h-full w-full"
              />
            )),
          )}
          {/* own stacking, the z-index of the stills keeps going up */}
          <div className="absolute inset-0 isolate">
            {['start', ...build.holds.map((_, i) => `sharp/${i + 1}`)].map((name, i) => (
              <img
                key={name}
                ref={(el) => {
                  stills.current[i] = el
                }}
                src={`${build.dir}/${name}.webp`}
                alt=""
                decoding="async"
                draggable={false}
                className="build-sharp absolute inset-0 h-full w-full select-none"
              />
            ))}
          </div>
          <Fabric build={build} config={config} on={dressed} />
        </div>
      )}
    </div>
  )
}

function Fabric({ build, config, on }: { build: Build; config: Config; on: boolean }) {
  const key = `${config.material}/${config.color}`
  const [stack, setStack] = useState<string[]>([])

  useEffect(() => {
    if (!build.layers[key]) return
    let live = true
    const img = new Image()
    img.onload = () => live && setStack((layers) => [...layers.filter((layer) => layer !== key).slice(-1), key])
    img.src = `${build.dir}/${key}.webp`
    return () => {
      live = false
    }
  }, [build, key])

  const [imageWidth, imageHeight] = build.size
  return (
    <div aria-hidden="true" data-on={on || undefined} className="build-fabric absolute inset-0">
      {stack.map((layer) => {
        const box = build.layers[layer]
        return (
          box && (
            <img
              key={layer}
              src={`${build.dir}/${layer}.webp`}
              alt=""
              draggable={false}
              className="absolute block max-w-none select-none"
              style={{
                left: `${(box[0] / imageWidth) * 100}%`,
                top: `${(box[1] / imageHeight) * 100}%`,
                width: `${(box[2] / imageWidth) * 100}%`,
              }}
            />
          )
        )
      })}
    </div>
  )
}
