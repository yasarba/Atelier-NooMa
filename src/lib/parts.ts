import type { Config } from '../types'
import { SIZES, drawCushion, measureFrame, type Corners } from './geometry'

export type Side = 'l' | 'r'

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

const makeBox = (x: number, top: number, width: number, bottom: number): Box => ({ x, y: -top, width, height: top - bottom })

export function seatVolumes(): VolumeSpec[] {
  const width = SIZES.seatWidth
  return [
    {
      name: 'rugkussen',
      fill: 'back',
      crest: true,
      path: drawCushion(0.5, -SIZES.backTop, width - 1, SIZES.backTop - SIZES.backBottom, [10, 10, 3, 3], 0, 0.3),
      box: makeBox(0.5, SIZES.backTop, width - 1, SIZES.backBottom),
    },
    {
      name: 'zitkussen',
      fill: 'face',
      surface: 5,
      shadeTop: true,
      path: drawCushion(0.4, -SIZES.seatTop, width - 0.8, SIZES.seatTop - SIZES.baseTop + 1, [9, 9, 5, 5], 0.4),
      box: makeBox(0.4, SIZES.seatTop, width - 0.8, SIZES.baseTop - 1),
    },
  ]
}

export function baseVolumes(): VolumeSpec[] {
  return [
    {
      name: 'onderstel',
      fill: 'face',
      path: drawCushion(0, -SIZES.baseTop, SIZES.seatWidth, SIZES.baseTop - SIZES.legHeight, 3),
      box: makeBox(0, SIZES.baseTop, SIZES.seatWidth, SIZES.legHeight),
    },
  ]
}

export function armVolumes(side: Side): VolumeSpec[] {
  const corners: Corners = side === 'l' ? [7, 4, 3, 3] : [4, 7, 3, 3]
  return [
    {
      name: 'armleuning',
      fill: 'face',
      surface: 5,
      path: drawCushion(0, -SIZES.armTop, SIZES.armWidth, SIZES.armTop - SIZES.legHeight, corners),
      box: makeBox(0, SIZES.armTop, SIZES.armWidth, SIZES.legHeight),
    },
  ]
}

function headOutline(side: Side) {
  const width = SIZES.headWidth
  const top = -SIZES.headTop
  const low = -SIZES.headLow
  const bottom = -SIZES.legHeight
  const handle = 0.6
  const mirrorX = (x: number) => (side === 'l' ? x : width - x)
  return [
    `M${mirrorX(0)},${bottom - 3}`,
    `V${top + 8}`,
    `C${mirrorX(0)},${top + 8 - 8 * handle} ${mirrorX(8 - 8 * handle)},${top} ${mirrorX(8)},${top}`,
    `C${mirrorX(width * 0.55)},${top} ${mirrorX(width * 0.7)},${low} ${mirrorX(width)},${low + 4}`,
    `V${bottom - 3}`,
    `C${mirrorX(width)},${bottom - 3 + 3 * handle} ${mirrorX(width - 3 + 3 * handle)},${bottom} ${mirrorX(width - 3)},${bottom}`,
    `H${mirrorX(3)}`,
    `C${mirrorX(3 - 3 * handle)},${bottom} ${mirrorX(0)},${bottom - 3 + 3 * handle} ${mirrorX(0)},${bottom - 3}`,
    'Z',
  ].join('')
}

// drawn for the left, mirrored for the right
export function headVolumes(side: Side): VolumeSpec[] {
  return [
    {
      name: 'hoofdsteun',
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
      name: 'voetenbank onderstel',
      fill: 'face',
      path: drawCushion(-width / 2, -SIZES.baseTop - 1, width, SIZES.baseTop + 1 - SIZES.legHeight, 3),
      box: makeBox(-width / 2, SIZES.baseTop + 1, width, SIZES.legHeight),
    },
    {
      name: 'voetenbank',
      fill: 'face',
      surface: 5,
      shadeTop: true,
      path: drawCushion(-width / 2 + 0.5, -height, width - 1, height - SIZES.baseTop, [9, 9, 5, 5], 0.4),
      box: makeBox(-width / 2 + 0.5, height, width - 1, SIZES.baseTop),
    },
  ]
}

export const LEG_WIDTH = 4.5

// under the base ends so they work without arms
export function legXs(config: Config) {
  const frame = measureFrame(config)
  return [frame.seatsX + 4, frame.rightX - 4]
}

export const STOOL_LEG_XS = [-SIZES.stool.width / 2 + 5, SIZES.stool.width / 2 - 5]
