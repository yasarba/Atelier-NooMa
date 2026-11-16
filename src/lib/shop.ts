import { useEffect, useState } from 'react'
import shopSettings from '../../server/resources/shop.json'
import type { Config, Line } from '../types'
import { isLoose, linePrice } from './pricing'

// in this browser for now

export interface BasketItem {
  id: string
  line: Line
  heldUntil: number
}

export type DayPart = 'ochtend' | 'middag'
export type PayMethod = 'ideal' | 'creditcard'

// benelux for now (annemarie). laravel reads the same json
export type Country = keyof typeof shopSettings.countries
export const COUNTRIES = Object.keys(shopSettings.countries) as Country[]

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

export type Status = 'betaald' | 'klaargezet' | 'onderweg' | 'bezorgd'
export const STATUSES: Status[] = ['betaald', 'klaargezet', 'onderweg', 'bezorgd']

// has to be real (acm)
export const HOLD_MS = 30 * 60 * 1000

// randomUUID needs https
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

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

const ORDERS = 'noomaa.bestellingen'
const RECENT = 'noomaa.laatst-bekeken'
const WISHES = 'noomaa.verlanglijst'
const BASKET = 'noomaa.mand'

export function loadBasket() {
  const all = read<BasketItem[]>(BASKET, [])
  const items = all.filter((item) => item.heldUntil > Date.now())
  return { items, expired: items.length < all.length }
}
export const saveBasket = (items: BasketItem[]) => write(BASKET, items)

export const loadOrders = () => read<Order[]>(ORDERS, [])
export const findOrder = (id: string | null) => loadOrders().find((order) => order.id === id) ?? null
export const saveOrder = (order: Order) => write(ORDERS, [order, ...loadOrders()])
export const nextOrderId = () => `NM-${Math.max(1041, ...loadOrders().map((order) => Number(order.id.slice(3)) || 0)) + 1}`
export const orderTotal = (order: Order) => order.items.reduce((sum, line) => sum + linePrice(line), 0)

const isSameConfig = (first: Config, second: Config) =>
  first.seats === second.seats && first.left === second.left && first.right === second.right && first.stool === second.stool && first.material === second.material && first.color === second.color

export const loadRecent = () => read<Config[]>(RECENT, [])
export const rememberViewed = (config: Config) => write(RECENT, [config, ...loadRecent().filter((recent) => !isSameConfig(recent, config))].slice(0, 5))

export const isSameLine = (first: Line, second: Line) =>
  isLoose(first) || isLoose(second)
    ? isLoose(first) && isLoose(second) && first.item === second.item && first.material === second.material && first.color === second.color && first.seats === second.seats && first.amount === second.amount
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
const WISHES_CHANGED = 'noomaa-verlanglijst'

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
    const next = has(line) ? wishes.filter((wish) => !isSameLine(wish, line)) : [line, ...wishes].slice(0, 30)
    write(WISHES, next)
    window.dispatchEvent(new CustomEvent(WISHES_CHANGED, { detail: next }))
  }
  return { wishes, has, toggle }
}

function addWorkingDays(from: Date, count: number) {
  const date = new Date(from)
  date.setHours(12, 0, 0, 0)
  for (let left = count; left > 0; ) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0 && date.getDay() !== 6) left--
  }
  return date
}

// 2 working days out
export function deliveryDays(now = new Date()) {
  const first = addWorkingDays(now, 2)
  return [0, 1, 2, 3, 4].map((i) => addWorkingDays(first, i))
}

export const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const fromIso = (day: string) => new Date(`${day}T12:00:00`)

const PART_HOURS: Record<DayPart, [number, number]> = { ochtend: [9, 13], middag: [13, 18] }

// made up until a real carrier sends updates
export function orderStatus(order: Order, now = Date.now()): Status {
  const [from, to] = PART_HOURS[order.part]
  const at = (hour: number, dayOffset = 0) => {
    const date = fromIso(order.day)
    date.setDate(date.getDate() + dayOffset)
    date.setHours(hour, 0, 0, 0)
    return date.getTime()
  }
  if (now >= at(to)) return 'bezorgd'
  if (now >= at(from - 1)) return 'onderweg'
  if (now >= at(0, -1)) return 'klaargezet'
  return 'betaald'
}
