import { useEffect, useState } from 'react'
import { COLORS, ITEMS, MATERIALS } from '../data/sofa'
import { MINUTE_MS } from './time'
import type { Config, Line } from '../types'
import { isLoose, linePrice } from './pricing'

// in this browser for now

export interface BasketItem {
  id: string
  line: Line
  heldUntil: number
}

export type DayPart = 'morning' | 'afternoon'
export type PayMethod = 'ideal' | 'creditcard'

// benelux for now (annemarie)
export type Country = 'NL' | 'BE' | 'LU'
export const COUNTRIES: Country[] = ['NL', 'BE', 'LU']

// the backend checks it again
export const POSTCODES: Record<Country, { pattern: string; example: string }> = {
  NL: { pattern: '[1-9][0-9]{3} ?[A-Za-z]{2}', example: '1234 AB' },
  BE: { pattern: '[1-9][0-9]{3}', example: '1000' },
  LU: { pattern: '([Ll]-?)?[0-9]{4}', example: 'L-1234' },
}

export interface Customer {
  name: string
  email: string
  phone: string
  street: string
  postcode: string
  city: string
  // none on older orders (all NL)
  country?: Country
}

export interface Order {
  id: string
  paidAt: number
  items: Line[]
  customer: Customer
  day: string
  part: DayPart
  method: PayMethod
}

export type Status = 'paid' | 'ready' | 'inTransit' | 'delivered'
export const STATUSES: Status[] = ['paid', 'ready', 'inTransit', 'delivered']

// held this long, then it really goes back (acm: only if its true)
const HOLD_MINUTES = 30
export const HOLD_MS = HOLD_MINUTES * MINUTE_MS

const RECENT_LIMIT = 5
const WISHLIST_LIMIT = 30

const ORDER_PREFIX = 'NM-'
const FIRST_ORDER_NUMBER = 1042

// base 36 writes a number with digits and letters, the shortest readable id
const ID_RADIX = 36
const RANDOM_LENGTH = 4

// randomUUID needs https. the slice skips the 0. in front of the random number
export const newId = () =>
  Date.now().toString(ID_RADIX) +
  Math.random()
    .toString(ID_RADIX)
    .slice(2, 2 + RANDOM_LENGTH)

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // private mode or blocked storage
  }
}

const ORDERS = 'noomaa.orders'
const RECENT = 'noomaa.recent'
const WISHES = 'noomaa.wishlist'
const BASKET = 'noomaa.basket'

type Saved = Record<string, unknown>

// before 17 november the ids were dutch, and an old id is the slug now
const idFromSlug = (list: { id: string; slug: string }[], value: unknown) =>
  list.find((entry) => entry.slug === value)?.id ?? value

function upgradeLine(line: Saved): Saved {
  const upgraded = { ...line }
  if ('material' in line) upgraded.material = idFromSlug(MATERIALS, line.material)
  if ('color' in line) upgraded.color = idFromSlug(COLORS, line.color)
  if (line.item === 'cadeaubon') upgraded.item = 'gift-card'
  else if ('item' in line) upgraded.item = idFromSlug(ITEMS, line.item)
  return upgraded
}

const OLD_DAY_PARTS: Saved = { ochtend: 'morning', middag: 'afternoon' }

const OLD_SAVES: { oldKey: string; key: string; upgrade: (entry: Saved) => Saved }[] = [
  { oldKey: 'noomaa.mand', key: BASKET, upgrade: (item) => ({ ...item, line: upgradeLine(item.line as Saved) }) },
  { oldKey: 'noomaa.verlanglijst', key: WISHES, upgrade: upgradeLine },
  { oldKey: 'noomaa.laatst-bekeken', key: RECENT, upgrade: upgradeLine },
  {
    oldKey: 'noomaa.bestellingen',
    key: ORDERS,
    upgrade: (order) => ({
      ...order,
      part: OLD_DAY_PARTS[order.part as string],
      items: (order.items as Saved[]).map(upgradeLine),
    }),
  },
]

// once, before the first render, so the rest of the code only ever sees english ids
export function upgradeOldSaves() {
  for (const { oldKey, key, upgrade } of OLD_SAVES) {
    const old = read<Saved[] | null>(oldKey, null)
    if (!old) continue
    if (read(key, null) === null) write(key, old.map(upgrade))
    try {
      localStorage.removeItem(oldKey)
    } catch {
      // blocked storage, it tries again next time
    }
  }
}

export function loadBasket() {
  const all = read<BasketItem[]>(BASKET, [])
  const items = all.filter((item) => item.heldUntil > Date.now())
  return { items, expired: items.length < all.length }
}
export const saveBasket = (items: BasketItem[]) => write(BASKET, items)

