import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'noomaa-cart'

export type Cart = Record<string, number> // product id -> quantity

interface CartApi {
  cart: Cart
  add: (id: string) => void
  remove: (id: string) => void
  count: number
  clear: () => void
}

const CartContext = createContext<CartApi>({ cart: {}, add: () => {}, remove: () => {}, count: 0, clear: () => {} })

export function useCart() {
  return useContext(CartContext)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '{}')
      return parsed && typeof parsed === 'object' ? parsed : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart))
    } catch {
      // private mode can block this, that's fine
    }
  }, [cart])

  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))
  const remove = (id: string) =>
    setCart((c) => {
      const next = { ...c }
      delete next[id]
      return next
    })
  const count = Object.values(cart).reduce((sum, n) => sum + n, 0)
  const clear = () => setCart({})

  return <CartContext.Provider value={{ cart, add, remove, count, clear }}>{children}</CartContext.Provider>
}
