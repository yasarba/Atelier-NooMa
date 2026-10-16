import { useEffect, useState, type ReactNode } from 'react'
import type { Config } from '../types'

type Box = [number, number, number, number]

interface Manifest {
  size: [number, number]
  bg: string
  schaduw: Record<string, Box>
  lagen: Record<string, Box>
}

// interiors that have renders, the others stay drawn
const RENDERED: Record<string, string> = { jaren2020: 'modern' }

const cache = new Map<string, Promise<Manifest | null>>()

function load(room: string) {
  if (!cache.has(room)) {
    // fails on file:// (the one-file build), then the drawing just stays
    const m = fetch(`./renders/${room}/manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
      .catch(() => null)
    cache.set(room, m)
  }
  return cache.get(room)!
}

// undefined while loading, null when this interior has no renders
export function useRender(interior: string) {
  const room = RENDERED[interior]
  const [state, setState] = useState<{ room: string; m: Manifest | null } | null>(null)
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

function Layer({ src, box, size, className = '' }: { src: string; box: Box; size: [number, number]; className?: string }) {
  // keep the old image until the new one is loaded, so switching fabric never flashes
  const [shown, setShown] = useState(src)
  useEffect(() => {
    if (src === shown) return
    const img = new Image()
    img.onload = () => setShown(src)
    img.src = src
  }, [src, shown])
  const [W, H] = size
  return (
    <img src={shown} alt="" draggable={false} className={className}
      style={{ left: `${(box[0] / W) * 100}%`, top: `${(box[1] / H) * 100}%`, width: `${(box[2] / W) * 100}%` }} />
  )
}

// back to front: the arms sit behind the cushions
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

// where the sofa sits in the render, as a fraction of the image
const FOCUS: [number, number] = [0.44, 0.7]

export function RenderedSofa({ interior, config, frame, label, focus = FOCUS }: {
  interior: string
  config: Config
  frame: { w: number; h: number }
  label: string
  focus?: [number, number]
}) {
  const m = useRender(interior)
  if (!m) return null
  const dir = `./renders/${RENDERED[interior]}`
  const [W, H] = m.size
  const n = config.seats
  const fabric = `${config.material}/${config.color}`

  // cover the frame, with the sofa as close to the middle as the image allows
  const scale = Math.max(frame.w / W, frame.h / H)
  const w = W * scale
  const h = H * scale
  const left = Math.min(0, Math.max(frame.w - w, frame.w / 2 - focus[0] * w))
  const top = Math.min(0, Math.max(frame.h - h, frame.h / 2 - focus[1] * h))

  const parts = layers(config)
  const shadow = `${n}-${config.left}-${config.right}-${config.stool ? 1 : 0}`

  return (
    <div className="render" role="img" aria-label={label} style={{ left, top, width: w, height: h }}>
      <img src={`${dir}/${m.bg}`} alt="" draggable={false} className="inset-0 w-full" />
      {m.schaduw[shadow] && <Layer src={`${dir}/schaduw/${shadow}.webp`} box={m.schaduw[shadow]} size={m.size} className="patch" />}
      {parts.map((p) => {
        const box = m.lagen[`${fabric}/${p}`]
        return box && <Layer key={p} src={`${dir}/${fabric}/${p}.webp`} box={box} size={m.size} className="part-in" />
      })}
    </div>
  )
}

// just the sofa, no room around it, fitted into a frame with this aspect
export function SofaCutout({ interior, config, aspect, fallback }: { interior: string; config: Config; aspect: number; fallback: ReactNode }) {
  const m = useRender(interior)
  if (!m) return <>{fallback}</>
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
        {parts.map((p, i) => (
          <img key={p} src={`${dir}/${fabric}/${p}.webp`} alt="" draggable={false} className="absolute block max-w-none"
            style={{ left: `${((boxes[i][0] - x0) / w) * 100}%`, top: `${((boxes[i][1] - y0) / h) * 100}%`, width: `${(boxes[i][2] / w) * 100}%` }} />
        ))}
      </div>
    </div>
  )
}
