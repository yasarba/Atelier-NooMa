import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'noomaa-recents'
const MAX = 8

interface RecentsApi {
  ids: string[]
  touch: (id: string) => void
}

const RecentsContext = createContext<RecentsApi>({ ids: [], touch: () => {} })

export function useRecents() {
  return useContext(RecentsContext)
}

export function RecentsProvider({ children }: { children: ReactNode }) {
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

  const touch = useCallback((id: string) => setIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, MAX)), [])

  return <RecentsContext.Provider value={{ ids, touch }}>{children}</RecentsContext.Provider>
}
