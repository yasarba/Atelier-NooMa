import { useId, type ReactNode } from 'react'
import { MATERIALS, byId } from '../data/sofa'
import { SIZES, drawCushion, measureFrame } from '../lib/geometry'
import {
  ARM_CORNERS,
  LEG_WIDTH,
  STOOL_LEG_XS,
  armVolumes,
  baseVolumes,
  headVolumes,
  legXs,
  seatVolumes,
  stoolVolumes,
  type Box,
  type Side,
  type VolumeSpec,
} from '../lib/parts'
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

// in cm. shading spills this far past each edge, so no hairline shows along the clip
const BLEED = 3
// the drawn shading of a cushion, in cm or as parts of its height and width
const SHADING = {
  surfaceStretch: 1.9,
  edgeShadow: 6,
  crest: 12,
  puffCenter: 0.38,
  puffWidth: 0.42,
  puffHeight: 0.45,
  underFrom: 0.55,
  under: 0.45,
}
// where a part comes from when it appears: arms from the side, the rest from above, the stool from behind
const ENTER_FROM = { side: 18, above: 34, behind: 26 }
// in the room the stool stands in front of the sofa, so lower in the picture
const STOOL_FORWARD_IN_ROOM = 16
// floor shadows: an ellipse 100 wide, stretched to the sofa plus overhang
const SHADOW_WIDTH = 100
const FLOOR_SHADOW = {
  soft: { y: 2, height: 8, overhang: 30 },
  contact: { y: 0.6, height: 2.2, overhang: -6 },
  stool: { width: 44, height: 5 },
}
// the floor line in the small drawings runs this far past the sofa
const FLOOR_LINE_OVERHANG = 10
const GHOST_STOOL_CORNER = 6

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

