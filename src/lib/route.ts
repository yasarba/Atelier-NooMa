import { useMemo } from 'react'
import { flushSync } from 'react-dom'
import { generatePath, matchPath, useLocation, useNavigate, useSearchParams } from 'react-router'
import type { Config } from '../types'
import { DESIGN_KEYS, isRenting, readState, useRememberedDesign, writeState, type PageState } from './config'

export type Page = 'home' | 'kiezen' | 'kopen' | 'bank' | 'huren' | 'service' | 'contact' | 'mand' | 'afrekenen'
  | 'bestelling' | 'bestellingen' | 'factuur' | 'zakelijk' | 'verhaal' | 'verlanglijst' | 'onderdelen' | 'onderdeel'
  | '3d' | 'collecties' | 'cadeaubon' | 'onbekend'

// the only place the shape of each url lives
export const PATHS: Record<Page, string> = {
  home: '/',
  kiezen: '/kiezen',
  kopen: '/kopen',
  bank: '/bank/:item?',
  huren: '/huren',
  service: '/service',
  contact: '/contact',
  mand: '/mand',
  afrekenen: '/afrekenen',
  bestelling: '/bestelling/:order?',
  bestellingen: '/bestellingen',
  factuur: '/factuur/:order?',
  zakelijk: '/zakelijk',
  verhaal: '/verhaal',
  verlanglijst: '/verlanglijst',
  onderdelen: '/onderdelen',
  // armleuning/luxe/ivoor, so the rest of the path
  onderdeel: '/onderdeel/*',
  '3d': '/3d',
  collecties: '/collecties',
  cadeaubon: '/cadeaubon',
  // last because it matches everything
  onbekend: '*',
}

const PAGES = Object.keys(PATHS) as Page[]

export interface GoOptions {
  // id of an element to scroll to
  anchor?: string
  config?: Partial<Config>
  order?: string
  // which part on #/onderdeel/armleuning
  item?: string
  // opened from huren
  rent?: boolean
}

function pageOf(pathname: string): Page {
  return PAGES.find((page) => matchPath(PATHS[page], pathname)) ?? 'onbekend'
}

// links from before react router: ?design#kiezen, ?design without a hash, #bestelling/NM-1042
function routerPath({ hash, search }: { hash: string; search: string }) {
  if (hash.startsWith('#/')) return hash.slice(1)

  const oldPath = `/${hash.slice(1)}`
  // #stoffen was an anchor on the homepage
  const isOldPage = !['home', 'onbekend'].includes(pageOf(oldPath))
  const isOldShareLink = !hash && DESIGN_KEYS.some((key) => new URLSearchParams(search).has(key))

  if (isOldPage) return `${oldPath}${search}`
  if (isOldShareLink) return `/kiezen${search}`
  return `/${search}`
}

export function upgradeOldLink() {
  const { pathname, search, hash } = window.location
  if (hash.startsWith('#/') && !search) return
  try {
    window.history.replaceState(null, '', `${pathname}#${routerPath({ hash, search })}`)
  } catch {
    // file:// can block this
  }
}

// for code that runs before the router, old links included
export function readPage(location: { hash: string; search: string }) {
  return pageOf(routerPath(location).split('?')[0])
}

export function usePage() {
  return pageOf(useLocation().pathname)
}

// design, house style, language and je/u, all from the url
export function usePageState() {
  const [params, setParams] = useSearchParams()
  const page = usePage()
  const remembered = useRememberedDesign()
  const state = useMemo(() => readState(params, remembered), [params, remembered])
  const renting = page === 'kiezen' && isRenting(params)

  const update = (patch: Partial<PageState>) => {
    setParams(writeState({ ...state, ...patch }, page === 'kiezen', renting), { replace: true })
  }

  return { ...state, renting, update }
}

function pathFor(to: Page, { order, item }: GoOptions) {
  if (to === 'bestelling' || to === 'factuur') return generatePath(PATHS[to], { order })
  if (to === 'bank') return generatePath(PATHS[to], { item })
  if (to === 'onderdeel') return generatePath(PATHS[to], { '*': item ?? '' })
  return PATHS[to]
}

export function useNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const page = usePage()
  const state = usePageState()

  // house style, language and je/u go along to every page, the design only to the configurator
  const target = (to: Page, options: GoOptions = {}) => {
    const toConfigurator = to === 'kiezen'
    const config = { ...state.config, ...options.config }
    const search = writeState({ ...state, config }, toConfigurator, toConfigurator && !!options.rent)
    return { pathname: pathFor(to, options), search }
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const next = target(to, options)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (next.pathname === location.pathname && next.search === location.search) {
      scrollTo(options.anchor, !calm)
      return
    }

    const changePage = () => {
      flushSync(() => navigate(next))
      scrollTo(options.anchor, false)
    }

    if (to === page || calm || !('startViewTransition' in document)) {
      changePage()
      return
    }

    // no morph from an open dialog
    const covered = !!document.querySelector('dialog[open]')
    sharePodium(covered)
    const transition = document.startViewTransition(() => {
      changePage()
      sharePodium(covered)
    })
    trackTransition(transition.finished)
  }

  return { page, go, target }
}

function scrollTo(anchor: string | undefined, smooth: boolean) {
  const element = anchor ? document.getElementById(anchor) : null
  // questions from search open
  if (element instanceof HTMLDetailsElement) element.open = true
  if (element) element.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  else window.scrollTo({ top: 0 })
}

// only when mostly on screen
// covered: a dialog is open
function sharePodium(covered: boolean) {
  const podium = document.querySelector<HTMLElement>('[data-podium]')
  if (!podium) return
  const box = podium.getBoundingClientRect()
  const visible = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0)
  podium.style.viewTransitionName = !covered && visible > box.height / 2 ? 'podium' : ''
}

// the hero title waits for this
let transition: Promise<unknown> = Promise.resolve()
export const pageTransition = () => transition
function trackTransition(done: Promise<unknown>) {
  transition = done
}
