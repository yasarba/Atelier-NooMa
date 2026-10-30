import { createContext, useContext } from 'react'
import type { Config } from '../types'

export type Page = 'home' | 'kiezen' | 'kopen' | 'huren' | 'accessoires' | 'verlanglijst' | 'product' | 'mand' | 'onderhoud' | 'support' | 'service' | 'afrekenen' | 'bestelling' | 'bestellingen' | 'factuur' | 'zakelijk' | 'verhaal' | 'onderdelen' | 'onderdeel'


export interface GoOptions {
  anchor?: string
  config?: Partial<Config>
export interface GoOptions {
  anchor?: string
  config?: Partial<Config>
  product?: string
  order?: string
  item?: string
  rent?: boolean
}

}

export interface Nav {
  page: Page
  go: (to: Page, options?: GoOptions) => void
  href: (to: Page, options?: GoOptions) => string
}

const CHOICES = ['zit', 'links', 'rechts', 'voetenbank', 'stof', 'kleur']
const PAGES: Page[] = ['kiezen', 'kopen', 'huren', 'service', 'afrekenen', 'bestelling', 'bestellingen', 'factuur', 'zakelijk', 'verhaal', 'verlanglijst', 'onderdelen', 'onderdeel']
// order number in the hash (#bestelling/NM-1042)
const WITH_ORDER: Page[] = ['bestelling', 'factuur']

// old share links have no #kiezen
export function readPage({ hash, search }: { hash: string; search: string }): Page {
export function readPage({ hash, search }: { hash: string; search: string }): Page {
  if (!hash) {
    const params = new URLSearchParams(search)
    return CHOICES.some((key) => params.has(key)) ? 'kiezen' : 'home'
  }
  if (hash === '#kiezen') return 'kiezen'
  if (hash === '#kopen') return 'kopen'
  if (hash === '#huren') return 'huren'
  if (hash === '#accessoires') return 'accessoires'
  if (hash === '#verlanglijst') return 'verlanglijst'
  if (hash === '#mand') return 'mand'
  if (hash === '#onderhoud') return 'onderhoud'
  if (hash === '#support') return 'support'
  if (hash === '#service') return 'service'
  if (hash === '#afrekenen') return 'afrekenen'
  if (hash === '#bestellingen') return 'bestellingen'
  if (hash.startsWith('#product/')) return 'product'
  if (hash.startsWith('#onderdeel/')) return 'onderdeel'
  if (hash.startsWith('#bestelling/')) return 'bestelling'
  if (hash.startsWith('#factuur/')) return 'factuur'
  if (hash === '#verhaal') return 'verhaal'
  if (hash === '#onderdelen') return 'onderdelen'
  if (hash === '#zakelijk') return 'zakelijk'
  const page = PAGES.find((p) => hash === `#${p}` || hash.startsWith(`#${p}/`))
  return page ?? 'home'
}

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

export function readOrder(hash: string) {
  const match = /^#(?:bestelling|factuur)\/(.+)$/.exec(hash)
  return match ? decodeURIComponent(match[1]) : null
}

export function readItem(hash: string) {
  const match = /^#onderdeel\/(.+)$/.exec(hash)
  return match ? decodeURIComponent(match[1]) : null
}

export function pageHash(page: Page, order?: string | null, item?: string | null) {
  if (page === 'home') return ''
  if (page === 'onderdeel') return `#onderdeel/${item ?? ''}`
  if (page === 'product') return productHash(order ?? '')
  return WITH_ORDER.includes(page) ? `#${page}/${order ?? ''}` : `#${page}`
}

let transition: Promise<unknown> = Promise.resolve()
export const pageTransition = () => transition
export function trackTransition(done: Promise<unknown>) {
  transition = done
}

}

export const NavContext = createContext<Nav>({ page: 'home', go: () => {}, href: () => '#' })

export const useNav = () => useContext(NavContext)
