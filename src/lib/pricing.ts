import { BASE_PRICE, ENDS, MATERIALS, SEATS, STOOL_PRICE, byId } from '../data/sofa'
import type { Config } from '../types'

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

export const monthlyPrice = (c: Config, share: number) => Math.round(totalPrice(c) * share)
