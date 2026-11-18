import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import { HOLD_MS, loadBasket, newId, saveBasket, type BasketItem } from '../lib/shop'
import type { Line } from '../types'

interface Basket {
  items: BasketItem[]
  // a line ran out of time, the basket says so once
  expired: boolean
  isDialogOpen: boolean
  openDialog: () => void
  closeDialog: () => void
  add: (line: Line, options?: { showDialog?: boolean }) => void
  remove: (ids: string[]) => void
  empty: () => void
}

const BasketContext = createContext<Basket | null>(null)

// one basket for the whole site: the header, the basket dialog and every page with an add button
export function BasketProvider({ children }: { children: ReactNode }) {
  const [saved] = useState(loadBasket)
  const [items, setItems] = useState(saved.items)
  const [expired, setExpired] = useState(saved.expired)
  const [isDialogOpen, setDialogOpen] = useState(false)

  useEffect(() => saveBasket(items), [items])

  // items really leave when their hold time is up
  useEffect(() => {
    if (!items.length) return
    const firstToExpire = Math.min(...items.map((item) => item.heldUntil))
    const timer = window.setTimeout(
      () => {
        setItems((current) => current.filter((item) => item.heldUntil > Date.now()))
        setExpired(true)
      },
      Math.max(0, firstToExpire - Date.now()),
    )
    return () => window.clearTimeout(timer)
  }, [items])

  const basket = useMemo<Basket>(
    () => ({
      items,
      expired,
      isDialogOpen,
      openDialog: () => setDialogOpen(true),
      closeDialog: () => setDialogOpen(false),
      add: (line, { showDialog = true } = {}) => {
        setItems((current) => [...current, { id: newId(), line, heldUntil: Date.now() + HOLD_MS }])
        setExpired(false)
        if (showDialog) setDialogOpen(true)
      },
      remove: (ids) => setItems((current) => current.filter((item) => !ids.includes(item.id))),
      empty: () => {
        setItems([])
        setExpired(false)
      },
    }),
    [items, expired, isDialogOpen],
  )

  return <BasketContext value={basket}>{children}</BasketContext>
}

export function useBasket() {
  const basket = use(BasketContext)
  if (!basket) throw new Error('useBasket needs a BasketProvider around it')
  return basket
}