function Volume({
  path,
  box,
  context,
  highlighted = false,
  fill = `url(#${context.tone}-face)`,
  surface = 0,
  shadeTop = false,
  crest = false,
}: VolumeProps) {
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
            <line
              x1={x}
              x2={x + width}
              y1={y + surface}
              y2={y + surface}
              clipPath={`url(#${id})`}
              className="ln-detail"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </>
    )
  }

  const cover = { x: x - BLEED, width: width + 2 * BLEED }
  const faceTop = y + surface
  return (
    <>
      <clipPath id={id}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect {...cover} y={y - BLEED} height={height + 2 * BLEED} fill={fill} />
        {surface > 0 && (
          <rect
            {...cover}
            y={y - BLEED}
            height={BLEED + surface * SHADING.surfaceStretch}
            fill={`url(#${context.tone}-surface)`}
          />
        )}
        {shadeTop && <rect {...cover} y={y - 1} height={SHADING.edgeShadow} fill="url(#ov-ao-top)" />}
        {crest && <rect {...cover} y={y - 1} height={SHADING.crest} fill="url(#ov-crest)" />}
        <ellipse
          cx={x + width / 2}
          cy={faceTop + (y + height - faceTop) * SHADING.puffCenter}
          rx={width * SHADING.puffWidth}
          ry={(y + height - faceTop) * SHADING.puffHeight}
          fill="url(#ov-puff)"
        />
        <rect {...cover} y={y - BLEED} height={height + 2 * BLEED} fill="url(#ov-sides)" />
        <rect {...cover} y={y - BLEED} height={height + 2 * BLEED} fill="url(#ov-light)" />
        <rect
          {...cover}
          y={y + height * SHADING.underFrom}
          height={height * SHADING.under + BLEED}
          fill="url(#ov-under)"
        />
        <rect {...cover} y={y - BLEED} height={height + 2 * BLEED} fill={context.texture} />
        {context.sheen && <rect {...cover} y={y - BLEED} height={height + 2 * BLEED} fill="url(#sheen)" />}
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
        const geometry = {
          x: x - LEG_WIDTH / 2,
          y: -SIZES.legHeight,
          width: LEG_WIDTH,
          height: SIZES.legHeight,
          style: { x: x - LEG_WIDTH / 2 },
        }
        return context.mode === 'room' ? (
          <rect key={x} {...geometry} fill="url(#plinth)" className={className} />
        ) : (
          <rect
            key={x}
            {...geometry}
            className={['ln', className].filter(Boolean).join(' ')}
            vectorEffect="non-scaling-stroke"
          />
        )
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
  const stoolY = mode === 'room' ? STOOL_FORWARD_IN_ROOM : 0
  const shown = (group: Group) => show[group] ?? true
  const lit = (group: Group) => (Array.isArray(highlight) ? highlight.includes(group) : highlight === group)
  const stool = config.stool && shown('stool')

  const parts: {
    key: string
    group: Group
    on: boolean
    x: number
    dx: number
    node: (highlighted: boolean) => ReactNode
  }[] = [
    ...[0, 1, 2].map((i) => ({
      key: `seat${i}`,
      group: 'seats' as const,
      on: i < config.seats && shown('seats'),
      x: frame.seatsX + i * SIZES.seatWidth,
      dx: 0,
      node: (highlighted: boolean) => <Seat context={context} highlighted={highlighted} />,
    })),
    {
      key: 'armL',
      group: 'left',
      on: config.left === 'arm' && shown('left'),
      x: frame.seatsX - SIZES.armWidth,
      dx: -ENTER_FROM.side,
      node: (highlighted) => <Arm side="left" context={context} highlighted={highlighted} />,
    },
    {
      key: 'headL',
      group: 'left',
      on: config.left === 'head' && shown('left'),
      x: frame.seatsX - SIZES.headWidth,
      dx: -ENTER_FROM.side,
      node: (highlighted) => <Head side="left" context={context} highlighted={highlighted} />,
    },
    {
      key: 'armR',
      group: 'right',
      on: config.right === 'arm' && shown('right'),
      x: frame.rightX,
      dx: ENTER_FROM.side,
      node: (highlighted) => <Arm side="right" context={context} highlighted={highlighted} />,
    },
    {
      key: 'headR',
      group: 'right',
      on: config.right === 'head' && shown('right'),
      x: frame.rightX,
      dx: ENTER_FROM.side,
      node: (highlighted) => <Head side="right" context={context} highlighted={highlighted} />,
    },
  ]

  const ghost = (path: string) => <path d={path} className="ln-ghost" vectorEffect="non-scaling-stroke" />

  return (
    <g>
      {mode === 'room' && (
        <>
          <ellipse
            cx={0}
            cy={FLOOR_SHADOW.soft.y}
            rx={SHADOW_WIDTH / 2}
            ry={FLOOR_SHADOW.soft.height}
            fill="url(#floor-shadow)"
            className={animatedClass}
            style={{ transform: `scaleX(${(frame.width + FLOOR_SHADOW.soft.overhang) / SHADOW_WIDTH})` }}
          />
          <ellipse
            cx={0}
            cy={FLOOR_SHADOW.contact.y}
            rx={SHADOW_WIDTH / 2}
            ry={FLOOR_SHADOW.contact.height}
            fill="url(#floor-shadow)"
            className={animatedClass}
            style={{ transform: `scaleX(${(frame.width + FLOOR_SHADOW.contact.overhang) / SHADOW_WIDTH})` }}
          />
        </>
      )}
      {mode === 'thumb' && (
        <line
          className="ln-floor"
          x1={frame.x0 - FLOOR_LINE_OVERHANG}
          x2={frame.x1 + FLOOR_LINE_OVERHANG}
          y1={0}
          y2={0}
          vectorEffect="non-scaling-stroke"
        />
      )}

      <Legs context={context} xs={legXs(config)} className={animatedClass} />
      {[0, 1, 2].map((i) =>
        i >= config.seats && !animate ? null : (
          <g
            key={`base${i}`}
            className={animatedClass}
            aria-hidden={i >= config.seats}
            style={{
              transform: `translate(${frame.seatsX + i * SIZES.seatWidth}px, 0px)`,
              opacity: i < config.seats ? 1 : 0,
            }}
          >
            <Base context={context} highlighted={false} />
          </g>
        ),
      )}

      {parts.map((part) =>
        !part.on && !animate ? null : (
          <g
            key={part.key}
            className={animatedClass}
            aria-hidden={!part.on}
            style={{
              transform: part.on
                ? `translate(${part.x}px, 0px)`
                : `translate(${part.x + part.dx}px, ${-ENTER_FROM.above}px)`,
              opacity: part.on ? 1 : 0,
            }}
          >
            {part.node(lit(part.group))}
          </g>
        ),
      )}

      {mode === 'thumb' &&
        lit('left') &&
        config.left === 'open' &&
        ghost(
          drawCushion({
            x: frame.seatsX - SIZES.armWidth,
            y: -SIZES.armTop,
            width: SIZES.armWidth,
            height: SIZES.armTop - SIZES.legHeight,
            corners: ARM_CORNERS.left,
          }),
        )}
      {mode === 'thumb' &&
        lit('right') &&
        config.right === 'open' &&
        ghost(
          drawCushion({
            x: frame.rightX,
            y: -SIZES.armTop,
            width: SIZES.armWidth,
            height: SIZES.armTop - SIZES.legHeight,
            corners: ARM_CORNERS.right,
          }),
        )}
      {mode === 'thumb' &&
        lit('stool') &&
        !config.stool &&
        ghost(
          drawCushion({
            x: -SIZES.stool.width / 2,
            y: -SIZES.stool.height,
            width: SIZES.stool.width,
            height: SIZES.stool.height - SIZES.legHeight,
            corners: GHOST_STOOL_CORNER,
          }),
        )}

      {mode === 'room' && (
        <ellipse
          cx={0}
          cy={stoolY + 1}
          rx={FLOOR_SHADOW.stool.width}
          ry={FLOOR_SHADOW.stool.height}
          fill="url(#floor-shadow)"
          className={animatedClass}
          style={{ opacity: stool ? 1 : 0 }}
        />
      )}
      {(stool || animate) && (
        <g
          className={animatedClass}
          aria-hidden={!stool}
          style={{ transform: `translate(0px, ${stoolY + (stool ? 0 : ENTER_FROM.behind)}px)`, opacity: stool ? 1 : 0 }}
        >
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
