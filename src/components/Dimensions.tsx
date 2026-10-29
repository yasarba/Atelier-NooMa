import { G, endTop, frame } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import type { Config } from '../types'

// k = drawing units per px

interface DimProps {
  a: number
  b: number
  at: number
  from: number | [number, number]
  label: string
  k: number
}

const ends = (from: DimProps['from']) => (Array.isArray(from) ? from : [from, from])

function Tick({ x, y, k, vertical = false }: { x: number; y: number; k: number; vertical?: boolean }) {
  const t = 3.5 * k
  return <line x1={x - t} y1={vertical ? y - t : y + t} x2={x + t} y2={vertical ? y + t : y - t} className="dim-tick" />
}

function DimH({ a, b, at, from, label, k }: DimProps) {
  const [fa, fb] = ends(from)
  const dir = Math.sign(at - fa) || 1
  return (
    <g className="dim">
      <line x1={a} y1={fa + 3 * k * dir} x2={a} y2={at + 4 * k * dir} />
      <line x1={b} y1={fb + 3 * k * dir} x2={b} y2={at + 4 * k * dir} />
      <line x1={Math.min(a, b) - 4 * k} y1={at} x2={Math.max(a, b) + 4 * k} y2={at} />
      <Tick x={a} y={at} k={k} />
      <Tick x={b} y={at} k={k} />
      <text x={(a + b) / 2} y={at - 4.5 * k} fontSize={12 * k} strokeWidth={3.5 * k} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function DimV({ a, b, at, from, label, k }: DimProps) {
  const [fa, fb] = ends(from)
  const dir = Math.sign(at - fa) || 1
  return (
    <g className="dim">
      <line x1={fa + 3 * k * dir} y1={a} x2={at + 4 * k * dir} y2={a} />
      <line x1={fb + 3 * k * dir} y1={b} x2={at + 4 * k * dir} y2={b} />
      <line x1={at} y1={Math.min(a, b) - 4 * k} x2={at} y2={Math.max(a, b) + 4 * k} />
      <Tick x={at} y={a} k={k} vertical />
      <Tick x={at} y={b} k={k} vertical />
      <text transform={`translate(${at - 4.5 * k} ${(a + b) / 2}) rotate(-90)`} fontSize={12 * k}
        strokeWidth={3.5 * k} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function chain(c: Config) {
  const f = frame(c)
  const xs = [f.x0, f.seatsX, ...Array.from({ length: c.seats }, (_, i) => f.seatsX + (i + 1) * G.seatW), f.x1]
  return [...new Set(xs)].sort((p, q) => p - q)
}

export function FrontDims({ config, k }: { config: Config; k: number }) {
  const { t } = useI18n()
  const f = frame(config)
  const xs = chain(config)
  const seatLabel = k < 0.45 ? `${t('podium.zithoogte')} ${G.seatTop}` : String(G.seatTop)
  // height on the headrest side, thats the highest point
  const headLeft = config.left === 'head' && config.right !== 'head'
  const tall = headLeft
    ? { at: f.x0 - 18, edge: f.x0, back: f.seatsX, head: config.left === 'head' }
    : { at: f.x1 + 18, edge: f.x1, back: f.rightX, head: config.right === 'head' }
  const low = headLeft ? { at: f.x1 + 18, edge: f.x1 } : { at: f.x0 - 18, edge: f.x0 }

  return (
    <g>
      {xs.slice(1).map((x, i) => (
        <DimH key={x} a={xs[i]} b={x} at={16} from={0} label={String(Math.round(x - xs[i]))} k={k} />
      ))}
      <DimH a={f.x0} b={f.x1} at={-f.height - 18} from={[-endTop(config.left), -endTop(config.right)]}
        label={String(f.width)} k={k} />
      <DimV a={0} b={-f.height} at={tall.at} from={[tall.edge, tall.head ? tall.edge : tall.back]} label={String(f.height)} k={k} />
      <DimV a={0} b={-G.seatTop} at={low.at} from={low.edge} label={seatLabel} k={k} />
    </g>
  )
}

// brief = only width and depth, for the plan on the homepage
export function TopDims({ config, k, brief = false }: { config: Config; k: number; brief?: boolean }) {
  const f = frame(config)
  const xs = chain(config)
  const { w, d, gap } = G.stool

  return (
    <g>
      {!brief && xs.slice(1).map((x, i) => (
        <DimH key={x} a={xs[i]} b={x} at={-G.depth - 16} from={-G.depth} label={String(Math.round(x - xs[i]))} k={k} />
      ))}
      <DimH a={f.x0} b={f.x1} at={-G.depth - (brief ? 22 : 36)} from={-G.depth} label={String(f.width)} k={k} />
      <DimV a={0} b={-G.depth} at={f.x1 + 18} from={f.x1} label={String(G.depth)} k={k} />
      {config.stool && !brief && (
        <>
          <DimH a={-w / 2} b={w / 2} at={gap + d + 16} from={gap + d} label={String(w)} k={k} />
          <DimV a={gap + d} b={gap} at={w / 2 + 16} from={w / 2} label={String(d)} k={k} />
          <DimV a={gap} b={0} at={w / 2 + 16} from={w / 2} label={String(gap)} k={k} />
        </>
      )}
    </g>
  )
}
