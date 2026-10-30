import { createContext, useContext } from 'react'
import type { Config } from '../types'

export type Page = 'home' | 'kiezen' | 'kopen' | 'huren' | 'mand' | 'service' | 'afrekenen' | 'bestelling' | 'bestellingen' | 'factuur' | 'zakelijk' | 'verhaal' | 'verlanglijst' | 'onderdelen' | 'onderdeel' | 'accessoires' | 'product' | 'onderhoud' | 'support'

export interface GoOptions {
  anchor?: string
  config?: Partial<Config>
  order?: string
  // which part on #onderdeel/armleuning
  item?: string
  // opened from huren
  rent?: boolean
  product?: string
}

export interface Nav {
  page: Page
  go: (to: Page, options?: GoOptions) => void
  href: (to: Page, options?: GoOptions) => string
}

const CHOICES = ['zit', 'links', 'rechts', 'voetenbank', 'stof', 'kleur']
const PAGES: Page[] = ['kiezen', 'kopen', 'huren', 'mand', 'service', 'afrekenen', 'bestelling', 'bestellingen', 'factuur', 'zakelijk', 'verhaal', 'verlanglijst', 'onderdelen', 'onderdeel', 'accessoires', 'product', 'onderhoud', 'support']
// order number in the hash (#bestelling/NM-1042)
const WITH_ORDER: Page[] = ['bestelling', 'factuur']

// old share links have no #kiezen
export function readPage({ hash, search }: { hash: string; search: string }): Page {
  const page = PAGES.find((p) => hash === `#${p}` || hash.startsWith(`#${p}/`))
  if (page) return page
  const params = new URLSearchParams(search)
  return !hash && CHOICES.some((key) => params.has(key)) ? 'kiezen' : 'home'
}

export function readOrder(hash: string) {
  const match = /^#(?:bestelling|factuur)\/(.+)$/.exec(hash)
  return match ? decodeURIComponent(match[1]) : null
}

export function readItem(hash: string) {
  const match = /^#onderdeel\/(.+)$/.exec(hash)
  return match ? decodeURIComponent(match[1]) : null
}

export function readProduct({ hash }: { hash: string }): string | null {
  const match = /^#product\/(.+)$/.exec(hash)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

export const productHash = (id: string) => `#product/${encodeURIComponent(id)}`

export function pageHash(page: Page, order?: string | null, item?: string | null, product?: string | null) {
  if (page === 'home') return ''
  if (page === 'onderdeel') return `#onderdeel/${item ?? ''}`
  if (page === 'product') return productHash(product ?? '')
  return WITH_ORDER.includes(page) ? `#${page}/${order ?? ''}` : `#${page}`
}

// the hero title waits for this
let transition: Promise<unknown> = Promise.resolve()
export const pageTransition = () => transition
export function trackTransition(done: Promise<unknown>) {
  transition = done
}

export const NavContext = createContext<Nav>({ page: 'home', go: () => {}, href: () => '#' })

export const useNav = () => useContext(NavContext)
