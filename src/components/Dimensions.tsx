import { SIZES, getEndTop, measureFrame } from '../lib/geometry'
import { useI18n } from '../lib/i18n'
import type { Config } from '../types'

// the look of a dimension line, in px on screen (times unitsPerPx in the drawing):
// the tick, the gap between the sofa and the line, how far the lines run past each other, the label
const LINE = { tick: 3.5, gapToSofa: 3, overshoot: 4, labelGap: 4.5, fontSize: 12, labelHalo: 3.5 }
// how far from the sofa each line sits, in cm
const DISTANCE = { side: 18, chain: 16, total: 18, totalWithoutChain: 22, totalAboveChain: 36, stool: 16 }
// below this scale the seat height label has room for its word too
const WORDY_LABEL_BELOW = 0.45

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
  const tick = LINE.tick * unitsPerPx
  const rise = vertical ? -tick : tick
  return <line x1={x - tick} y1={y + rise} x2={x + tick} y2={y - rise} className="dim-tick" />
}

function HorizontalDimension({ start, end, at, from, label, unitsPerPx }: DimensionProps) {
  const [startFrom, endFrom] = splitFrom(from)
  const direction = Math.sign(at - startFrom) || 1
  return (
    <g className="dim">
      <line
        x1={start}
        y1={startFrom + LINE.gapToSofa * unitsPerPx * direction}
        x2={start}
        y2={at + LINE.overshoot * unitsPerPx * direction}
      />
      <line
        x1={end}
        y1={endFrom + LINE.gapToSofa * unitsPerPx * direction}
        x2={end}
        y2={at + LINE.overshoot * unitsPerPx * direction}
      />
      <line
        x1={Math.min(start, end) - LINE.overshoot * unitsPerPx}
        y1={at}
        x2={Math.max(start, end) + LINE.overshoot * unitsPerPx}
        y2={at}
      />
      <Tick x={start} y={at} unitsPerPx={unitsPerPx} />
      <Tick x={end} y={at} unitsPerPx={unitsPerPx} />
      <text
        x={(start + end) / 2}
        y={at - LINE.labelGap * unitsPerPx}
        fontSize={LINE.fontSize * unitsPerPx}
        strokeWidth={LINE.labelHalo * unitsPerPx}
        textAnchor="middle"
      >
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
      <line
        x1={startFrom + LINE.gapToSofa * unitsPerPx * direction}
        y1={start}
        x2={at + LINE.overshoot * unitsPerPx * direction}
        y2={start}
      />
      <line
        x1={endFrom + LINE.gapToSofa * unitsPerPx * direction}
        y1={end}
        x2={at + LINE.overshoot * unitsPerPx * direction}
        y2={end}
      />
      <line
        x1={at}
        y1={Math.min(start, end) - LINE.overshoot * unitsPerPx}
        x2={at}
        y2={Math.max(start, end) + LINE.overshoot * unitsPerPx}
      />
      <Tick x={at} y={start} unitsPerPx={unitsPerPx} vertical />
      <Tick x={at} y={end} unitsPerPx={unitsPerPx} vertical />
      <text
        transform={`translate(${at - LINE.labelGap * unitsPerPx} ${(start + end) / 2}) rotate(-90)`}
        fontSize={LINE.fontSize * unitsPerPx}
        strokeWidth={LINE.labelHalo * unitsPerPx}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  )
}

function getChainStops(config: Config) {
  const frame = measureFrame(config)
  const xs = [
    frame.x0,
    frame.seatsX,
    ...Array.from({ length: config.seats }, (_, i) => frame.seatsX + (i + 1) * SIZES.seatWidth),
    frame.x1,
  ]
  return [...new Set(xs)].sort((first, second) => first - second)
}