export const loadOrders = () => read<Order[]>(ORDERS, [])
export const findOrder = (id: string | null) => loadOrders().find((order) => order.id === id) ?? null
export const saveOrder = (order: Order) => write(ORDERS, [order, ...loadOrders()])
export const orderDigits = (orderId: string) => orderId.slice(ORDER_PREFIX.length)
export const nextOrderId = () => {
  const highest = Math.max(FIRST_ORDER_NUMBER - 1, ...loadOrders().map((order) => Number(orderDigits(order.id)) || 0))
  return `${ORDER_PREFIX}${highest + 1}`
}
export const orderTotal = (order: Order) => order.items.reduce((sum, line) => sum + linePrice(line), 0)

const isSameConfig = (first: Config, second: Config) =>
  first.seats === second.seats &&
  first.left === second.left &&
  first.right === second.right &&
  first.stool === second.stool &&
  first.material === second.material &&
  first.color === second.color

export const loadRecent = () => read<Config[]>(RECENT, [])
export const rememberViewed = (config: Config) =>
  write(RECENT, [config, ...loadRecent().filter((recent) => !isSameConfig(recent, config))].slice(0, RECENT_LIMIT))

export const isSameLine = (first: Line, second: Line) =>
  isLoose(first) || isLoose(second)
    ? isLoose(first) &&
      isLoose(second) &&
      first.item === second.item &&
      first.material === second.material &&
      first.color === second.color &&
      first.seats === second.seats &&
      first.amount === second.amount
    : isSameConfig(first, second)

export interface BasketLine {
  line: Line
  ids: string[]
}

// not a count field: a timer that restarts is misleading (acm)
export function basketLines(items: BasketItem[]) {
  const rows: BasketLine[] = []
  for (const item of items) {
    const row = rows.find((existing) => isSameLine(existing.line, item.line))
    if (row) row.ids.push(item.id)
    else rows.push({ line: item.line, ids: [item.id] })
  }
  return rows
}

// the menu stays mounted and has to hear it
const WISHES_CHANGED = 'noomaa-wishlist-changed'

// old lists only have sofas
export function useWishes() {
  const [wishes, setWishes] = useState(() => read<Line[]>(WISHES, []))

  useEffect(() => {
    // list in the event for blocked storage
    const changed = (event: Event) => setWishes((event as CustomEvent<Line[]>).detail)
    const otherTab = (event: StorageEvent) => event.key === WISHES && setWishes(read<Line[]>(WISHES, []))
    window.addEventListener(WISHES_CHANGED, changed)
    window.addEventListener('storage', otherTab)
    return () => {
      window.removeEventListener(WISHES_CHANGED, changed)
      window.removeEventListener('storage', otherTab)
    }
  }, [])

  const has = (line: Line) => wishes.some((wish) => isSameLine(wish, line))
  const toggle = (line: Line) => {
    const next = has(line)
      ? wishes.filter((wish) => !isSameLine(wish, line))
      : [line, ...wishes].slice(0, WISHLIST_LIMIT)
    write(WISHES, next)
    window.dispatchEvent(new CustomEvent(WISHES_CHANGED, { detail: next }))
  }
  return { wishes, has, toggle }
}

const SUNDAY = 0
const SATURDAY = 6
// noon, so a switch to or from summer time never moves the date
const NOON = 12
const FIRST_DELIVERY_IN_WORKING_DAYS = 2
const DELIVERY_DAYS_OFFERED = 5

const isWeekend = (date: Date) => date.getDay() === SUNDAY || date.getDay() === SATURDAY

function addWorkingDays(from: Date, count: number) {
  const date = new Date(from)
  date.setHours(NOON, 0, 0, 0)
  for (let left = count; left > 0;) {
    date.setDate(date.getDate() + 1)
    if (!isWeekend(date)) left--
  }
  return date
}

export function deliveryDays(now = new Date()) {
  const first = addWorkingDays(now, FIRST_DELIVERY_IN_WORKING_DAYS)
  return Array.from({ length: DELIVERY_DAYS_OFFERED }, (_, i) => addWorkingDays(first, i))
}

export const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const fromIso = (day: string) => new Date(`${day}T12:00:00`)

const PART_HOURS: Record<DayPart, { from: number; to: number }> = {
  morning: { from: 9, to: 13 },
  afternoon: { from: 13, to: 18 },
}

// made up until a real carrier sends updates
export function orderStatus(order: Order, now = Date.now()): Status {
  const { from, to } = PART_HOURS[order.part]
  const at = (hour: number, dayOffset = 0) => {
    const date = fromIso(order.day)
    date.setDate(date.getDate() + dayOffset)
    date.setHours(hour, 0, 0, 0)
    return date.getTime()
  }
  if (now >= at(to)) return 'delivered'
  if (now >= at(from - 1)) return 'inTransit'
  if (now >= at(0, -1)) return 'ready'
  return 'paid'
}
