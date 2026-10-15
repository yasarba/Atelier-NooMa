import { G, cushion, type Corners } from './geometry'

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

const BACK_BOTTOM = 46

export function seatVolumes(): VolumeSpec[] {
  const w = G.seatW
  return [
    {
      name: 'rugkussen',
      fill: 'back',
      crest: true,
      d: cushion(1.5, -G.backTop, w - 3, G.backTop - BACK_BOTTOM, [16, 16, 4, 4], 0, 0.3),
      box: { x: 1.5, y: -G.backTop, w: w - 3, h: G.backTop - BACK_BOTTOM },
    },
    {
      name: 'zitkussen',
      fill: 'face',
      surface: G.seatSurface - G.seatFront,
      shadeTop: true,
      d: cushion(0.6, -G.seatSurface, w - 1.2, G.seatSurface - G.plinthH, [9, 9, 7, 7]),
      box: { x: 0.6, y: -G.seatSurface, w: w - 1.2, h: G.seatSurface - G.plinthH },
    },
  ]
}

export function armVolumes(side: Side): VolumeSpec[] {
  const r: Corners = side === 'l' ? [14, 9, 6, 7] : [9, 14, 7, 6]
  return [
    {
      name: 'armleuning',
      fill: 'face',
      surface: 7,
      d: cushion(0, -G.armTop, G.armW, G.armTop - G.plinthH, r),
      box: { x: 0, y: -G.armTop, w: G.armW, h: G.armTop - G.plinthH },
    },
  ]
}

const HEAD_LOW = 76

function headOutline(side: Side) {
  const w = G.headW
  const top = -G.headTop
  const low = -HEAD_LOW
  const bottom = -G.plinthH
  const k = 0.6
  const X = (x: number) => (side === 'l' ? x : w - x)
  return [
    `M${X(0)},${bottom - 7}`,
    `V${top + 14}`,
    `C${X(0)},${top + 14 - 14 * k} ${X(14 - 14 * k)},${top} ${X(14)},${top}`,
    `C${X(23)},${top} ${X(w)},${low - 9} ${X(w)},${low + 3}`,
    `V${bottom - 6}`,
    `C${X(w)},${bottom - 6 + 6 * k} ${X(w - 6 + 6 * k)},${bottom} ${X(w - 6)},${bottom}`,
    `H${X(7)}`,
    `C${X(7 - 7 * k)},${bottom} ${X(0)},${bottom - 7 + 7 * k} ${X(0)},${bottom - 7}`,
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
      box: { x: 0, y: -G.headTop, w: G.headW, h: G.headTop - G.plinthH },
    },
  ]
}

export function stoolVolumes(): VolumeSpec[] {
  const { w, h } = G.stool
  return [
    {
      name: 'voetenbank',
      fill: 'face',
      surface: 6,
      d: cushion(-w / 2, -h, w, h - G.plinthH, [10, 10, 7, 7], 0, 0.3),
      box: { x: -w / 2, y: -h, w, h: h - G.plinthH },
    },
  ]
}

export const STOOL_PLINTH = { x: -G.stool.w / 2 + 8, width: G.stool.w - 16 }
