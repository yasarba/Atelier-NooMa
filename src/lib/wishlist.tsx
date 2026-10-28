import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'noomaa-wishlist'
const LEGACY_SOFA_KEY = 'noomaa-favorieten-v1'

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
  // Neem oude bankfavorieten eenmalig mee in de gedeelde lijst.
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const parseIds = (key: string) => {
        const parsed: unknown = JSON.parse(localStorage.getItem(key) || '[]')
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
      }
      return [...new Set([...parseIds(KEY), ...parseIds(LEGACY_SOFA_KEY)])]
    } catch {
      return []
    }
  })

  // Bewaar wijzigingen en verwijder daarna de oude opslagkey.
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
      localStorage.removeItem(LEGACY_SOFA_KEY)
    } catch {
      // private mode can block this, that's fine
    }
  }, [ids])

  const has = (id: string) => ids.includes(id)
  const toggle = (id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  const clear = () => setIds([])

  return <WishlistContext.Provider value={{ ids, has, toggle, clear }}>{children}</WishlistContext.Provider>
}