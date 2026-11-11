import { useEffect, useState } from 'react'
import { HOLD_MS, loadBasket, newId, saveBasket } from '../lib/shop'
import type { Line } from '../types'

export function useBasket() {
  const [saved] = useState(loadBasket)
  const [items, setItems] = useState(saved.items)
  const [expired, setExpired] = useState(saved.expired)
  const [open, setOpen] = useState(false)

  useEffect(() => saveBasket(items), [items])

  // items really leave when their hold time is up
  useEffect(() => {
    if (!items.length) return
    const firstToExpire = Math.min(...items.map((item) => item.heldUntil))
    const timer = window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.heldUntil > Date.now()))
      setExpired(true)
    }, Math.max(0, firstToExpire - Date.now()))
    return () => window.clearTimeout(timer)
  }, [items])

  const add = (line: Line, { showDialog }: { showDialog: boolean }) => {
    setItems((current) => [...current, { id: newId(), line, heldUntil: Date.now() + HOLD_MS }])
    setExpired(false)
    if (showDialog) setOpen(true)
  }

  const remove = (ids: string[]) => setItems((current) => current.filter((item) => !ids.includes(item.id)))

  const empty = () => {
    setItems([])
    setExpired(false)
  }

  return { items, expired, open, setOpen, add, remove, empty }
}
