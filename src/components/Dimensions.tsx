import { SIZES, getEndTop, measureFrame } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import type { Config } from '../types'

interface DimensionProps {
  start: number
  end: number
  at: number
  from: number | [number, number]
  label: string
  unitsPerPx: number
}

const splitFrom = (from: DimensionProps['from']) => (Array.isArray(from) ? from : [from, from])

interface TickProps {
  x: number
  y: number
  unitsPerPx: number
  vertical?: boolean
}

function Tick({ x, y, unitsPerPx, vertical = false }: TickProps) {
  const tick = 3.5 * unitsPerPx
  const rise = vertical ? -tick : tick
  return <line x1={x - tick} y1={y + rise} x2={x + tick} y2={y - rise} className="dim-tick" />
}

function HorizontalDimension({ start, end, at, from, label, unitsPerPx }: DimensionProps) {
  const [startFrom, endFrom] = splitFrom(from)
  const direction = Math.sign(at - startFrom) || 1
  return (
    <g className="dim">
      <line x1={start} y1={startFrom + 3 * unitsPerPx * direction} x2={start} y2={at + 4 * unitsPerPx * direction} />
      <line x1={end} y1={endFrom + 3 * unitsPerPx * direction} x2={end} y2={at + 4 * unitsPerPx * direction} />
      <line x1={Math.min(start, end) - 4 * unitsPerPx} y1={at} x2={Math.max(start, end) + 4 * unitsPerPx} y2={at} />
      <Tick x={start} y={at} unitsPerPx={unitsPerPx} />
      <Tick x={end} y={at} unitsPerPx={unitsPerPx} />
      <text x={(start + end) / 2} y={at - 4.5 * unitsPerPx} fontSize={12 * unitsPerPx} strokeWidth={3.5 * unitsPerPx} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function VerticalDimension({ start, end, at, from, label, unitsPerPx }: DimensionProps) {
  const [startFrom, endFrom] = splitFrom(from)
  const direction = Math.sign(at - startFrom) || 1
  return (
    <g className="dim">
      <line x1={startFrom + 3 * unitsPerPx * direction} y1={start} x2={at + 4 * unitsPerPx * direction} y2={start} />
      <line x1={endFrom + 3 * unitsPerPx * direction} y1={end} x2={at + 4 * unitsPerPx * direction} y2={end} />
      <line x1={at} y1={Math.min(start, end) - 4 * unitsPerPx} x2={at} y2={Math.max(start, end) + 4 * unitsPerPx} />
      <Tick x={at} y={start} unitsPerPx={unitsPerPx} vertical />
      <Tick x={at} y={end} unitsPerPx={unitsPerPx} vertical />
      <text transform={`translate(${at - 4.5 * unitsPerPx} ${(start + end) / 2}) rotate(-90)`} fontSize={12 * unitsPerPx}
        strokeWidth={3.5 * unitsPerPx} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function getChainStops(config: Config) {
  const frame = measureFrame(config)
  const xs = [frame.x0, frame.seatsX, ...Array.from({ length: config.seats }, (_, i) => frame.seatsX + (i + 1) * SIZES.seatWidth), frame.x1]
  return [...new Set(xs)].sort((first, second) => first - second)
}

export function FrontDimensions({ config, unitsPerPx }: { config: Config; unitsPerPx: number }) {
  const { t } = useI18n()
  const frame = measureFrame(config)
  const xs = getChainStops(config)
  const seatLabel = unitsPerPx < 0.45 ? `${t('podium.zithoogte')} ${SIZES.seatTop}` : String(SIZES.seatTop)
  // height on the headrest side, thats the highest point
  const headLeft = config.left === 'head' && config.right !== 'head'
  const tall = headLeft
    ? { at: frame.x0 - 18, edge: frame.x0, back: frame.seatsX, head: config.left === 'head' }
    : { at: frame.x1 + 18, edge: frame.x1, back: frame.rightX, head: config.right === 'head' }
  const low = headLeft ? { at: frame.x1 + 18, edge: frame.x1 } : { at: frame.x0 - 18, edge: frame.x0 }

  return (
    <g>
      {xs.slice(1).map((x, i) => (
        <HorizontalDimension key={x} start={xs[i]} end={x} at={16} from={0} label={String(Math.round(x - xs[i]))} unitsPerPx={unitsPerPx} />
      ))}
      <HorizontalDimension start={frame.x0} end={frame.x1} at={-frame.height - 18} from={[-getEndTop(config.left), -getEndTop(config.right)]}
        label={String(frame.width)} unitsPerPx={unitsPerPx} />
      <VerticalDimension start={0} end={-frame.height} at={tall.at} from={[tall.edge, tall.head ? tall.edge : tall.back]} label={String(frame.height)} unitsPerPx={unitsPerPx} />
      <VerticalDimension start={0} end={-SIZES.seatTop} at={low.at} from={low.edge} label={seatLabel} unitsPerPx={unitsPerPx} />
    </g>
  )
}

export function TopDimensions({ config, unitsPerPx, widthAndDepthOnly = false }: {
  config: Config
  unitsPerPx: number
  widthAndDepthOnly?: boolean
}) {
  const frame = measureFrame(config)
  const xs = getChainStops(config)
  const { width, depth, gap } = SIZES.stool

  return (
    <g>
      {!widthAndDepthOnly && xs.slice(1).map((x, i) => (
        <HorizontalDimension key={x} start={xs[i]} end={x} at={-SIZES.depth - 16} from={-SIZES.depth} label={String(Math.round(x - xs[i]))} unitsPerPx={unitsPerPx} />
      ))}
      <HorizontalDimension start={frame.x0} end={frame.x1} at={-SIZES.depth - (widthAndDepthOnly ? 22 : 36)} from={-SIZES.depth}
        label={String(frame.width)} unitsPerPx={unitsPerPx} />
      <VerticalDimension start={0} end={-SIZES.depth} at={frame.x1 + 18} from={frame.x1} label={String(SIZES.depth)} unitsPerPx={unitsPerPx} />
      {config.stool && !widthAndDepthOnly && (
        <>
          <HorizontalDimension start={-width / 2} end={width / 2} at={gap + depth + 16} from={gap + depth} label={String(width)} unitsPerPx={unitsPerPx} />
          <VerticalDimension start={gap + depth} end={gap} at={width / 2 + 16} from={width / 2} label={String(depth)} unitsPerPx={unitsPerPx} />
          <VerticalDimension start={gap} end={0} at={width / 2 + 16} from={width / 2} label={String(gap)} unitsPerPx={unitsPerPx} />
        </>
      )}
    </g>
  )
}
