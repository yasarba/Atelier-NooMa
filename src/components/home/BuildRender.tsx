import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Config } from '../../types'

type Box = [number, number, number, number]

// the moving frames as one h264 mp4
interface Film {
  src: string
  codec: string
  // avcC box, base64
  avcc: string
  // offset and length of every frame in the file
  samples: [number, number][]
  keys: number[]
}

export interface Build {
  // px of the sharp stills (fabric boxes too)
  size: [number, number]
  frames: number
  // last frame of each step
  holds: number[]
  lagen: Record<string, Box>
  film?: Film
  dir: string
}

const DIR = './renders/modern/bouw'
// sofa spot in the frame (0 to 1)
const FOCUS = { breed: [0.6, 0.5], smal: [0.5, 0.4] }
// frames per second of a move
const FPS = 30
// s, skipping a few steps at once plays faster
const CATCH_UP = 1.5
// frames before a stop, the text comes in
const LEAD = 6
// µs per frame, only to find the frame back
const TICK = 33333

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

// decoding webps while it played stuttered (8 ms a frame), so the gpu decodes the frames around u ahead of time.
// a gop is a key frame and the frames after it up to the next one, the decoder can only start at a key frame
async function loadFilm(build: Build, signal: AbortSignal, onFrames: () => void, onFail: () => void) {
  const film = build.film
  if (!film || !('VideoDecoder' in window)) return null
  const config: VideoDecoderConfig = {
    codec: film.codec,
    description: Uint8Array.from(atob(film.avcc), (c) => c.charCodeAt(0)),
    optimizeForLatency: true,
  }
  if (!(await VideoDecoder.isConfigSupported(config)).supported) return null
  const r = await fetch(`${build.dir}/${film.src}`, { signal, priority: 'low' })
  if (!r.ok) return null
  const data = await r.arrayBuffer()

  const count = film.samples.length
  const keys = film.keys.filter((k) => k < count)
  const end = (g: number) => keys[g + 1] ?? count
  const gopOf = (f: number) => keys.filter((k) => k <= f).length - 1
  const bitmaps = new Map<number, ImageBitmap>()
  const decoding: Promise<void>[] = []
  const done = new Set<number>()
  let wanted: number[] = []
  let busy = false
  let closed = false

  const close = () => {
    closed = true
    if (decoder.state !== 'closed') decoder.close()
    for (const b of bitmaps.values()) b.close()
    bitmaps.clear()
  }
  const fail = () => {
    if (closed) return
    close()
    onFail()
  }
  const decoder = new VideoDecoder({
    output: (frame) => {
      const i = Math.round(frame.timestamp / TICK)
      decoding.push(createImageBitmap(frame).then((b) => {
        if (closed) return b.close()
        bitmaps.get(i)?.close()
        bitmaps.set(i, b)
      }).finally(() => frame.close()))
    },
    error: fail,
  })
  decoder.configure(config)

  const drop = () => {
    for (const g of done) {
      if (wanted.includes(g)) continue
      for (let i = keys[g]; i < end(g); i++) {
        bitmaps.get(i)?.close()
        bitmaps.delete(i)
      }
      done.delete(g)
    }
  }
  const run = async () => {
    if (busy) return
    busy = true
    try {
      for (let g = wanted.find((g) => !done.has(g)); g !== undefined && !closed; g = wanted.find((g) => !done.has(g))) {
        for (let i = keys[g]; i < end(g); i++) {
          const [offset, length] = film.samples[i]
          decoder.decode(new EncodedVideoChunk({ type: i === keys[g] ? 'key' : 'delta', timestamp: i * TICK, data: new Uint8Array(data, offset, length) }))
        }
        await decoder.flush()
        await Promise.all(decoding.splice(0))
        done.add(g)
        drop()
        onFrames()
      }
    } catch {
      fail()
    }
    busy = false
  }

  return {
    frame: (i: number) => bitmaps.get(i),
    // past the end while a render is still going
    ready: (i: number) => i >= count || bitmaps.has(i),
    // f: the frame on screen, null when far away. keeps its gop and the next one its heading for (14 MB a frame)
    want(f: number | null, goal: number) {
      wanted = []
      if (f !== null) {
        const g = gopOf(f)
        const half = f - keys[g] < (end(g) - keys[g]) / 2
        const next = goal > f || (goal === f && !half) ? g + 1 : g - 1
        wanted = [g, next].filter((n) => n >= 0 && n < keys.length)
      }
      drop()
      run()
    },
    close,
  }
}

