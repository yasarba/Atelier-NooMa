import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Config } from '../../types'

type Box = [number, number, number, number]

export interface Build {
  // px of the sharp stills (fabric boxes too)
  size: [number, number]
  frames: number
  // last frame of each step
  holds: number[]
  lagen: Record<string, Box>
  dir: string
}

const DIR = './renders/modern/bouw'
// sofa spot in the frame (0 to 1)
const FOCUS = { breed: [0.6, 0.5], smal: [0.5, 0.4] }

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

// call wake after changing target
export function BuildRender({ build, portrait, target, wake, calm, config, label }: {
  build: Build
  portrait: boolean
  target: RefObject<number>
  wake: RefObject<() => void>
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
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: '0px 0px 25% 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!near || !el || !ctx) return
    const frames: HTMLImageElement[] = []
    const sharp: HTMLImageElement[] = []
    const all: HTMLImageElement[] = []
    const requested = new Set<number>()
    const last = build.holds.length - 1
    let cur = target.current
    let drawn: HTMLImageElement | undefined
    let dirty = true
    let end = false
    let raf = 0
    let then = 0

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const add = (list: HTMLImageElement[], i: number, src: string) => {
      const img = new Image()
      img.onload = () => {
        list[i] = img
        dirty = true
        kick()
      }
      img.src = src
      all.push(img)
    }
    const requestFrame = (i: number) => {
      if (i < 0 || i >= build.frames || requested.has(i)) return
      requested.add(i)
      add(frames, i, `${build.dir}/${String(i + 1).padStart(4, '0')}.webp`)
    }
    const draw = (img: HTMLImageElement) => {
      const b = cover(el.width, el.height, img.naturalWidth, img.naturalHeight, focus)
      ctx.drawImage(img, b.x, b.y, b.w, b.h)
      drawn = img
    }
    const pick = (f: number) => {
      for (let d = 0; d < build.frames; d++) {
        for (const g of d ? [f - d, f + d] : [f]) {
          const h = build.holds.indexOf(g)
          if (h >= 0 && sharp[h]) return sharp[h]
          if (frames[g]) return frames[g]
        }
      }
    }
    const tick = (now: number) => {
      raf = 0
      const goal = target.current
      // Load nearby frames on demand instead of decoding the full animation at once.
      if (!calm) {
        const center = Math.round(goal)
        for (let offset = -3; offset <= 3; offset++) requestFrame(center + offset)
      }
      // eases out the jumps of a scroll wheel
      const k = 1 - Math.pow(0.78, then ? Math.min(4, (now - then) / 16.7) : 1)
      then = now
      cur = calm || Math.abs(goal - cur) < 0.05 ? goal : cur + (goal - cur) * k
      const img = pick(Math.round(cur))
      if (img && (img !== drawn || dirty)) draw(img)
      dirty = false
      // the fabric only lines up with the very last frame
      const atEnd = Boolean(img) && (img === sharp[last] || img === frames[build.holds[last]])
      if (atEnd !== end) {
        end = atEnd
        setDressed(atEnd)
      }
      if (cur !== goal) raf = requestAnimationFrame(tick)
      else then = 0
    }
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(el.clientWidth * dpr)
      el.height = Math.round(el.clientHeight * dpr)
      ctx.imageSmoothingQuality = 'high'
      // a new size clears the canvas
      if (drawn) draw(drawn)
    }

    const observer = new ResizeObserver(fit)
    observer.observe(el)
    wake.current = kick
    if (!calm) requestFrame(0)
    build.holds.forEach((_, i) => add(sharp, i, `${build.dir}/scherp/${i + 1}.webp`))
    kick()
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      wake.current = () => {}
      for (const img of all) {
        img.onload = null
        // stops the download
        if (!img.complete) img.src = ''
      }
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
