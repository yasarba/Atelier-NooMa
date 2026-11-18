import type { Config, EndId, Loose } from '../types'

// all in cm
export const SIZES = {
  seatWidth: 89,
  armWidth: 18,
  headWidth: 28,
  legHeight: 3,
  baseTop: 22,
  // seat height on the dim line
  seatTop: 47,
  // back cushions go down behind the seat
  backBottom: 40,
  backTop: 79,
  armTop: 56,
  headTop: 80,
  headLow: 62,
  depth: 90,
  backDepth: 26,
  stool: { width: 72, depth: 56, height: 47, gap: 24 },
  // the big cushion from the kit, standing
  pillow: { width: 55, height: 45 },
} as const

// null for the swatch set
export function measureLoose({ item, seats = 2 }: Loose): number[] | null {
  if (item === 'armrest') return [SIZES.armWidth, SIZES.depth, SIZES.armTop]
  if (item === 'headrest') return [SIZES.headWidth, SIZES.depth, SIZES.headTop]
  if (item === 'seat') return [seats * SIZES.seatWidth, SIZES.depth]
  if (item === 'footstool') return [SIZES.stool.width, SIZES.stool.depth, SIZES.stool.height]
  if (item === 'cushion') return [SIZES.pillow.width, SIZES.pillow.height]
  return null
}

export const formatSize = (sizes: number[]) => `${sizes.join(' × ')} cm`

const END_WIDTH: Record<EndId, number> = { open: 0, arm: SIZES.armWidth, head: SIZES.headWidth }
const END_TOP: Record<EndId, number> = { open: SIZES.backTop, arm: SIZES.armTop, head: SIZES.headTop }

export const getEndWidth = (end: EndId) => END_WIDTH[end]

export const getEndTop = (end: EndId) => END_TOP[end]

export function measureFrame(config: Config) {
  const width = getEndWidth(config.left) + config.seats * SIZES.seatWidth + getEndWidth(config.right)
  const x0 = -width / 2
  const seatsX = x0 + getEndWidth(config.left)
  const height = config.left === 'head' || config.right === 'head' ? SIZES.headTop : SIZES.backTop
  return { width, height, x0, x1: x0 + width, seatsX, rightX: seatsX + config.seats * SIZES.seatWidth }
}

export function measureSofa(config: Config) {
  const frame = measureFrame(config)
  return { width: frame.width, depth: SIZES.depth, height: frame.height, seatHeight: SIZES.seatTop }
}

// top left, top right, bottom right, bottom left
export type Corners = [number, number, number, number]

export interface Cushion {
  x: number
  y: number
  width: number
  height: number
  // one radius for every corner, or each one
  corners: number | Corners
  // how far the top edge bows up
  crown?: number
  // how far the sides bow out
  bulge?: number
}

// bezier handle length for a round corner, a bit fuller than a circle (0.55)
export const CORNER_HANDLE = 0.6

export function drawCushion({ x, y, width, height, corners, crown = 0, bulge = 0 }: Cushion) {
  let [topLeft, topRight, bottomRight, bottomLeft] =
    typeof corners === 'number' ? [corners, corners, corners, corners] : corners
  const scaleToFit = (first: number, second: number, room: number) =>
    first + second > room ? room / (first + second) : 1
  const top = scaleToFit(topLeft, topRight, width)
  const bottom = scaleToFit(bottomLeft, bottomRight, width)
  const left = scaleToFit(topLeft, bottomLeft, height)
  const right = scaleToFit(topRight, bottomRight, height)
  topLeft *= Math.min(top, left)
  topRight *= Math.min(top, right)
  bottomRight *= Math.min(bottom, right)
  bottomLeft *= Math.min(bottom, left)

  const handle = CORNER_HANDLE
  const x1 = x + width
  const y1 = y + height
  return [
    `M${x + topLeft},${y}`,
    crown ? `Q${x + width / 2},${y - 2 * crown} ${x1 - topRight},${y}` : `H${x1 - topRight}`,
    `C${x1 - topRight + topRight * handle},${y} ${x1},${y + topRight - topRight * handle} ${x1},${y + topRight}`,
    bulge
      ? `Q${x1 + 2 * bulge},${(y + topRight + y1 - bottomRight) / 2} ${x1},${y1 - bottomRight}`
      : `V${y1 - bottomRight}`,
    `C${x1},${y1 - bottomRight + bottomRight * handle} ${x1 - bottomRight + bottomRight * handle},${y1} ${x1 - bottomRight},${y1}`,
    `H${x + bottomLeft}`,
    `C${x + bottomLeft - bottomLeft * handle},${y1} ${x},${y1 - bottomLeft + bottomLeft * handle} ${x},${y1 - bottomLeft}`,
    bulge ? `Q${x - 2 * bulge},${(y + topLeft + y1 - bottomLeft) / 2} ${x},${y + topLeft}` : `V${y + topLeft}`,
    `C${x},${y + topLeft - topLeft * handle} ${x + topLeft - topLeft * handle},${y} ${x + topLeft},${y}`,
    'Z',
  ].join('')
}
