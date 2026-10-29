import { createContext, useContext } from 'react'
import type { Config } from '../types'

export type Page = 'home' | 'kiezen' | 'kopen' | 'huren' | 'accessoires' | 'verlanglijst' | 'product' | 'mand' | 'onderhoud' | 'support'

export interface GoOptions {
  anchor?: string
  config?: Partial<Config>
  product?: string
}

export interface Nav {
  page: Page
  go: (to: Page, options?: GoOptions) => void
  href: (to: Page, options?: GoOptions) => string
}

const CHOICES = ['zit', 'links', 'rechts', 'voetenbank', 'stof', 'kleur']

// old share links have no #kiezen
export function readPage({ hash, search }: { hash: string; search: string }): Page {
  if (hash === '#kiezen') return 'kiezen'
  if (hash === '#kopen') return 'kopen'
  if (hash === '#huren') return 'huren'
  if (hash === '#accessoires') return 'accessoires'
  if (hash === '#verlanglijst') return 'verlanglijst'
  if (hash === '#mand') return 'mand'
  if (hash.startsWith('#product/')) return 'product'
  if (hash === '#onderhoud') return 'onderhoud'
  if (hash === '#support') return 'support'
  const params = new URLSearchParams(search)
  return !hash && CHOICES.some((key) => params.has(key)) ? 'kiezen' : 'home'
}

export const productHash = (id: string) => `#product/${encodeURIComponent(id)}`

export function readProduct({ hash }: { hash: string }): string | null {
  if (!hash.startsWith('#product/')) return null
  try {
    return decodeURIComponent(hash.slice('#product/'.length))
  } catch {
    return null
  }
}

export const NavContext = createContext<Nav>({ page: 'home', go: () => {}, href: () => '#' })

export const useNav = () => useContext(NavContext)
