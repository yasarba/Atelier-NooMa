import { useState } from 'react'
import type { Config } from '../types'
import { totalPrice } from './pricing'

// prototype only: orders and recently viewed live in this browser. later laravel keeps them for real

export interface BasketItem {
  id: string
  config: Config
  heldUntil: number
}

export type DayPart = 'ochtend' | 'middag'
export type PayMethod = 'ideal' | 'creditcard'

export interface Customer {
  name: string
  email: string
  phone: string
  street: string
  postcode: string
  city: string
}

export interface Order {
  id: string
  paidAt: number
  items: Config[]
  customer: Customer
  day: string
  part: DayPart
  method: PayMethod
}

export type Status = 'betaald' | 'klaargezet' | 'onderweg' | 'bezorgd'
export const STATUSES: Status[] = ['betaald', 'klaargezet', 'onderweg', 'bezorgd']

// a basket item is held this long, after that it goes back to stock (acm: only if its true)
export const HOLD_MS = 30 * 60 * 1000

// crypto.randomUUID needs https, the one-file build runs from file://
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
    // private mode or blocked storage, it just wont remember
  }
}

const ORDERS = 'noomaa.bestellingen'
const RECENT = 'noomaa.laatst-bekeken'
const WISHES = 'noomaa.verlanglijst'

export const loadOrders = () => read<Order[]>(ORDERS, [])
export const findOrder = (id: string | null) => loadOrders().find((o) => o.id === id) ?? null
export const saveOrder = (order: Order) => write(ORDERS, [order, ...loadOrders()])
export const nextOrderId = () => `NM-${Math.max(1041, ...loadOrders().map((o) => Number(o.id.slice(3)) || 0)) + 1}`
export const orderTotal = (order: Order) => order.items.reduce((sum, c) => sum + totalPrice(c), 0)

const same = (a: Config, b: Config) =>
  a.seats === b.seats && a.left === b.left && a.right === b.right && a.stool === b.stool && a.material === b.material && a.color === b.color

export const loadRecent = () => read<Config[]>(RECENT, [])
export const rememberViewed = (c: Config) => write(RECENT, [c, ...loadRecent().filter((r) => !same(r, c))].slice(0, 5))

export function useWishes() {
  const [wishes, setWishes] = useState(() => read<Config[]>(WISHES, []))
  const has = (c: Config) => wishes.some((w) => same(w, c))
  const toggle = (c: Config) => {
    const next = has(c) ? wishes.filter((w) => !same(w, c)) : [c, ...wishes].slice(0, 30)
    write(WISHES, next)
    setWishes(next)
  }
  return { wishes, has, toggle }
}

export function addWorkingDays(from: Date, n: number) {
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  for (let left = n; left > 0; ) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) left--
  }
  return d
}

// delivered within 2 working days, so the first day to pick is 2 working days out
export function deliveryDays(now = new Date()) {
  const first = addWorkingDays(now, 2)
  return [0, 1, 2, 3, 4].map((i) => addWorkingDays(first, i))
}

export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (day: string) => new Date(`${day}T12:00:00`)

export const PART_HOURS: Record<DayPart, [number, number]> = { ochtend: [9, 13], middag: [13, 18] }

// made up from the dates until a real delivery company sends updates:
// ready the day before, on its way an hour before the time slot, delivered after it
export function orderStatus(order: Order, now = Date.now()): Status {
  const [from, to] = PART_HOURS[order.part]
  const at = (hour: number, dayOffset = 0) => {
    const d = fromIso(order.day)
    d.setDate(d.getDate() + dayOffset)
    d.setHours(hour, 0, 0, 0)
    return d.getTime()
  }
  if (now >= at(to)) return 'bezorgd'
  if (now >= at(from - 1)) return 'onderweg'
  if (now >= at(0, -1)) return 'klaargezet'
  return 'betaald'
}
