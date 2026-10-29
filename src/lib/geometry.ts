import type { Config, EndId, Loose } from '../types'

// all in cm
export const G = {
  seatW: 89,
  armW: 18,
  headW: 28,
  legH: 3,
  baseTop: 22,
  // the seat height on the dimension line
  seatTop: 47,
  // back cushions go further down, behind the seat cushion
  backBottom: 40,
  backTop: 79,
  armTop: 56,
  headTop: 80,
  headLow: 62,
  depth: 90,
  backDepth: 26,
  stool: { w: 72, d: 56, h: 47, gap: 24 },
  // the big cushion from the kit, standing
  pillow: { w: 55, h: 45 },
} as const

// width, depth and height in cm, null when theres no size to give (the swatch set)
export function looseSize({ item, seats = 2 }: Loose): number[] | null {
  if (item === 'armleuning') return [G.armW, G.depth, G.armTop]
  if (item === 'hoofdsteun') return [G.headW, G.depth, G.headTop]
  if (item === 'zitdeel') return [seats * G.seatW, G.depth]
  if (item === 'voetenbank') return [G.stool.w, G.stool.d, G.stool.h]
  if (item === 'sierkussen') return [G.pillow.w, G.pillow.h]
  return null
}

export const endWidth = (end: EndId) => (end === 'arm' ? G.armW : end === 'head' ? G.headW : 0)

export const endTop = (end: EndId) => (end === 'arm' ? G.armTop : end === 'head' ? G.headTop : G.backTop)

export function frame(c: Config) {
  const width = endWidth(c.left) + c.seats * G.seatW + endWidth(c.right)
  const x0 = -width / 2
  const seatsX = x0 + endWidth(c.left)
  const height = c.left === 'head' || c.right === 'head' ? G.headTop : G.backTop
  return { width, height, x0, x1: x0 + width, seatsX, rightX: seatsX + c.seats * G.seatW }
}

export function dimensions(c: Config) {
  const f = frame(c)
  return { width: f.width, depth: G.depth, height: f.height, seatHeight: G.seatTop }
}

// tl, tr, br, bl
export type Corners = [number, number, number, number]

export function cushion(x: number, y: number, w: number, h: number, r: number | Corners, crown = 0, bulge = 0) {
  let [tl, tr, br, bl] = typeof r === 'number' ? [r, r, r, r] : r
  const fit = (a: number, b: number, room: number) => (a + b > room ? room / (a + b) : 1)
  const top = fit(tl, tr, w)
  const bottom = fit(bl, br, w)
  const left = fit(tl, bl, h)
  const right = fit(tr, br, h)
  tl *= Math.min(top, left)
  tr *= Math.min(top, right)
  br *= Math.min(bottom, right)
  bl *= Math.min(bottom, left)

  // bit fuller than a circle (0.55)
  const k = 0.6
  const x1 = x + w
  const y1 = y + h
  return [
    `M${x + tl},${y}`,
    crown ? `Q${x + w / 2},${y - 2 * crown} ${x1 - tr},${y}` : `H${x1 - tr}`,
    `C${x1 - tr + tr * k},${y} ${x1},${y + tr - tr * k} ${x1},${y + tr}`,
    bulge ? `Q${x1 + 2 * bulge},${(y + tr + y1 - br) / 2} ${x1},${y1 - br}` : `V${y1 - br}`,
    `C${x1},${y1 - br + br * k} ${x1 - br + br * k},${y1} ${x1 - br},${y1}`,
    `H${x + bl}`,
    `C${x + bl - bl * k},${y1} ${x},${y1 - bl + bl * k} ${x},${y1 - bl}`,
    bulge ? `Q${x - 2 * bulge},${(y + tl + y1 - bl) / 2} ${x},${y + tl}` : `V${y + tl}`,
    `C${x},${y + tl - tl * k} ${x + tl - tl * k},${y} ${x + tl},${y}`,
    'Z',
  ].join('')
}
