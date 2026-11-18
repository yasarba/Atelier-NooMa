import type { Config } from '../types'
import { CORNER_HANDLE, SIZES, drawCushion, measureFrame, type Corners } from './geometry'

export type Side = 'left' | 'right'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface VolumeSpec {
  name: string
  path: string
  box: Box
  fill: 'face' | 'back'
  surface?: number // height of the lit top
  shadeTop?: boolean // shade the back edge under something
  crest?: boolean // light on the top edge when u cant see the top
}

// everything in cm, seen from the front

const CORNERS: Record<'backCushion' | 'seatCushion', Corners> = {
  backCushion: [10, 10, 3, 3],
  seatCushion: [9, 9, 5, 5],
}
const BASE_CORNER = 3
export const ARM_CORNERS: Record<Side, Corners> = { left: [7, 4, 3, 3], right: [4, 7, 3, 3] }
// cushions sit this far inside their module, so two seats next to each other dont touch
const INSET = { backCushion: 0.5, seatCushion: 0.4, stoolCushion: 0.5 }
// the seat cushion reaches this far into the base, so no gap shows between them
const OVERLAP = 1
// the stool base is this much higher than the sofa base
const STOOL_BASE_RAISE = 1
// the lit top of a cushion
const TOP_SURFACE = 5
const BACK_BULGE = 0.3
const SEAT_CROWN = 0.4
// the headrest: a round top corner outside, then a slope down towards the seat
const HEAD_SHAPE = { topCorner: 8, bottomCorner: 3, slopeStart: 0.55, slopeEnd: 0.7, slopeDrop: 4 }
// legs stand this far in from the ends
const LEG_INSET = { sofa: 4, stool: 5 }

const makeBox = (x: number, top: number, width: number, bottom: number): Box => ({
  x,
  y: -top,
  width,
  height: top - bottom,
})

export function seatVolumes(): VolumeSpec[] {
  const width = SIZES.seatWidth
  return [
    {
      name: 'back cushion',
      fill: 'back',
      crest: true,
      path: drawCushion({
        x: INSET.backCushion,
        y: -SIZES.backTop,
        width: width - 2 * INSET.backCushion,
        height: SIZES.backTop - SIZES.backBottom,
        corners: CORNERS.backCushion,
        bulge: BACK_BULGE,
      }),
      box: makeBox(INSET.backCushion, SIZES.backTop, width - 2 * INSET.backCushion, SIZES.backBottom),
    },
    {
      name: 'seat cushion',
      fill: 'face',
      surface: TOP_SURFACE,
      shadeTop: true,
      path: drawCushion({
        x: INSET.seatCushion,
        y: -SIZES.seatTop,
        width: width - 2 * INSET.seatCushion,
        height: SIZES.seatTop - SIZES.baseTop + OVERLAP,
        corners: CORNERS.seatCushion,
        crown: SEAT_CROWN,
      }),
      box: makeBox(INSET.seatCushion, SIZES.seatTop, width - 2 * INSET.seatCushion, SIZES.baseTop - OVERLAP),
    },
  ]
}

export function baseVolumes(): VolumeSpec[] {
  return [
    {
      name: 'base',
      fill: 'face',
      path: drawCushion({
        x: 0,
        y: -SIZES.baseTop,
        width: SIZES.seatWidth,
        height: SIZES.baseTop - SIZES.legHeight,
        corners: BASE_CORNER,
      }),
      box: makeBox(0, SIZES.baseTop, SIZES.seatWidth, SIZES.legHeight),
    },
  ]
}

export function armVolumes(side: Side): VolumeSpec[] {
  return [
    {
      name: 'armrest',
      fill: 'face',
      surface: TOP_SURFACE,
      path: drawCushion({
        x: 0,
        y: -SIZES.armTop,
        width: SIZES.armWidth,
        height: SIZES.armTop - SIZES.legHeight,
        corners: ARM_CORNERS[side],
      }),
      box: makeBox(0, SIZES.armTop, SIZES.armWidth, SIZES.legHeight),
    },
  ]
}

function headOutline(side: Side) {
  const width = SIZES.headWidth
  const top = -SIZES.headTop
  const low = -SIZES.headLow
  const bottom = -SIZES.legHeight
  const handle = CORNER_HANDLE
  const { topCorner, bottomCorner, slopeStart, slopeEnd, slopeDrop } = HEAD_SHAPE
  const mirrorX = (x: number) => (side === 'left' ? x : width - x)
  return [
    `M${mirrorX(0)},${bottom - bottomCorner}`,
    `V${top + topCorner}`,
    `C${mirrorX(0)},${top + topCorner - topCorner * handle} ${mirrorX(topCorner - topCorner * handle)},${top} ${mirrorX(topCorner)},${top}`,
    `C${mirrorX(width * slopeStart)},${top} ${mirrorX(width * slopeEnd)},${low} ${mirrorX(width)},${low + slopeDrop}`,
    `V${bottom - bottomCorner}`,
    `C${mirrorX(width)},${bottom - bottomCorner + bottomCorner * handle} ${mirrorX(width - bottomCorner + bottomCorner * handle)},${bottom} ${mirrorX(width - bottomCorner)},${bottom}`,
    `H${mirrorX(bottomCorner)}`,
    `C${mirrorX(bottomCorner - bottomCorner * handle)},${bottom} ${mirrorX(0)},${bottom - bottomCorner + bottomCorner * handle} ${mirrorX(0)},${bottom - bottomCorner}`,
    'Z',
  ].join('')
}

// drawn for the left, mirrored for the right
export function headVolumes(side: Side): VolumeSpec[] {
  return [
    {
      name: 'headrest',
      fill: 'face',
      crest: true,
      path: headOutline(side),
      box: makeBox(0, SIZES.headTop, SIZES.headWidth, SIZES.legHeight),
    },
  ]
}

export function stoolVolumes(): VolumeSpec[] {
  const { width, height } = SIZES.stool
  return [
    {
      name: 'stool base',
      fill: 'face',
      path: drawCushion({
        x: -width / 2,
        y: -SIZES.baseTop - STOOL_BASE_RAISE,
        width,
        height: SIZES.baseTop + STOOL_BASE_RAISE - SIZES.legHeight,
        corners: BASE_CORNER,
      }),
      box: makeBox(-width / 2, SIZES.baseTop + STOOL_BASE_RAISE, width, SIZES.legHeight),
    },
    {
      name: 'stool',
      fill: 'face',
      surface: TOP_SURFACE,
      shadeTop: true,
      path: drawCushion({
        x: -width / 2 + INSET.stoolCushion,
        y: -height,
        width: width - 2 * INSET.stoolCushion,
        height: height - SIZES.baseTop,
        corners: CORNERS.seatCushion,
        crown: SEAT_CROWN,
      }),
      box: makeBox(-width / 2 + INSET.stoolCushion, height, width - 2 * INSET.stoolCushion, SIZES.baseTop),
    },
  ]
}

export const LEG_WIDTH = 4.5

// under the base ends so they work without arms
export function legXs(config: Config) {
  const frame = measureFrame(config)
  return [frame.seatsX + LEG_INSET.sofa, frame.rightX - LEG_INSET.sofa]
}

export const STOOL_LEG_XS = [-SIZES.stool.width / 2 + LEG_INSET.stool, SIZES.stool.width / 2 - LEG_INSET.stool]
