import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Config } from '../../types'

type Box = [number, number, number, number]
type Way = 'heen' | 'terug'

export interface Build {
  // px of the frames (fabric boxes too)
  size: [number, number]
  // last frame of each step
  holds: number[]
  lagen: Record<string, Box>
  // per step heen-<n>.mp4, and terug-<n>.mp4 is the same one backwards
  clips?: number
  dir: string
}

const DIR = './renders/modern/bouw'
// sofa spot in the frame (0 to 1)
const FOCUS = { breed: [0.6, 0.5], smal: [0.5, 0.4] }
// s before a stop, the text comes in
const LEAD = 0.2
// ms, keep in step with .bouw-scherp
const FADE = 300
const WAYS: Way[] = ['heen', 'terug']

let loading: Promise<Record<string, Build> | null> | undefined
let loaded: Record<string, Build> | null | undefined

function load() {
  // fails on file://
  loading ??= fetch(`${DIR}/manifest.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, Build>>) : null))
    .catch(() => null)
    .then((m) => {
      for (const [formaat, build] of Object.entries(m ?? {})) build.dir = `${DIR}/${formaat}`
      return (loaded = m)
    })
  return loading
}

// undefined while loading, null without renders
export function useBuild(portrait: boolean): Build | null | undefined {
  const [m, setM] = useState(loaded)
  useEffect(() => {
    let live = true
    load().then((m) => live && setM(m))
    return () => {
      live = false
    }
  }, [])
  if (m === undefined) return undefined
  return m?.[portrait ? 'smal' : 'breed'] ?? null
}

// like object-fit cover but around focus
function cover(fw: number, fh: number, W: number, H: number, [fx, fy]: number[]) {
  const scale = Math.max(fw / W, fh / H)
  const w = W * scale
  const h = H * scale
  return {
    x: Math.min(0, Math.max(fw - w, fw / 2 - fx * w)),
    y: Math.min(0, Math.max(fh - h, fh / 2 - fy * h)),
    w,
    h,
  }
}

// target is a frame (a stop, or 0 before the first one). each step is its own short video that plays to its end,
// a plain video tag so the gpu does the work (decoding it ourselves lagged on phones). call wake after changing target.
// onStop gets the step its about to stop at, -1 while moving
export function BuildRender({ build, portrait, target, wake, moving, onStop, calm, config, label }: {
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
  const videos = useRef<Record<Way, (HTMLVideoElement | null)[]>>({ heen: [], terug: [] })
  // the room before the first step, then one per stop
  const stills = useRef<(HTMLImageElement | null)[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [near, setNear] = useState(false)
  const [dressed, setDressed] = useState(false)
  const focus = FOCUS[portrait ? 'smal' : 'breed']
  const clips = calm ? 0 : build.clips ?? 0

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // once u scroll, not together with the hero video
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

  useEffect(() => {
    if (!near) return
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
    let z = 0
    let raf = 0
    let timer = 0
    let settle = 0

    const clip = (way: Way, k: number) => (k >= 0 && k <= last ? videos.current[way][k] ?? undefined : undefined)
    const tell = (step: number) => {
      if (step === told) return
      told = step
      onStop(step)
    }
    // fades in over the rest, the old ones go once its covered
    const still = (p: number | null) => {
      const on = p === null ? undefined : stills.current[p + 1] ?? undefined
      if (on && !on.hasAttribute('data-aan')) {
        on.style.zIndex = String(++z)
        on.setAttribute('data-aan', '')
      }
      const off = () => stills.current.forEach((img) => img !== on && img?.removeAttribute('data-aan'))
      clearTimeout(timer)
      if (on) timer = window.setTimeout(off, FADE)
      else off()
    }
    // only the clips next to u get a source, every loaded video keeps a decoder busy
    const prepare = () => {
      const keep = [clip('heen', at + 1), clip('terug', at)]
      for (const way of WAYS) {
        videos.current[way].forEach((v, k) => {
          if (!v || v === shown) return
          const url = keep.includes(v) ? urls.get(`${way}-${k + 1}`) : undefined
          if (url && v.src !== url) v.src = url
          else if (url && v.currentTime) v.currentTime = 0
          else if (!url && v.hasAttribute('src')) {
            v.removeAttribute('src')
            v.load()
          }
        })
      }
    }
    const rest = () => {
      if (resting === at) return
      resting = at
      moving.current = false
      still(at)
      tell(at)
      setDressed(at === last)
    }
    // no video, skipping steps or reduced motion: fades to the still
    const jump = (p: number) => {
      at = p
      resting = null
      busy = true
      moving.current = true
      prepare()
      still(p)
      tell(p)
      setDressed(p === last)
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
      const v = Math.abs(goal - at) === 1 ? (down ? clip('heen', at + 1) : clip('terug', at)) : undefined
      if (!v?.src) return jump(goal)
      busy = true
      resting = null
      moving.current = true
      tell(-1)
      setDressed(false)
      v.play().then(() => {
        if (stop.signal.aborted) return
        shown?.removeAttribute('data-aan')
        v.setAttribute('data-aan', '')
        shown = v
        still(null)
        const tick = () => {
          raf = 0
          // paused without ending: the browser stopped it (hidden tab), skip the rest
          if (v.ended || v.paused) {
            at = goal
            busy = false
            prepare()
            return next()
          }
          if (v.duration - v.currentTime <= LEAD && place(target.current) === goal) tell(goal)
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      }, () => {
        if (stop.signal.aborted) return
        // blocked autoplay (low power mode)
        busy = false
        jump(goal)
      })
    }

    // all steps down first, going back up is rarer
    const fetchClips = async () => {
      for (const way of WAYS) {
        for (let k = 1; k <= clips; k++) {
          const r = await fetch(`${build.dir}/${way}-${k}.mp4`, { signal: stop.signal, priority: 'low' })
          if (!r.ok) continue
          const blob = await r.blob()
          if (stop.signal.aborted) return
          urls.set(`${way}-${k}`, URL.createObjectURL(blob))
          prepare()
        }
      }
    }

    wake.current = next
    rest()
    fetchClips().catch(() => {})
    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      clearTimeout(settle)
      wake.current = () => {}
      moving.current = false
      for (const way of WAYS) {
        for (const v of videos.current[way]) {
          if (!v) continue
          v.pause()
          v.removeAttribute('src')
          v.removeAttribute('data-aan')
          v.load()
        }
      }
      for (const url of urls.values()) URL.revokeObjectURL(url)
    }
  }, [near, build, clips])

  const frame = size.w ? cover(size.w, size.h, build.size[0], build.size[1], focus) : null

  return (
    <div ref={ref} role="img" aria-label={label} className="absolute inset-0">
      {near && (
        <div className="absolute inset-0" style={frame ? { left: frame.x, top: frame.y, width: frame.w, height: frame.h } : undefined}>
          {WAYS.map((way) => Array.from({ length: clips }, (_, k) => (
            <video key={`${way}-${k}`} ref={(el) => { videos.current[way][k] = el }} muted playsInline preload="auto"
              disablePictureInPicture aria-hidden="true" className="bouw-clip absolute inset-0 h-full w-full" />
          )))}
          {/* own stacking, the z-index of the stills keeps going up */}
          <div className="absolute inset-0 isolate">
            {['begin', ...build.holds.map((_, i) => `scherp/${i + 1}`)].map((name, i) => (
              <img key={name} ref={(el) => { stills.current[i] = el }} src={`${build.dir}/${name}.webp`} alt="" decoding="async"
                draggable={false} className="bouw-scherp absolute inset-0 h-full w-full select-none" />
            ))}
          </div>
          <Fabric build={build} config={config} on={dressed} />
        </div>
      )}
    </div>
  )
}

function Fabric({ build, config, on }: {
  build: Build
  config: Config
  on: boolean
}) {
  const key = `${config.material}/${config.color}`
  const [stack, setStack] = useState<string[]>([])

  useEffect(() => {
    if (!build.lagen[key]) return
    let live = true
    const img = new Image()
    img.onload = () => live && setStack((s) => [...s.filter((k) => k !== key).slice(-1), key])
    img.src = `${build.dir}/${key}.webp`
    return () => {
      live = false
    }
  }, [build, key])

  const [W, H] = build.size
  return (
    <div aria-hidden="true" data-aan={on || undefined} className="bouw-stof absolute inset-0">
      {stack.map((k) => {
        const b = build.lagen[k]
        return b && (
          <img key={k} src={`${build.dir}/${k}.webp`} alt="" draggable={false} className="absolute block max-w-none select-none"
            style={{ left: `${(b[0] / W) * 100}%`, top: `${(b[1] / H) * 100}%`, width: `${(b[2] / W) * 100}%` }} />
        )
      })}
    </div>
  )
}