// target is a frame (a stop, or 0 before the first one). the camera plays there on its own and never rests in between.
// call wake after changing it. onStop gets the step its about to stop at, -1 while moving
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
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [near, setNear] = useState(false)
  const [dressed, setDressed] = useState(false)
  const focus = FOCUS[portrait ? 'smal' : 'breed']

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
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!near || !el || !ctx) return
    const stop = new AbortController()
    const stills: ImageBitmap[] = []
    const { holds } = build
    let film: Awaited<ReturnType<typeof loadFilm>> = null
    let cur = target.current
    // what the last paint had underneath, and the one fading out after a jump
    let base: ImageBitmap | undefined
    let old: ImageBitmap | undefined
    let fade = 0
    // the sharp still over the frame where it stops
    let hold = -1
    let sharp = 0
    let stopped = -1
    let end = false
    let painted = ''
    let dirty = true
    let seen = true
    let raf = 0
    let then = 0

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const fresh = () => {
      dirty = true
      kick()
    }
    const draw = (img: ImageBitmap, alpha: number) => {
      const b = cover(el.width, el.height, img.width, img.height, focus)
      ctx.globalAlpha = alpha
      ctx.drawImage(img, b.x, b.y, b.w, b.h)
    }
    // while the frames load, or without them
    const nearest = (f: number) => {
      for (let d = 0; d < build.frames; d++) {
        for (const g of d ? [f - d, f + d] : [f]) {
          const img = stills[holds.indexOf(g)] ?? film?.frame(g)
          if (img) return img
        }
      }
    }
    const paint = () => {
      const f = Math.round(cur)
      const key = `${f} ${fade} ${hold} ${sharp}`
      if (key === painted && !dirty) return
      const img = film?.frame(f) ?? nearest(f)
      if (!img) return
      // without frames it jumps, so fade
      if (!film && base && img !== base) {
        old = base
        fade = 1
      }
      base = img
      painted = key
      dirty = false
      draw(img, 1)
      if (old && fade > 0) draw(old, fade)
      if (hold >= 0 && sharp > 0 && stills[hold] && stills[hold] !== img) draw(stills[hold], sharp)
      ctx.globalAlpha = 1
    }
    const tick = (now: number) => {
      raf = 0
      const dt = then ? Math.min(0.1, (now - then) / 1000) : 1 / 60
      then = now
      const goal = target.current
      if (calm || !film) cur = goal
      else if (cur !== goal) {
        // max 4 a tick, more can jump past the decoded gops
        const speed = Math.min(4, Math.max(FPS, Math.abs(goal - cur) / CATCH_UP) * dt)
        const next = Math.abs(goal - cur) <= speed ? goal : cur + Math.sign(goal - cur) * speed
        // waits for a frame thats still decoding, an older one looked like a hitch
        if (film.ready(Math.round(next))) cur = next
      }
      // rounded like paint, or going up it drops the gop on screen and waits forever
      film?.want(seen ? Math.round(cur) : null, goal)
      const at = cur === goal ? holds.indexOf(goal) : -1
      if (at >= 0) hold = at
      sharp = at >= 0 ? Math.min(1, sharp + dt / 0.25) : Math.max(0, sharp - dt / 0.1)
      fade = Math.max(0, fade - dt / 0.4)
      moving.current = cur !== goal || fade > 0
      paint()
      const next = Math.abs(goal - cur) <= LEAD ? holds.indexOf(goal) : -1
      if (next !== stopped) {
        stopped = next
        onStop(next)
      }
      // the fabric only lines up with the last still
      const dressed = hold === holds.length - 1 && sharp === 1
      if (dressed !== end) {
        end = dressed
        setDressed(dressed)
      }
      if (cur !== goal || fade > 0 || (sharp > 0 && sharp < 1)) raf = requestAnimationFrame(tick)
      else then = 0
    }
    const fit = () => {
      const [W, H] = build.size
      // no more px than the stills have, the browser scales it up from there
      const scale = Math.min(window.devicePixelRatio || 1, 2, 1 / Math.max(el.clientWidth / W, el.clientHeight / H))
      el.width = Math.round(el.clientWidth * scale)
      el.height = Math.round(el.clientHeight * scale)
      ctx.imageSmoothingQuality = 'high'
      // a new size clears the canvas
      dirty = true
      paint()
    }

    const resize = new ResizeObserver(fit)
    resize.observe(el)
    // frees the frames when ur far away
    const visible = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      kick()
    }, { rootMargin: '50% 0px' })
    visible.observe(el)
    wake.current = kick
    holds.forEach((_, i) => {
      fetch(`${build.dir}/scherp/${i + 1}.webp`, { signal: stop.signal })
        .then((r) => r.blob())
        .then((blob) => createImageBitmap(blob))
        .then((b) => {
          if (stop.signal.aborted) return b.close()
          stills[i] = b
          fresh()
        })
        .catch(() => {})
    })
    if (!calm) {
      loadFilm(build, stop.signal, fresh, () => {
        film = null
        fresh()
      })
        .then((f) => {
          if (stop.signal.aborted) return f?.close()
          film = f
          fresh()
        })
        .catch(() => {})
    }
    kick()
    return () => {
      cancelAnimationFrame(raf)
      stop.abort()
      resize.disconnect()
      visible.disconnect()
      wake.current = () => {}
      moving.current = false
      film?.close()
      for (const b of stills) b?.close()
    }
  }, [near, build, calm])

  const frame = size.w ? cover(size.w, size.h, build.size[0], build.size[1], focus) : null

  return (
    <div ref={ref} className="absolute inset-0">
      <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
      {near && frame && <Fabric build={build} config={config} frame={frame} on={dressed} />}
    </div>
  )
}

function Fabric({ build, config, frame, on }: {
  build: Build
  config: Config
  frame: { x: number; y: number; w: number; h: number }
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
    <div aria-hidden="true" data-aan={on || undefined} className="bouw-stof absolute"
      style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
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
