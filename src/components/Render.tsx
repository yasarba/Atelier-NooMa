import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { DEFAULT_INTERIOR } from '../lib/config'
import { prefersReducedMotion } from '../lib/motion'
import type { Config } from '../types'
import { Thumb } from './SofaFront'

type Box = [number, number, number, number]

interface Manifest {
  size: [number, number]
  bg: string
  shadows: Record<string, Box>
  layers: Record<string, Box>
  // wide and narrow, without extension
  video?: Record<string, string>
}

export interface Video {
  poster: string
  av1: string
  h264: string
}

// interiors with a folder of renders, the others show the drawing
const RENDERED = ['modern']

const cache = new Map<string, Promise<Manifest | null>>()
// so coming back has the render on frame 1
const done = new Map<string, Manifest | null>()
const loadedPhotos = new Set<string>()

function loadManifest(room: string) {
  if (!cache.has(room)) {
    // fails on file://
    const request = fetch(`./renders/${room}/manifest.json`)
      .then((response) => (response.ok ? (response.json() as Promise<Manifest>) : null))
      .catch(() => null)
      .then((manifest) => {
        done.set(room, manifest)
        return manifest
      })
    cache.set(room, request)
  }
  return cache.get(room)!
}

// undefined while loading, null when this interior has no renders
export function useRender(interior: string) {
  const room = RENDERED.includes(interior) ? interior : null
  const [state, setState] = useState<{ room: string; manifest: Manifest | null } | null>(() =>
    room && done.has(room) ? { room, manifest: done.get(room) ?? null } : null,
  )
  useEffect(() => {
    if (!room) return
    let live = true
    loadManifest(room).then((manifest) => live && setState({ room, manifest }))
    return () => {
      live = false
    }
  }, [room])
  if (!room) return null
  return state?.room === room ? state.manifest : undefined
}

// null without a video or with reduced motion
export function useVideo(interior: string, portrait: boolean): Video | null {
  const manifest = useRender(interior)
  const file = manifest?.video?.[portrait ? 'narrow' : 'wide']
  if (!file || prefersReducedMotion()) return null
  const base = `./renders/${interior}/${file}`
  return { poster: `${base}.webp`, av1: `${base}-av1.mp4`, h264: `${base}.mp4` }
}

export function useRenderLoaded(interior: string, config: Config, poster?: string) {
  const manifest = useRender(interior)
  const posters = poster ? [poster] : []
  const srcs = manifest ? [...files(interior, manifest, config), ...posters] : []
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
  return manifest === null || (manifest !== undefined && allLoaded)
}

// all layers at once when loaded (one by one mixed two colours)
function useLoadedConfig(interior: string, manifest: Manifest | null | undefined, config: Config) {
  const [shown, setShown] = useState(config)
  const key = manifest ? files(interior, manifest, config).join(' ') : ''
  // reads the newest config, so a new config object with the same files doesnt restart the loading
  const showCurrent = useEffectEvent(() => setShown(config))
  useEffect(() => {
    if (!key) return
    const todo = key.split(' ').filter((src) => !loadedPhotos.has(src))
    // oxlint-disable-next-line react/set-state-in-effect -- cached layers swap here too, all swaps go one way
    if (!todo.length) return showCurrent()
    let live = true
    let left = todo.length
    for (const src of todo) {
      const img = new Image()
      img.onload = img.onerror = () => {
        loadedPhotos.add(src)
        if (--left === 0 && live) showCurrent()
      }
      img.src = src
    }
    return () => {
      live = false
    }
  }, [key])
  return shown
}

function Layer({
  src,
  box,
  size,
  className = '',
}: {
  src: string
  box: Box
  size: [number, number]
  className?: string
}) {
  const [imageWidth, imageHeight] = size
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      decoding="sync"
      className={className}
      style={{
        left: `${(box[0] / imageWidth) * 100}%`,
        top: `${(box[1] / imageHeight) * 100}%`,
        width: `${(box[2] / imageWidth) * 100}%`,
      }}
    />
  )
}

function layersBackToFront(config: Config) {
  const seats = config.seats
  return [
    config.left !== 'open' && `left-${config.left}-${seats}`,
    config.right !== 'open' && `right-${config.right}-${seats}`,
    `base-${seats}`,
    `seat-${seats}`,
    config.stool && 'stool',
  ].filter((layer): layer is string => Boolean(layer))
}

