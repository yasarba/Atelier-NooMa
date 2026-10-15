import type { ReactNode } from 'react'
import { G, cushion, frame, type Corners } from '../lib/geometry'
import type { Config } from '../types'

const Line = ({ d, detail = false }: { d: string; detail?: boolean }) => (
  <path d={d} className={detail ? 'ln-detail' : 'ln'} vectorEffect="non-scaling-stroke" />
)

function TopSeat() {
  const w = G.seatW
  return (
    <>
      <Line d={cushion(0.5, -G.depth + 2, w - 1, G.backDepth - 2, [6, 6, 4, 4])} />
      <Line d={cushion(0.4, -G.depth + G.backDepth + 1, w - 0.8, G.depth - G.backDepth - 1.5, [5, 5, 8, 8])} />
    </>
  )
}

function TopEnd({ side, head }: { side: 'l' | 'r'; head: boolean }) {
  const w = head ? G.headW : G.armW
  const r: Corners = side === 'l' ? [8, 4, 4, 8] : [4, 8, 8, 4]
  const ridge = side === 'l' ? 10 : w - 10
  return (
    <>
      <Line d={cushion(0, -G.depth, w, G.depth, r)} />
      {head && <Line detail d={`M${ridge},${-G.depth + 6}V-6`} />}
    </>
  )
}

export function SofaTop({ config, animate = false }: { config: Config; animate?: boolean }) {
  const f = frame(config)
  const cls = animate ? 'part' : undefined
  const { w, d, gap } = G.stool

  const parts: { key: string; on: boolean; x: number; node: ReactNode }[] = [
    ...[0, 1, 2].map((i) => ({ key: `seat${i}`, on: i < config.seats, x: f.seatsX + i * G.seatW, node: <TopSeat /> })),
    { key: 'armL', on: config.left === 'arm', x: f.seatsX - G.armW, node: <TopEnd side="l" head={false} /> },
    { key: 'headL', on: config.left === 'head', x: f.seatsX - G.headW, node: <TopEnd side="l" head /> },
    { key: 'armR', on: config.right === 'arm', x: f.rightX, node: <TopEnd side="r" head={false} /> },
    { key: 'headR', on: config.right === 'head', x: f.rightX, node: <TopEnd side="r" head /> },
  ]

  return (
    <g>
      {parts.map((p) =>
        !p.on && !animate ? null : (
          <g key={p.key} className={cls} aria-hidden={!p.on}
            style={{ transform: `translate(${p.x}px, ${p.on ? 0 : -24}px)`, opacity: p.on ? 1 : 0 }}>
            {p.node}
          </g>
        ),
      )}
      {(config.stool || animate) && (
        <g className={cls} aria-hidden={!config.stool}
          style={{ transform: `translate(0px, ${config.stool ? 0 : 24}px)`, opacity: config.stool ? 1 : 0 }}>
          <Line d={cushion(-w / 2, gap, w, d, 11)} />
          <Line detail d={cushion(-w / 2 + 6, gap + 6, w - 12, d - 12, 7)} />
        </g>
      )}
    </g>
  )
}
