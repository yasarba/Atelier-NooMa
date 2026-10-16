import { useId, type ReactNode } from 'react'
import { MATERIALS, byId } from '../data/sofa'
import { G, cushion, frame } from '../lib/geometry'
import { LEG_W, STOOL_LEG_XS, armVolumes, baseVolumes, headVolumes, legXs, seatVolumes, stoolVolumes, type Box, type Side, type VolumeSpec } from '../lib/parts'
import type { Config } from '../types'

export type Highlight = 'seats' | 'left' | 'right' | 'stool' | null
type Group = Exclude<Highlight, null>
type Mode = 'room' | 'drawing' | 'thumb'

interface Ctx {
  mode: Mode
  texture: string
  sheen: boolean
  tone: string
}

// react ids have chars that break url(#...)
function useClipId() {
  return 'c' + useId().replace(/[^\w-]/g, '')
}

interface VolumeProps {
  d: string
  box: Box
  ctx: Ctx
  hl?: boolean
  fill?: string
  surface?: number
  shadeTop?: boolean
  crest?: boolean
}

function Volume({ d, box, ctx, hl = false, fill = `url(#${ctx.tone}-face)`, surface = 0, shadeTop = false, crest = false }: VolumeProps) {
  const id = useClipId()
  const { x, y, w, h } = box

  if (ctx.mode !== 'room') {
    return (
      <>
        <path d={d} className={hl ? 'ln ln-hl' : 'ln'} vectorEffect="non-scaling-stroke" />
        {ctx.mode === 'drawing' && surface > 0 && (
          <>
            <clipPath id={id}>
              <path d={d} />
            </clipPath>
            <line x1={x} x2={x + w} y1={y + surface} y2={y + surface} clipPath={`url(#${id})`}
              className="ln-detail" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </>
    )
  }

  const cover = { x: x - 3, width: w + 6 }
  const faceTop = y + surface
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect {...cover} y={y - 3} height={h + 6} fill={fill} />
        {surface > 0 && <rect {...cover} y={y - 3} height={3 + surface * 1.9} fill={`url(#${ctx.tone}-surface)`} />}
        {shadeTop && <rect {...cover} y={y - 1} height={6} fill="url(#ov-ao-top)" />}
        {crest && <rect {...cover} y={y - 1} height={12} fill="url(#ov-crest)" />}
        <ellipse cx={x + w / 2} cy={faceTop + (y + h - faceTop) * 0.38} rx={w * 0.42} ry={(y + h - faceTop) * 0.45}
          fill="url(#ov-puff)" />
        <rect {...cover} y={y - 3} height={h + 6} fill="url(#ov-sides)" />
        <rect {...cover} y={y - 3} height={h + 6} fill="url(#ov-light)" />
        <rect {...cover} y={y + h * 0.55} height={h * 0.45 + 3} fill="url(#ov-under)" />
        <rect {...cover} y={y - 3} height={h + 6} fill={ctx.texture} />
        {ctx.sheen && <rect {...cover} y={y - 3} height={h + 6} fill="url(#sheen)" />}
      </g>
    </>
  )
}

interface PartProps {
  ctx: Ctx
  hl: boolean
}

const Volumes = ({ specs, ...p }: PartProps & { specs: VolumeSpec[] }) => (
  <>
    {specs.map(({ name, fill, ...spec }) => (
      <Volume key={name} {...p} {...spec} fill={`url(#${p.ctx.tone}-${fill})`} />
    ))}
  </>
)

const Seat = (p: PartProps) => <Volumes {...p} specs={seatVolumes()} />
const Base = (p: PartProps) => <Volumes {...p} specs={baseVolumes()} />
const Arm = ({ side, ...p }: PartProps & { side: Side }) => <Volumes {...p} specs={armVolumes(side)} />
const Head = ({ side, ...p }: PartProps & { side: Side }) => <Volumes {...p} specs={headVolumes(side)} />

function Stool(p: PartProps) {
  return (
    <>
      <Legs ctx={p.ctx} xs={STOOL_LEG_XS} />
      <Volumes {...p} specs={stoolVolumes()} />
    </>
  )
}

function Legs({ ctx, xs, className }: { ctx: Ctx; xs: number[]; className?: string }) {
  return (
    <>
      {xs.map((x) => {
        const geometry = { x: x - LEG_W / 2, y: -G.legH, width: LEG_W, height: G.legH, style: { x: x - LEG_W / 2 } }
        return ctx.mode === 'room'
          ? <rect key={x} {...geometry} fill="url(#plinth)" className={className} />
          : <rect key={x} {...geometry} className={['ln', className].filter(Boolean).join(' ')} vectorEffect="non-scaling-stroke" />
      })}
    </>
  )
}

interface Props {
  config: Config
  mode: Mode
  highlight?: Highlight | Group[]
  animate?: boolean
  tone?: string
  show?: Partial<Record<Group, boolean>> // homepage hides modules to build the sofa up
}

export function SofaFront({ config, mode, highlight = null, animate = false, tone = 'fab', show = {} }: Props) {
  const f = frame(config)
  const texture = byId(MATERIALS, config.material).texture
  const ctx: Ctx = { mode, texture: `url(#tex-${texture})`, sheen: texture === 'velvet', tone }
  const cls = animate ? 'part' : undefined
  const stoolY = mode === 'room' ? 16 : 0
  const shown = (group: Group) => show[group] ?? true
  const lit = (group: Group) => (Array.isArray(highlight) ? highlight.includes(group) : highlight === group)
  const stool = config.stool && shown('stool')

  const parts: { key: string; group: Group; on: boolean; x: number; dx: number; node: (hl: boolean) => ReactNode }[] = [
    ...[0, 1, 2].map((i) => ({
      key: `seat${i}`,
      group: 'seats' as const,
      on: i < config.seats && shown('seats'),
      x: f.seatsX + i * G.seatW,
      dx: 0,
      node: (hl: boolean) => <Seat ctx={ctx} hl={hl} />,
    })),
    { key: 'armL', group: 'left', on: config.left === 'arm' && shown('left'), x: f.seatsX - G.armW, dx: -18, node: (hl) => <Arm side="l" ctx={ctx} hl={hl} /> },
    { key: 'headL', group: 'left', on: config.left === 'head' && shown('left'), x: f.seatsX - G.headW, dx: -18, node: (hl) => <Head side="l" ctx={ctx} hl={hl} /> },
    { key: 'armR', group: 'right', on: config.right === 'arm' && shown('right'), x: f.rightX, dx: 18, node: (hl) => <Arm side="r" ctx={ctx} hl={hl} /> },
    { key: 'headR', group: 'right', on: config.right === 'head' && shown('right'), x: f.rightX, dx: 18, node: (hl) => <Head side="r" ctx={ctx} hl={hl} /> },
  ]

  const ghost = (d: string) => <path d={d} className="ln-ghost" vectorEffect="non-scaling-stroke" />

  return (
    <g>
      {mode === 'room' && (
        <>
          <ellipse cx={0} cy={2} rx={50} ry={8} fill="url(#floor-shadow)" className={cls}
            style={{ transform: `scaleX(${(f.width + 30) / 100})` }} />
          <ellipse cx={0} cy={0.6} rx={50} ry={2.2} fill="url(#floor-shadow)" className={cls}
            style={{ transform: `scaleX(${(f.width - 6) / 100})` }} />
        </>
      )}
      {mode === 'thumb' && (
        <line className="ln-floor" x1={f.x0 - 10} x2={f.x1 + 10} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
      )}

      <Legs ctx={ctx} xs={legXs(config)} className={cls} />
      {[0, 1, 2].map((i) =>
        i >= config.seats && !animate ? null : (
          <g key={`base${i}`} className={cls} aria-hidden={i >= config.seats}
            style={{ transform: `translate(${f.seatsX + i * G.seatW}px, 0px)`, opacity: i < config.seats ? 1 : 0 }}>
            <Base ctx={ctx} hl={false} />
          </g>
        ),
      )}

      {parts.map((p) =>
        !p.on && !animate ? null : (
          <g key={p.key} className={cls} aria-hidden={!p.on}
            style={{
              transform: p.on ? `translate(${p.x}px, 0px)` : `translate(${p.x + p.dx}px, -34px)`,
              opacity: p.on ? 1 : 0,
            }}>
            {p.node(lit(p.group))}
          </g>
        ),
      )}

      {mode === 'thumb' && lit('left') && config.left === 'open' &&
        ghost(cushion(f.seatsX - G.armW, -G.armTop, G.armW, G.armTop - G.legH, [7, 4, 3, 3]))}
      {mode === 'thumb' && lit('right') && config.right === 'open' &&
        ghost(cushion(f.rightX, -G.armTop, G.armW, G.armTop - G.legH, [4, 7, 3, 3]))}
      {mode === 'thumb' && lit('stool') && !config.stool &&
        ghost(cushion(-G.stool.w / 2, -G.stool.h, G.stool.w, G.stool.h - G.legH, 6))}

      {mode === 'room' && (
        <ellipse cx={0} cy={stoolY + 1} rx={44} ry={5} fill="url(#floor-shadow)" className={cls}
          style={{ opacity: stool ? 1 : 0 }} />
      )}
      {(stool || animate) && (
        <g className={cls} aria-hidden={!stool}
          style={{ transform: `translate(0px, ${stoolY + (stool ? 0 : 26)}px)`, opacity: stool ? 1 : 0 }}>
          <Stool ctx={ctx} hl={lit('stool')} />
        </g>
      )}
    </g>
  )
}

export function Thumb({ config, highlight = null }: { config: Config; highlight?: Highlight }) {
  return (
    <svg viewBox="-154 -96 308 108" className="thumb h-full w-full" aria-hidden="true" focusable="false">
      <SofaFront config={config} mode="thumb" highlight={highlight} />
    </svg>
  )
}
