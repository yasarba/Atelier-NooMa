import type { Config } from '../types'
import { G, cushion, frame, type Corners } from './geometry'

export type Side = 'l' | 'r'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface VolumeSpec {
  name: string
  d: string
  box: Box
  fill: 'face' | 'back'
  surface?: number // height of the lit top
  shadeTop?: boolean // something sits on top, shade the back edge
  crest?: boolean // light on the top edge when u cant see the top
}

const box = (x: number, top: number, w: number, bottom: number): Box => ({ x, y: -top, w, h: top - bottom })

export function seatVolumes(): VolumeSpec[] {
  const w = G.seatW
  return [
    {
      name: 'rugkussen',
      fill: 'back',
      crest: true,
      d: cushion(0.5, -G.backTop, w - 1, G.backTop - G.backBottom, [10, 10, 3, 3], 0, 0.3),
      box: box(0.5, G.backTop, w - 1, G.backBottom),
    },
    {
      name: 'zitkussen',
      fill: 'face',
      surface: 5,
      shadeTop: true,
      d: cushion(0.4, -G.seatTop, w - 0.8, G.seatTop - G.baseTop + 1, [9, 9, 5, 5], 0.4),
      box: box(0.4, G.seatTop, w - 0.8, G.baseTop - 1),
    },
  ]
}

// the part that never changes, the cushions sit on it
export function baseVolumes(): VolumeSpec[] {
  return [
    {
      name: 'onderstel',
      fill: 'face',
      d: cushion(0, -G.baseTop, G.seatW, G.baseTop - G.legH, 3),
      box: box(0, G.baseTop, G.seatW, G.legH),
    },
  ]
}

export function armVolumes(side: Side): VolumeSpec[] {
  const r: Corners = side === 'l' ? [7, 4, 3, 3] : [4, 7, 3, 3]
  return [
    {
      name: 'armleuning',
      fill: 'face',
      surface: 5,
      d: cushion(0, -G.armTop, G.armW, G.armTop - G.legH, r),
      box: box(0, G.armTop, G.armW, G.legH),
    },
  ]
}

function headOutline(side: Side) {
  const w = G.headW
  const top = -G.headTop
  const low = -G.headLow
  const bottom = -G.legH
  const k = 0.6
  const X = (x: number) => (side === 'l' ? x : w - x)
  return [
    `M${X(0)},${bottom - 3}`,
    `V${top + 8}`,
    `C${X(0)},${top + 8 - 8 * k} ${X(8 - 8 * k)},${top} ${X(8)},${top}`,
    `C${X(w * 0.55)},${top} ${X(w * 0.7)},${low} ${X(w)},${low + 4}`,
    `V${bottom - 3}`,
    `C${X(w)},${bottom - 3 + 3 * k} ${X(w - 3 + 3 * k)},${bottom} ${X(w - 3)},${bottom}`,
    `H${X(3)}`,
    `C${X(3 - 3 * k)},${bottom} ${X(0)},${bottom - 3 + 3 * k} ${X(0)},${bottom - 3}`,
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
      d: headOutline(side),
      box: box(0, G.headTop, G.headW, G.legH),
    },
  ]
}

export function stoolVolumes(): VolumeSpec[] {
  const { w, h } = G.stool
  return [
    {
      name: 'voetenbank onderstel',
      fill: 'face',
      d: cushion(-w / 2, -G.baseTop - 1, w, G.baseTop + 1 - G.legH, 3),
      box: box(-w / 2, G.baseTop + 1, w, G.legH),
    },
    {
      name: 'voetenbank',
      fill: 'face',
      surface: 5,
      shadeTop: true,
      d: cushion(-w / 2 + 0.5, -h, w - 1, h - G.baseTop, [9, 9, 5, 5], 0.4),
      box: box(-w / 2 + 0.5, h, w - 1, G.baseTop),
    },
  ]
}

export const LEG_W = 4.5

// under the ends of the base, so they make sense before the arms are on
export function legXs(c: Config) {
  const f = frame(c)
  return [f.seatsX + 4, f.rightX - 4]
}

export const STOOL_LEG_XS = [-G.stool.w / 2 + 5, G.stool.w / 2 - 5]
