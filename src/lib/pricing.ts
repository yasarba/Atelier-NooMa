import { BASE_PRICE, ENDS, ITEMS, MATERIALS, RENT, SEATS, STOOL_PRICE, byId } from '../data/sofa'
import type { Config, Line, Loose } from '../types'

export type LineKey = 'base' | 'seats' | 'left' | 'right' | 'stool' | 'fabric'

interface PriceLine {
  key: LineKey
  amount: number
}

// the fabric surcharge rounds to whole fives
const PRICE_STEP = 5
// prices include 21% vat
const WITH_VAT = 1.21

const roundToPriceStep = (amount: number) => Math.round(amount / PRICE_STEP) * PRICE_STEP
const roundToCents = (amount: number) => Math.round(amount * 100) / 100

// display only, the server works the price out again
export function priceLines(config: Config): PriceLine[] {
  const upholstered: PriceLine[] = [{ key: 'seats', amount: byId(SEATS, config.seats).price }]
  if (config.left !== 'open') upholstered.push({ key: 'left', amount: byId(ENDS, config.left).price })
  if (config.right !== 'open') upholstered.push({ key: 'right', amount: byId(ENDS, config.right).price })
  if (config.stool) upholstered.push({ key: 'stool', amount: STOOL_PRICE })

  const factor = byId(MATERIALS, config.material).factor
  const fabricBase = upholstered.reduce((sum, line) => sum + line.amount, 0)
  const lines: PriceLine[] = [{ key: 'base', amount: BASE_PRICE }, ...upholstered]
  if (factor !== 1) lines.push({ key: 'fabric', amount: roundToPriceStep(fabricBase * (factor - 1)) })
  return lines
}

export const totalPrice = (config: Config) => priceLines(config).reduce((sum, line) => sum + line.amount, 0)

// same fabric factor as the sofa
export function loosePrice({ item, material, seats, amount }: Loose) {
  if (item === 'gift-card') return amount ?? 0
  const itemInfo = byId(ITEMS, item)
  const base = item === 'seat' ? byId(SEATS, seats ?? 2).price : itemInfo.price
  const factor = itemInfo.fabric ? byId(MATERIALS, material ?? 'basic').factor : 1
  return base + (factor !== 1 ? roundToPriceStep(base * (factor - 1)) : 0)
}

export const isLoose = (line: Line): line is Loose => 'item' in line

export const isGift = (line: Line) => isLoose(line) && line.item === 'gift-card'

export const linePrice = (line: Line) => (isLoose(line) ? loosePrice(line) : totalPrice(line))

export const withoutVat = (total: number) => roundToCents(total / WITH_VAT)

// gift cards get vat when theyre spent, not when sold
export function vatOf(lines: Line[]) {
  const taxed = lines.filter((line) => !isGift(line)).reduce((sum, line) => sum + linePrice(line), 0)
  return taxed - withoutVat(taxed)
}

export const monthlyPrice = (config: Config, share: number) => Math.round(totalPrice(config) * share)

export const rentShare = (months: number) => (RENT.find((option) => option.months === months) ?? RENT[0]).share