export function FrontDimensions({ config, unitsPerPx }: { config: Config; unitsPerPx: number }) {
  const { t } = useI18n()
  const frame = measureFrame(config)
  const xs = getChainStops(config)
  const seatLabel = unitsPerPx < WORDY_LABEL_BELOW ? `${t('stage.seatHeight')} ${SIZES.seatTop}` : String(SIZES.seatTop)
  // height on the headrest side, thats the highest point
  const headLeft = config.left === 'head' && config.right !== 'head'
  const tall = headLeft
    ? { at: frame.x0 - DISTANCE.side, edge: frame.x0, back: frame.seatsX, head: config.left === 'head' }
    : { at: frame.x1 + DISTANCE.side, edge: frame.x1, back: frame.rightX, head: config.right === 'head' }
  const low = headLeft
    ? { at: frame.x1 + DISTANCE.side, edge: frame.x1 }
    : { at: frame.x0 - DISTANCE.side, edge: frame.x0 }

  return (
    <g>
      {xs.slice(1).map((x, i) => (
        <HorizontalDimension
          key={x}
          start={xs[i]}
          end={x}
          at={DISTANCE.chain}
          from={0}
          label={String(Math.round(x - xs[i]))}
          unitsPerPx={unitsPerPx}
        />
      ))}
      <HorizontalDimension
        start={frame.x0}
        end={frame.x1}
        at={-frame.height - DISTANCE.total}
        from={[-getEndTop(config.left), -getEndTop(config.right)]}
        label={String(frame.width)}
        unitsPerPx={unitsPerPx}
      />
      <VerticalDimension
        start={0}
        end={-frame.height}
        at={tall.at}
        from={[tall.edge, tall.head ? tall.edge : tall.back]}
        label={String(frame.height)}
        unitsPerPx={unitsPerPx}
      />
      <VerticalDimension
        start={0}
        end={-SIZES.seatTop}
        at={low.at}
        from={low.edge}
        label={seatLabel}
        unitsPerPx={unitsPerPx}
      />
    </g>
  )
}

export function TopDimensions({
  config,
  unitsPerPx,
  widthAndDepthOnly = false,
}: {
  config: Config
  unitsPerPx: number
  widthAndDepthOnly?: boolean
}) {
  const frame = measureFrame(config)
  const xs = getChainStops(config)
  const { width, depth, gap } = SIZES.stool

  return (
    <g>
      {!widthAndDepthOnly &&
        xs
          .slice(1)
          .map((x, i) => (
            <HorizontalDimension
              key={x}
              start={xs[i]}
              end={x}
              at={-SIZES.depth - DISTANCE.chain}
              from={-SIZES.depth}
              label={String(Math.round(x - xs[i]))}
              unitsPerPx={unitsPerPx}
            />
          ))}
      <HorizontalDimension
        start={frame.x0}
        end={frame.x1}
        at={-SIZES.depth - (widthAndDepthOnly ? DISTANCE.totalWithoutChain : DISTANCE.totalAboveChain)}
        from={-SIZES.depth}
        label={String(frame.width)}
        unitsPerPx={unitsPerPx}
      />
      <VerticalDimension
        start={0}
        end={-SIZES.depth}
        at={frame.x1 + DISTANCE.side}
        from={frame.x1}
        label={String(SIZES.depth)}
        unitsPerPx={unitsPerPx}
      />
      {config.stool && !widthAndDepthOnly && (
        <>
          <HorizontalDimension
            start={-width / 2}
            end={width / 2}
            at={gap + depth + DISTANCE.stool}
            from={gap + depth}
            label={String(width)}
            unitsPerPx={unitsPerPx}
          />
          <VerticalDimension
            start={gap + depth}
            end={gap}
            at={width / 2 + DISTANCE.stool}
            from={width / 2}
            label={String(depth)}
            unitsPerPx={unitsPerPx}
          />
          <VerticalDimension
            start={gap}
            end={0}
            at={width / 2 + DISTANCE.stool}
            from={width / 2}
            label={String(gap)}
            unitsPerPx={unitsPerPx}
          />
        </>
      )}
    </g>
  )
}
