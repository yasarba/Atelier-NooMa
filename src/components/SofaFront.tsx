import { useId, type ReactNode } from 'react'
import { MATERIALS, byId } from '../data/sofa'
import { SIZES, drawCushion, measureFrame } from '../lib/geometry'
import { LEG_WIDTH, STOOL_LEG_XS, armVolumes, baseVolumes, headVolumes, legXs, seatVolumes, stoolVolumes, type Box, type Side, type VolumeSpec } from '../lib/parts'
import type { Config } from '../types'

export type Highlight = 'seats' | 'left' | 'right' | 'stool' | null
type Group = Exclude<Highlight, null>
type Mode = 'room' | 'drawing' | 'thumb'

interface DrawContext {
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
  path: string
  box: Box
  context: DrawContext
  highlighted?: boolean
  fill?: string
  surface?: number
  shadeTop?: boolean
  crest?: boolean
}

function Volume({ path, box, context, highlighted = false, fill = `url(#${context.tone}-face)`, surface = 0, shadeTop = false, crest = false }: VolumeProps) {
  const id = useClipId()
  const { x, y, width, height } = box

  if (context.mode !== 'room') {
    return (
      <>
        <path d={path} className={highlighted ? 'ln ln-hl' : 'ln'} vectorEffect="non-scaling-stroke" />
        {context.mode === 'drawing' && surface > 0 && (
          <>
            <clipPath id={id}>
              <path d={path} />
            </clipPath>
            <line x1={x} x2={x + width} y1={y + surface} y2={y + surface} clipPath={`url(#${id})`}
              className="ln-detail" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </>
    )
  }

  const cover = { x: x - 3, width: width + 6 }
  const faceTop = y + surface
  return (
    <>
      <clipPath id={id}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect {...cover} y={y - 3} height={height + 6} fill={fill} />
        {surface > 0 && <rect {...cover} y={y - 3} height={3 + surface * 1.9} fill={`url(#${context.tone}-surface)`} />}
        {shadeTop && <rect {...cover} y={y - 1} height={6} fill="url(#ov-ao-top)" />}
        {crest && <rect {...cover} y={y - 1} height={12} fill="url(#ov-crest)" />}
        <ellipse cx={x + width / 2} cy={faceTop + (y + height - faceTop) * 0.38} rx={width * 0.42} ry={(y + height - faceTop) * 0.45}
          fill="url(#ov-puff)" />
        <rect {...cover} y={y - 3} height={height + 6} fill="url(#ov-sides)" />
        <rect {...cover} y={y - 3} height={height + 6} fill="url(#ov-light)" />
        <rect {...cover} y={y + height * 0.55} height={height * 0.45 + 3} fill="url(#ov-under)" />
        <rect {...cover} y={y - 3} height={height + 6} fill={context.texture} />
        {context.sheen && <rect {...cover} y={y - 3} height={height + 6} fill="url(#sheen)" />}
      </g>
    </>
  )
}

interface PartProps {
  context: DrawContext
  highlighted: boolean
}

const Volumes = ({ specs, ...props }: PartProps & { specs: VolumeSpec[] }) => (
  <>
    {specs.map(({ name, fill, ...spec }) => (
      <Volume key={name} {...props} {...spec} fill={`url(#${props.context.tone}-${fill})`} />
    ))}
  </>
)

const Seat = (props: PartProps) => <Volumes {...props} specs={seatVolumes()} />
const Base = (props: PartProps) => <Volumes {...props} specs={baseVolumes()} />
const Arm = ({ side, ...props }: PartProps & { side: Side }) => <Volumes {...props} specs={armVolumes(side)} />
const Head = ({ side, ...props }: PartProps & { side: Side }) => <Volumes {...props} specs={headVolumes(side)} />

function Stool(props: PartProps) {
  return (
    <>
      <Legs context={props.context} xs={STOOL_LEG_XS} />
      <Volumes {...props} specs={stoolVolumes()} />
    </>
  )
}

function Legs({ context, xs, className }: { context: DrawContext; xs: number[]; className?: string }) {
  return (
    <>
      {xs.map((x) => {
        const geometry = { x: x - LEG_WIDTH / 2, y: -SIZES.legHeight, width: LEG_WIDTH, height: SIZES.legHeight, style: { x: x - LEG_WIDTH / 2 } }
        return context.mode === 'room'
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
  show?: Partial<Record<Group, boolean>> // the homepage build-up hides modules
}

export function SofaFront({ config, mode, highlight = null, animate = false, tone = 'fab', show = {} }: Props) {
  const frame = measureFrame(config)
  const texture = byId(MATERIALS, config.material).texture
  const context: DrawContext = { mode, texture: `url(#tex-${texture})`, sheen: texture === 'velvet', tone }
  const animatedClass = animate ? 'part' : undefined
  const stoolY = mode === 'room' ? 16 : 0
  const shown = (group: Group) => show[group] ?? true
  const lit = (group: Group) => (Array.isArray(highlight) ? highlight.includes(group) : highlight === group)
  const stool = config.stool && shown('stool')

  const parts: { key: string; group: Group; on: boolean; x: number; dx: number; node: (highlighted: boolean) => ReactNode }[] = [
    ...[0, 1, 2].map((i) => ({
      key: `seat${i}`,
      group: 'seats' as const,
      on: i < config.seats && shown('seats'),
      x: frame.seatsX + i * SIZES.seatWidth,
      dx: 0,
      node: (highlighted: boolean) => <Seat context={context} highlighted={highlighted} />,
    })),
    { key: 'armL', group: 'left', on: config.left === 'arm' && shown('left'), x: frame.seatsX - SIZES.armWidth, dx: -18, node: (highlighted) => <Arm side="l" context={context} highlighted={highlighted} /> },
    { key: 'headL', group: 'left', on: config.left === 'head' && shown('left'), x: frame.seatsX - SIZES.headWidth, dx: -18, node: (highlighted) => <Head side="l" context={context} highlighted={highlighted} /> },
    { key: 'armR', group: 'right', on: config.right === 'arm' && shown('right'), x: frame.rightX, dx: 18, node: (highlighted) => <Arm side="r" context={context} highlighted={highlighted} /> },
    { key: 'headR', group: 'right', on: config.right === 'head' && shown('right'), x: frame.rightX, dx: 18, node: (highlighted) => <Head side="r" context={context} highlighted={highlighted} /> },
  ]

  const ghost = (path: string) => <path d={path} className="ln-ghost" vectorEffect="non-scaling-stroke" />

  return (
    <g>
      {mode === 'room' && (
        <>
          <ellipse cx={0} cy={2} rx={50} ry={8} fill="url(#floor-shadow)" className={animatedClass}
            style={{ transform: `scaleX(${(frame.width + 30) / 100})` }} />
          <ellipse cx={0} cy={0.6} rx={50} ry={2.2} fill="url(#floor-shadow)" className={animatedClass}
            style={{ transform: `scaleX(${(frame.width - 6) / 100})` }} />
        </>
      )}
      {mode === 'thumb' && (
        <line className="ln-floor" x1={frame.x0 - 10} x2={frame.x1 + 10} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
      )}

      <Legs context={context} xs={legXs(config)} className={animatedClass} />
      {[0, 1, 2].map((i) =>
        i >= config.seats && !animate ? null : (
          <g key={`base${i}`} className={animatedClass} aria-hidden={i >= config.seats}
            style={{ transform: `translate(${frame.seatsX + i * SIZES.seatWidth}px, 0px)`, opacity: i < config.seats ? 1 : 0 }}>
            <Base context={context} highlighted={false} />
          </g>
        ),
      )}

      {parts.map((part) =>
        !part.on && !animate ? null : (
          <g key={part.key} className={animatedClass} aria-hidden={!part.on}
            style={{
              transform: part.on ? `translate(${part.x}px, 0px)` : `translate(${part.x + part.dx}px, -34px)`,
              opacity: part.on ? 1 : 0,
            }}>
            {part.node(lit(part.group))}
          </g>
        ),
      )}

      {mode === 'thumb' && lit('left') && config.left === 'open' &&
        ghost(drawCushion(frame.seatsX - SIZES.armWidth, -SIZES.armTop, SIZES.armWidth, SIZES.armTop - SIZES.legHeight, [7, 4, 3, 3]))}
      {mode === 'thumb' && lit('right') && config.right === 'open' &&
        ghost(drawCushion(frame.rightX, -SIZES.armTop, SIZES.armWidth, SIZES.armTop - SIZES.legHeight, [4, 7, 3, 3]))}
      {mode === 'thumb' && lit('stool') && !config.stool &&
        ghost(drawCushion(-SIZES.stool.width / 2, -SIZES.stool.height, SIZES.stool.width, SIZES.stool.height - SIZES.legHeight, 6))}

      {mode === 'room' && (
        <ellipse cx={0} cy={stoolY + 1} rx={44} ry={5} fill="url(#floor-shadow)" className={animatedClass}
          style={{ opacity: stool ? 1 : 0 }} />
      )}
      {(stool || animate) && (
        <g className={animatedClass} aria-hidden={!stool}
          style={{ transform: `translate(0px, ${stoolY + (stool ? 0 : 26)}px)`, opacity: stool ? 1 : 0 }}>
          <Stool context={context} highlighted={lit('stool')} />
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