function pieces(interior: string, manifest: Manifest, config: Config) {
  const dir = `./renders/${interior}`
  const fabric = `${config.material}/${config.color}`
  const shadow = `${config.seats}-${config.left}-${config.right}-${config.stool ? 1 : 0}`
  return {
    bg: `${dir}/${manifest.bg}`,
    shadow: manifest.shadows[shadow] ? { src: `${dir}/shadows/${shadow}.webp`, box: manifest.shadows[shadow] } : null,
    parts: layersBackToFront(config).flatMap((layer) => {
      const box = manifest.layers[`${fabric}/${layer}`]
      return box ? [{ key: layer, src: `${dir}/${fabric}/${layer}.webp`, box }] : []
    }),
  }
}

function files(interior: string, manifest: Manifest, config: Config) {
  const { bg, shadow, parts } = pieces(interior, manifest, config)
  return [bg, ...(shadow ? [shadow.src] : []), ...parts.map((part) => part.src)]
}

// where the sofa sits in the render, 0 to 1 from the top left
const FOCUS = { x: 0.44, y: 0.7 }

export function RenderedSofa({
  interior,
  config,
  frame,
  label,
  focus = FOCUS,
}: {
  interior: string
  config: Config
  frame: { width: number; height: number }
  label: string
  focus?: { x: number; y: number }
}) {
  const manifest = useRender(interior)
  const shown = useLoadedConfig(interior, manifest, config)
  if (!manifest) return null
  const [imageWidth, imageHeight] = manifest.size
  const { bg, shadow, parts } = pieces(interior, manifest, shown)

  const scale = Math.max(frame.width / imageWidth, frame.height / imageHeight)
  const width = imageWidth * scale
  const height = imageHeight * scale
  const left = Math.min(0, Math.max(frame.width - width, frame.width / 2 - focus.x * width))
  const top = Math.min(0, Math.max(frame.height - height, frame.height / 2 - focus.y * height))

  return (
    <div className="render" role="img" aria-label={label} style={{ left, top, width, height }}>
      <img src={bg} alt="" draggable={false} className="inset-0 w-full" />
      {shadow && <Layer src={shadow.src} box={shadow.box} size={manifest.size} className="patch" />}
      {parts.map((part) => (
        <Layer key={part.key} src={part.src} box={part.box} size={manifest.size} className="part-in" />
      ))}
    </div>
  )
}

export function SofaCutout({
  interior,
  config,
  aspect,
  fallback,
}: {
  interior: string
  config: Config
  aspect: number
  fallback: ReactNode
}) {
  const manifest = useRender(interior)
  // the drawing only when there are no renders, never while they load
  if (manifest === null) return <>{fallback}</>
  if (!manifest) return null
  const dir = `./renders/${interior}`
  const fabric = `${config.material}/${config.color}`
  const parts = layersBackToFront(config).filter((layer) => manifest.layers[`${fabric}/${layer}`])
  const boxes = parts.map((layer) => manifest.layers[`${fabric}/${layer}`])
  const x0 = Math.min(...boxes.map((box) => box[0]))
  const y0 = Math.min(...boxes.map((box) => box[1]))
  const width = Math.max(...boxes.map((box) => box[0] + box[2])) - x0
  const height = Math.max(...boxes.map((box) => box[1] + box[3])) - y0

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="relative"
        style={{
          aspectRatio: `${width} / ${height}`,
          ...(width / height >= aspect ? { width: '100%' } : { height: '100%' }),
        }}
      >
        {/* decoding sync, async made the cards flash after a filter */}
        {parts.map((layer, i) => (
          <img
            key={layer}
            src={`${dir}/${fabric}/${layer}.webp`}
            alt=""
            draggable={false}
            decoding="sync"
            className="absolute block max-w-none"
            style={{
              left: `${((boxes[i][0] - x0) / width) * 100}%`,
              top: `${((boxes[i][1] - y0) / height) * 100}%`,
              width: `${(boxes[i][2] / width) * 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

export function RoomArch({ config, label, className = '' }: { config: Config; label: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const manifest = useRender(DEFAULT_INTERIOR)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <span
      ref={ref}
      className={`arch relative block overflow-hidden ${manifest === null ? 'bg-paper' : 'bg-wall'} ${className}`}
    >
      {manifest === null ? (
        <span className="absolute inset-x-[9%] bottom-[20%] h-[30%]">
          <Thumb config={config} />
        </span>
      ) : (
        size.width > 0 && <RenderedSofa interior={DEFAULT_INTERIOR} config={config} frame={size} label={label} />
      )}
    </span>
  )
}
