import { useMemo } from 'react'
import { flushSync } from 'react-dom'
import { generatePath, matchPath, useLocation, useNavigate, useSearchParams } from 'react-router'
import { CATALOG, COLORS, ITEMS, MATERIALS, SEATS, byId } from '../data/sofa'
import type { Config, Loose } from '../types'
import { DESIGN_KEYS, isRenting, readState, useRememberedDesign, writeState, type PageState } from './config'
import { prefersReducedMotion } from './motion'

// every page and its url, the only place the shape of a url lives
// names are english for the code, the urls stay dutch because visitors see those
export const PATHS = {
  home: '/',
  configurator: '/kiezen',
  shop: '/kopen',
  sofa: '/bank/:sofa?',
  collections: '/collecties',
  giftCard: '/cadeaubon',
  parts: '/onderdelen',
  // armleuning/luxe/ivoor/3, the part and the fabric and size it starts in
  part: '/onderdeel/*',
  model: '/3d',
  rent: '/huren',
  business: '/zakelijk',
  support: '/service',
  contact: '/contact',
  story: '/verhaal',
  wishlist: '/verlanglijst',
  cart: '/mand',
  checkout: '/afrekenen',
  order: '/bestelling/:orderId?',
  orders: '/bestellingen',
  invoice: '/factuur/:orderId?',
  // last because it matches everything
  notFound: '*',
}

export type Page = keyof typeof PATHS

const PAGES = Object.keys(PATHS) as Page[]

export interface GoOptions {
  // id of an element to scroll to
  anchor?: string
  config?: Partial<Config>
  orderId?: string
  sofaId?: string
  // the part page opens on this part, fabric and size
  line?: Loose
  // the configurator was opened from the rent page
  rent?: boolean
}

function pageOf(pathname: string): Page {
  return PAGES.find((page) => matchPath(PATHS[page], pathname)) ?? 'notFound'
}

// links from before react router: ?design#kiezen, ?design without a hash, #bestelling/NM-1042
function routerPathOf({ hash, search }: { hash: string; search: string }) {
  if (hash.startsWith('#/')) return hash.slice(1)

  const oldPath = `/${hash.slice(1)}`
  const oldPage = pageOf(oldPath)
  // #stoffen was an anchor on the homepage
  const isOldPage = oldPage !== 'home' && oldPage !== 'notFound'
  const isOldShareLink = !hash && DESIGN_KEYS.some((key) => new URLSearchParams(search).has(key))

  if (isOldPage) return `${oldPath}${search}`
  if (isOldShareLink) return `${PATHS.configurator}${search}`
  return `/${search}`
}

export function upgradeOldLink() {
  const { pathname, search, hash } = window.location
  if (hash.startsWith('#/') && !search) return
  try {
    window.history.replaceState(null, '', `${pathname}#${routerPathOf({ hash, search })}`)
  } catch {
    // file:// can block this
  }
}

// for code that runs before the router, old links included
export function readPage(location: { hash: string; search: string }) {
  return pageOf(routerPathOf(location).split('?')[0])
}

// the header and the layout sit outside the routes, so they ask the url which page is open
export function usePage() {
  return pageOf(useLocation().pathname)
}

// design, house style, language and je/u, all from the url
export function usePageState() {
  const [params, setParams] = useSearchParams()
  const page = usePage()
  const remembered = useRememberedDesign()
  const state = useMemo(() => readState(params, remembered), [params, remembered])
  const onConfigurator = page === 'configurator'
  const renting = onConfigurator && isRenting(params)

  const update = (patch: Partial<PageState>) => {
    setParams(writeState({ ...state, ...patch }, onConfigurator, renting), { replace: true })
  }

  return { ...state, renting, update }
}

// the url says armleuning/luxe/ivoor, the code armrest/luxury/ivory
export function partUrl(line: Loose) {
  const words = [
    ITEMS.find((item) => item.id === line.item)?.slug ?? line.item,
    line.material && byId(MATERIALS, line.material).slug,
    line.color && byId(COLORS, line.color).slug,
    line.seats,
  ]
  return words.filter((word) => word !== undefined).join('/')
}

export function readPartUrl(path: string) {
  const [item, material, color, seats] = path.split('/')
  return {
    item: ITEMS.find((option) => option.slug === item),
    material: MATERIALS.find((option) => option.slug === material)?.id,
    color: COLORS.find((option) => option.slug === color)?.id,
    seats: SEATS.find((option) => String(option.id) === seats)?.id,
  }
}

function pathFor(page: Page, { orderId, sofaId, line }: GoOptions) {
  const sofa = sofaId && byId(CATALOG, sofaId).slug
  return generatePath(PATHS[page], { orderId, sofa, '*': line ? partUrl(line) : '' })
}

export function useNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const page = usePage()
  const state = usePageState()

  // house style, language and je/u go along to every page, the design only to the configurator
  const linkTarget = (to: Page, options: GoOptions = {}) => {
    const toConfigurator = to === 'configurator'
    const config = { ...state.config, ...options.config }
    const search = writeState({ ...state, config }, toConfigurator, toConfigurator && !!options.rent)
    return { pathname: pathFor(to, options), search }
  }

  const go = (to: Page, options: GoOptions = {}) => {
    const next = linkTarget(to, options)
    const calm = prefersReducedMotion()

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
    const dialogOpen = !!document.querySelector('dialog[open]')
    sharePodium(dialogOpen)
    const transition = document.startViewTransition(() => {
      changePage()
      sharePodium(dialogOpen)
    })
    trackTransition(transition.finished)
  }

  return { go, linkTarget }
}

function scrollTo(anchor: string | undefined, smooth: boolean) {
  const element = anchor ? document.getElementById(anchor) : null
  // questions from search open
  if (element instanceof HTMLDetailsElement) element.open = true
  if (element) element.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  else window.scrollTo({ top: 0 })
}

// only when mostly on screen
function sharePodium(dialogOpen: boolean) {
  const podium = document.querySelector<HTMLElement>('[data-podium]')
  if (!podium) return
  const box = podium.getBoundingClientRect()
  const visible = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0)
  podium.style.viewTransitionName = !dialogOpen && visible > box.height / 2 ? 'podium' : ''
}

// the hero title waits for this
let transition: Promise<unknown> = Promise.resolve()
export const pageTransition = () => transition
function trackTransition(done: Promise<unknown>) {
  transition = done
}
