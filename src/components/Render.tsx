import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { DEFAULT_INTERIOR } from '../lib/config'
import type { Config } from '../types'
import { Thumb } from './SofaFront'

type Box = [number, number, number, number]

interface Manifest {
  size: [number, number]
  bg: string
  schaduw: Record<string, Box>
  lagen: Record<string, Box>
  // breed and smal, without extension
  video?: Record<string, string>
}

export interface Video {
  poster: string
  av1: string
  h264: string
}

const RENDERED: Record<string, string> = { jaren2020: 'modern' }

const cache = new Map<string, Promise<Manifest | null>>()
// so coming back has the render on frame 1
const done = new Map<string, Manifest | null>()
const loadedPhotos = new Set<string>()

function load(room: string) {
  if (!cache.has(room)) {
    // fails on file://
    const m = fetch(`./renders/${room}/manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
      .catch(() => null)
      .then((manifest) => {
        done.set(room, manifest)
        return manifest
      })
    cache.set(room, m)
  }
  return cache.get(room)!
}

// undefined while loading, null when this interior has no renders
export function useRender(interior: string) {
  const room = RENDERED[interior]
  const [state, setState] = useState<{ room: string; m: Manifest | null } | null>(() =>
    room && done.has(room) ? { room, m: done.get(room) ?? null } : null)
  useEffect(() => {
    if (!room) return
    let live = true
    load(room).then((m) => live && setState({ room, m }))
    return () => {
      live = false
    }
  }, [room])
  if (!room) return null
  return state?.room === room ? state.m : undefined
}

// null without a video or with reduced motion
export function useVideo(interior: string, portrait: boolean): Video | null {
  const m = useRender(interior)
  const file = m?.video?.[portrait ? 'smal' : 'breed']
  if (!file || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const base = `./renders/${RENDERED[interior]}/${file}`
  return { poster: `${base}.webp`, av1: `${base}-av1.mp4`, h264: `${base}.mp4` }
}

// extra: the video poster
export function useRenderLoaded(interior: string, config: Config, extra?: string) {
  const m = useRender(interior)
  const srcs = m ? [...files(interior, m, config), ...(extra ? [extra] : [])] : []
  const key = srcs.join(' ')
  const [loadedKey, setLoadedKey] = useState('')
  useEffect(() => {
    const todo = key ? key.split(' ').filter((src) => !loadedPhotos.has(src)) : []
    let live = true
    let left = todo.length
    for (const src of todo) {
      const img = new Image()
      img.onload = img.onerror = () => {
        loadedPhotos.add(src)
        if (--left === 0 && live) setLoadedKey(key)
      }
      img.src = src
    }
    return () => {
      live = false
    }
  }, [key])
  const allLoaded = loadedKey === key || srcs.every((src) => loadedPhotos.has(src))
  return m === null || (m !== undefined && allLoaded)
}

// all layers at once when loaded (one by one mixed two colours)
function useLoadedConfig(interior: string, m: Manifest | null | undefined, config: Config) {
  const [shown, setShown] = useState(config)
  const key = m ? files(interior, m, config).join(' ') : ''
  useEffect(() => {
    if (!key) return
    const todo = key.split(' ').filter((src) => !loadedPhotos.has(src))
    if (!todo.length) return setShown(config)
    let live = true
    let left = todo.length
    for (const src of todo) {
      const img = new Image()
      img.onload = img.onerror = () => {
        loadedPhotos.add(src)
        if (--left === 0 && live) setShown(config)
      }
      img.src = src
    }
    return () => {
      live = false
    }
  }, [key])
  return shown
}

function Layer({ src, box, size, className = '' }: { src: string; box: Box; size: [number, number]; className?: string }) {
  const [W, H] = size
  return (
    <img src={src} alt="" draggable={false} decoding="sync" className={className}
      style={{ left: `${(box[0] / W) * 100}%`, top: `${(box[1] / H) * 100}%`, width: `${(box[2] / W) * 100}%` }} />
  )
}

// back to front
function layers(config: Config) {
  const n = config.seats
  return [
    config.left !== 'open' && `links-${config.left}-${n}`,
    config.right !== 'open' && `rechts-${config.right}-${n}`,
    `onderstel-${n}`,
    `zit-${n}`,
    config.stool && 'voetenbank',
  ].filter((p): p is string => Boolean(p))
}

function pieces(interior: string, m: Manifest, config: Config) {
  const dir = `./renders/${RENDERED[interior]}`
  const fabric = `${config.material}/${config.color}`
  const shadow = `${config.seats}-${config.left}-${config.right}-${config.stool ? 1 : 0}`
  return {
    bg: `${dir}/${m.bg}`,
    shadow: m.schaduw[shadow] ? { src: `${dir}/schaduw/${shadow}.webp`, box: m.schaduw[shadow] } : null,
    parts: layers(config).flatMap((p) => {
      const box = m.lagen[`${fabric}/${p}`]
      return box ? [{ key: p, src: `${dir}/${fabric}/${p}.webp`, box }] : []
    }),
  }
}

function files(interior: string, m: Manifest, config: Config) {
  const { bg, shadow, parts } = pieces(interior, m, config)
  return [bg, ...(shadow ? [shadow.src] : []), ...parts.map((p) => p.src)]
}

// sofa spot in the render (0 to 1)
const FOCUS: [number, number] = [0.44, 0.7]

export function RenderedSofa({ interior, config, frame, label, focus = FOCUS }: {
  interior: string
  config: Config
  frame: { w: number; h: number }
  label: string
  focus?: [number, number]
}) {
  const m = useRender(interior)
  const shown = useLoadedConfig(interior, m, config)
  if (!m) return null
  const [W, H] = m.size
  const { bg, shadow, parts } = pieces(interior, m, shown)

  const scale = Math.max(frame.w / W, frame.h / H)
  const w = W * scale
  const h = H * scale
  const left = Math.min(0, Math.max(frame.w - w, frame.w / 2 - focus[0] * w))
  const top = Math.min(0, Math.max(frame.h - h, frame.h / 2 - focus[1] * h))

  return (
    <div className="render" role="img" aria-label={label} style={{ left, top, width: w, height: h }}>
      <img src={bg} alt="" draggable={false} className="inset-0 w-full" />
      {shadow && <Layer src={shadow.src} box={shadow.box} size={m.size} className="patch" />}
      {parts.map((p) => <Layer key={p.key} src={p.src} box={p.box} size={m.size} className="part-in" />)}
    </div>
  )
}

export function SofaCutout({ interior, config, aspect, fallback }: { interior: string; config: Config; aspect: number; fallback: ReactNode }) {
  const m = useRender(interior)
  // drawing only without renders
  if (m === null) return <>{fallback}</>
  if (!m) return null
  const dir = `./renders/${RENDERED[interior]}`
  const fabric = `${config.material}/${config.color}`
  const parts = layers(config).filter((p) => m.lagen[`${fabric}/${p}`])
  const boxes = parts.map((p) => m.lagen[`${fabric}/${p}`])
  const x0 = Math.min(...boxes.map((b) => b[0]))
  const y0 = Math.min(...boxes.map((b) => b[1]))
  const w = Math.max(...boxes.map((b) => b[0] + b[2])) - x0
  const h = Math.max(...boxes.map((b) => b[1] + b[3])) - y0

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative" style={{ aspectRatio: `${w} / ${h}`, ...(w / h >= aspect ? { width: '100%' } : { height: '100%' }) }}>
        {/* sync or cards flash after a filter */}
        {parts.map((p, i) => (
          <img key={p} src={`${dir}/${fabric}/${p}.webp`} alt="" draggable={false} decoding="sync" className="absolute block max-w-none"
            style={{ left: `${((boxes[i][0] - x0) / w) * 100}%`, top: `${((boxes[i][1] - y0) / h) * 100}%`, width: `${(boxes[i][2] / w) * 100}%` }} />
        ))}
      </div>
    </div>
  )
}

export function RoomArch({ config, label, className = '' }: { config: Config; label: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const m = useRender(DEFAULT_INTERIOR)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <span ref={ref} className={`arch relative block overflow-hidden ${m === null ? 'bg-paper' : 'bg-wall'} ${className}`}>
      {m === null ? (
        <span className="absolute inset-x-[9%] bottom-[20%] h-[30%]">
          <Thumb config={config} />
        </span>
      ) : (
        size.w > 0 && <RenderedSofa interior={DEFAULT_INTERIOR} config={config} frame={size} label={label} />
      )}
    </span>
  )
}
