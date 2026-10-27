import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'noomaa-wishlist'

interface Wishlist {
  ids: string[]
  has: (id: string) => boolean
  toggle: (id: string) => void
  clear: () => void
}

const WishlistContext = createContext<Wishlist>({
  ids: [],
  has: () => false,
  toggle: () => {},
  clear: () => {},
})

export function useWishlist() {
  return useContext(WishlistContext)
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '[]')
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
    } catch {
      // private mode can block this, that's fine
    }
  }, [ids])

  const has = (id: string) => ids.includes(id)
  const toggle = (id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  const clear = () => setIds([])

  return <WishlistContext.Provider value={{ ids, has, toggle, clear }}>{children}</WishlistContext.Provider>
}
