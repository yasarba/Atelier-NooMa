import type { ReactNode } from 'react'
import { SIZES, drawCushion, measureFrame, type Corners } from '../lib/geometry'
import type { Side } from '../lib/parts'
import type { Config } from '../types'

// everything in cm, seen from above with the back at the top

const CORNERS: Record<'backCushion' | 'seatCushion', Corners> = { backCushion: [6, 6, 4, 4], seatCushion: [5, 5, 8, 8] }
const END_CORNERS: Record<Side, Corners> = { left: [8, 4, 4, 8], right: [4, 8, 8, 4] }
// cushions sit this far inside their module, so two seats next to each other dont touch
const INSET = { backCushion: 0.5, seatCushion: 0.4 }
// gaps from the back: behind the back cushion, between the two cushions, in front of the seat cushion
const GAP = { behindBack: 2, betweenCushions: 1, front: 0.5 }
// the line along a headrest, this far in from the outside and from the ends
const HEAD_RIDGE = { inset: 10, endGap: 6 }
const STOOL = { corner: 11, seamInset: 6, seamCorner: 7 }
// parts come in from this far behind
const ENTER_FROM = 24

const Line = ({ path, detail = false }: { path: string; detail?: boolean }) => (
  <path d={path} className={detail ? 'ln-detail' : 'ln'} vectorEffect="non-scaling-stroke" />
)

function TopSeat() {
  const width = SIZES.seatWidth
  return (
    <>
      <Line
        path={drawCushion({
          x: INSET.backCushion,
          y: -SIZES.depth + GAP.behindBack,
          width: width - 2 * INSET.backCushion,
          height: SIZES.backDepth - GAP.behindBack,
          corners: CORNERS.backCushion,
        })}
      />
      <Line
        path={drawCushion({
          x: INSET.seatCushion,
          y: -SIZES.depth + SIZES.backDepth + GAP.betweenCushions,
          width: width - 2 * INSET.seatCushion,
          height: SIZES.depth - SIZES.backDepth - (GAP.betweenCushions + GAP.front),
          corners: CORNERS.seatCushion,
        })}
      />
    </>
  )
}

function TopEnd({ side, head }: { side: Side; head: boolean }) {
  const width = head ? SIZES.headWidth : SIZES.armWidth
  const ridge = side === 'left' ? HEAD_RIDGE.inset : width - HEAD_RIDGE.inset
  return (
    <>
      <Line path={drawCushion({ x: 0, y: -SIZES.depth, width, height: SIZES.depth, corners: END_CORNERS[side] })} />
      {head && <Line detail path={`M${ridge},${-SIZES.depth + HEAD_RIDGE.endGap}V${-HEAD_RIDGE.endGap}`} />}
    </>
  )
}

export function SofaTop({ config, animate = false }: { config: Config; animate?: boolean }) {
  const frame = measureFrame(config)
  const animatedClass = animate ? 'part' : undefined
  const { width, depth, gap } = SIZES.stool

  const parts: { key: string; on: boolean; x: number; node: ReactNode }[] = [
    ...[0, 1, 2].map((i) => ({
      key: `seat${i}`,
      on: i < config.seats,
      x: frame.seatsX + i * SIZES.seatWidth,
      node: <TopSeat />,
    })),
    {
      key: 'armL',
      on: config.left === 'arm',
      x: frame.seatsX - SIZES.armWidth,
      node: <TopEnd side="left" head={false} />,
    },
    { key: 'headL', on: config.left === 'head', x: frame.seatsX - SIZES.headWidth, node: <TopEnd side="left" head /> },
    { key: 'armR', on: config.right === 'arm', x: frame.rightX, node: <TopEnd side="right" head={false} /> },
    { key: 'headR', on: config.right === 'head', x: frame.rightX, node: <TopEnd side="right" head /> },
  ]

  return (
    <g>
      {parts.map((part) =>
        !part.on && !animate ? null : (
          <g
            key={part.key}
            className={animatedClass}
            aria-hidden={!part.on}
            style={{ transform: `translate(${part.x}px, ${part.on ? 0 : -ENTER_FROM}px)`, opacity: part.on ? 1 : 0 }}
          >
            {part.node}
          </g>
        ),
      )}
      {(config.stool || animate) && (
        <g
          className={animatedClass}
          aria-hidden={!config.stool}
          style={{ transform: `translate(0px, ${config.stool ? 0 : ENTER_FROM}px)`, opacity: config.stool ? 1 : 0 }}
        >
          <Line path={drawCushion({ x: -width / 2, y: gap, width, height: depth, corners: STOOL.corner })} />
          <Line
            detail
            path={drawCushion({
              x: -width / 2 + STOOL.seamInset,
              y: gap + STOOL.seamInset,
              width: width - 2 * STOOL.seamInset,
              height: depth - 2 * STOOL.seamInset,
              corners: STOOL.seamCorner,
            })}
          />
        </g>
      )}
    </g>
  )
}
