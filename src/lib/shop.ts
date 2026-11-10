import { useEffect, useState } from 'react'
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
export const findOrder = (id: string | null) => loadOrders().find((o) => o.id === id) ?? null
export const saveOrder = (order: Order) => write(ORDERS, [order, ...loadOrders()])
export const nextOrderId = () => `NM-${Math.max(1041, ...loadOrders().map((o) => Number(o.id.slice(3)) || 0)) + 1}`
export const orderTotal = (order: Order) => order.items.reduce((sum, line) => sum + linePrice(line), 0)

const same = (a: Config, b: Config) =>
  a.seats === b.seats && a.left === b.left && a.right === b.right && a.stool === b.stool && a.material === b.material && a.color === b.color

export const loadRecent = () => read<Config[]>(RECENT, [])
export const rememberViewed = (c: Config) => write(RECENT, [c, ...loadRecent().filter((r) => !same(r, c))].slice(0, 5))

export const sameLine = (a: Line, b: Line) =>
  isLoose(a) || isLoose(b)
    ? isLoose(a) && isLoose(b) && a.item === b.item && a.material === b.material && a.color === b.color && a.seats === b.seats && a.amount === b.amount
    : same(a, b)

export interface BasketLine {
  line: Line
  ids: string[]
}

// not a count field: a timer that restarts is misleading (acm)
export function basketLines(items: BasketItem[]) {
  const rows: BasketLine[] = []
  for (const item of items) {
    const row = rows.find((r) => sameLine(r.line, item.line))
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
    const changed = (e: Event) => setWishes((e as CustomEvent<Line[]>).detail)
    const otherTab = (e: StorageEvent) => e.key === WISHES && setWishes(read<Line[]>(WISHES, []))
    window.addEventListener(WISHES_CHANGED, changed)
    window.addEventListener('storage', otherTab)
    return () => {
      window.removeEventListener(WISHES_CHANGED, changed)
      window.removeEventListener('storage', otherTab)
    }
  }, [])

  const has = (l: Line) => wishes.some((w) => sameLine(w, l))
  const toggle = (l: Line) => {
    const next = has(l) ? wishes.filter((w) => !sameLine(w, l)) : [l, ...wishes].slice(0, 30)
    write(WISHES, next)
    window.dispatchEvent(new CustomEvent(WISHES_CHANGED, { detail: next }))
  }
  return { wishes, has, toggle }
}

function addWorkingDays(from: Date, n: number) {
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  for (let left = n; left > 0; ) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) left--
  }
  return d
}

// 2 working days out
export function deliveryDays(now = new Date()) {
  const first = addWorkingDays(now, 2)
  return [0, 1, 2, 3, 4].map((i) => addWorkingDays(first, i))
}

export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (day: string) => new Date(`${day}T12:00:00`)

const PART_HOURS: Record<DayPart, [number, number]> = { ochtend: [9, 13], middag: [13, 18] }

// made up until a real carrier sends updates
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
