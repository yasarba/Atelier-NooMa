import type { ReactNode } from 'react'
import { SIZES, drawCushion, measureFrame, type Corners } from '../lib/geometry'
import type { Config } from '../types'

const Line = ({ path, detail = false }: { path: string; detail?: boolean }) => (
  <path d={path} className={detail ? 'ln-detail' : 'ln'} vectorEffect="non-scaling-stroke" />
)

function TopSeat() {
  const width = SIZES.seatWidth
  return (
    <>
      <Line path={drawCushion(0.5, -SIZES.depth + 2, width - 1, SIZES.backDepth - 2, [6, 6, 4, 4])} />
      <Line path={drawCushion(0.4, -SIZES.depth + SIZES.backDepth + 1, width - 0.8, SIZES.depth - SIZES.backDepth - 1.5, [5, 5, 8, 8])} />
    </>
  )
}

function TopEnd({ side, head }: { side: 'l' | 'r'; head: boolean }) {
  const width = head ? SIZES.headWidth : SIZES.armWidth
  const corners: Corners = side === 'l' ? [8, 4, 4, 8] : [4, 8, 8, 4]
  const ridge = side === 'l' ? 10 : width - 10
  return (
    <>
      <Line path={drawCushion(0, -SIZES.depth, width, SIZES.depth, corners)} />
      {head && <Line detail path={`M${ridge},${-SIZES.depth + 6}V-6`} />}
    </>
  )
}

export function SofaTop({ config, animate = false }: { config: Config; animate?: boolean }) {
  const frame = measureFrame(config)
  const animatedClass = animate ? 'part' : undefined
  const { width, depth, gap } = SIZES.stool

  const parts: { key: string; on: boolean; x: number; node: ReactNode }[] = [
    ...[0, 1, 2].map((i) => ({ key: `seat${i}`, on: i < config.seats, x: frame.seatsX + i * SIZES.seatWidth, node: <TopSeat /> })),
    { key: 'armL', on: config.left === 'arm', x: frame.seatsX - SIZES.armWidth, node: <TopEnd side="l" head={false} /> },
    { key: 'headL', on: config.left === 'head', x: frame.seatsX - SIZES.headWidth, node: <TopEnd side="l" head /> },
    { key: 'armR', on: config.right === 'arm', x: frame.rightX, node: <TopEnd side="r" head={false} /> },
    { key: 'headR', on: config.right === 'head', x: frame.rightX, node: <TopEnd side="r" head /> },
  ]

  return (
    <g>
      {parts.map((part) =>
        !part.on && !animate ? null : (
          <g key={part.key} className={animatedClass} aria-hidden={!part.on}
            style={{ transform: `translate(${part.x}px, ${part.on ? 0 : -24}px)`, opacity: part.on ? 1 : 0 }}>
            {part.node}
          </g>
        ),
      )}
      {(config.stool || animate) && (
        <g className={animatedClass} aria-hidden={!config.stool}
          style={{ transform: `translate(0px, ${config.stool ? 0 : 24}px)`, opacity: config.stool ? 1 : 0 }}>
          <Line path={drawCushion(-width / 2, gap, width, depth, 11)} />
          <Line detail path={drawCushion(-width / 2 + 6, gap + 6, width - 12, depth - 12, 7)} />
        </g>
      )}
    </g>
  )
}
