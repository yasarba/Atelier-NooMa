import { BASE_PRICE, ENDS, ITEMS, MATERIALS, RENT, SEATS, STOOL_PRICE, byId } from '../data/sofa'
import type { Config, Line, Loose } from '../types'

export type LineKey = 'base' | 'seats' | 'left' | 'right' | 'stool' | 'fabric'

export interface PriceLine {
  key: LineKey
  amount: number
}

const roundTo5 = (n: number) => Math.round(n / 5) * 5

// display only, the server recalculates before payment
export function priceLines(c: Config): PriceLine[] {
  const upholstered: PriceLine[] = [{ key: 'seats', amount: byId(SEATS, c.seats).price }]
  if (c.left !== 'open') upholstered.push({ key: 'left', amount: byId(ENDS, c.left).price })
  if (c.right !== 'open') upholstered.push({ key: 'right', amount: byId(ENDS, c.right).price })
  if (c.stool) upholstered.push({ key: 'stool', amount: STOOL_PRICE })

  const factor = byId(MATERIALS, c.material).factor
  const fabricBase = upholstered.reduce((sum, line) => sum + line.amount, 0)
  const lines: PriceLine[] = [{ key: 'base', amount: BASE_PRICE }, ...upholstered]
  if (factor !== 1) lines.push({ key: 'fabric', amount: roundTo5(fabricBase * (factor - 1)) })
  return lines
}

export const totalPrice = (c: Config) => priceLines(c).reduce((sum, line) => sum + line.amount, 0)

// the fabric costs the same on a loose part as on the sofa, so an armrest is never cheaper one way
export function loosePrice({ item, material, seats }: Loose) {
  const it = byId(ITEMS, item)
  const base = item === 'zitdeel' ? byId(SEATS, seats ?? 2).price : it.price
  const factor = it.fabric ? byId(MATERIALS, material ?? 'basis').factor : 1
  return base + (factor !== 1 ? roundTo5(base * (factor - 1)) : 0)
}

export const isLoose = (line: Line): line is Loose => 'item' in line

export const linePrice = (line: Line) => (isLoose(line) ? loosePrice(line) : totalPrice(line))

export const monthlyPrice = (c: Config, share: number) => Math.round(totalPrice(c) * share)

export const rentShare = (months: number) => (RENT.find((r) => r.months === months) ?? RENT[0]).share
