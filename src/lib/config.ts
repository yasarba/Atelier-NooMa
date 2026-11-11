import { useSyncExternalStore } from 'react'
import { COLORS, MATERIALS } from '../data/sofa'
import type { Config, EndId, Lang, Modules } from '../types'
import { loadRecent } from './shop'

export type HouseStyle = 'neutraal' | 'roest' | 'blauw' | 'olijf' | 'wijnrood' | 'rustig' | 'koper'

const STYLES: HouseStyle[] = ['neutraal', 'roest', 'blauw', 'olijf', 'wijnrood', 'rustig', 'koper']
export type Address = 'je' | 'u'

export const DEFAULT_CONFIG: Config = {
  seats: 2,
  left: 'arm',
  right: 'arm',
  stool: false,
  material: 'basis',
  color: 'ink',
}

export const DEFAULT_INTERIOR = 'jaren2020' // modern

// the url keys of a design, also what makes an old link without a page a share link
export const DESIGN_KEYS = ['zit', 'links', 'rechts', 'voetenbank', 'stof', 'kleur']

const END_PARAM: Record<EndId, string> = { open: 'open', arm: 'armleuning', head: 'hoofdsteun' }
const END_CODE: Record<EndId, string> = { open: 'O', arm: 'A', head: 'H' }

export const configCode = (c: Config) =>
  `${END_CODE[c.left]}·${c.seats}·${END_CODE[c.right]}${c.stool ? ' + V' : ''}`

export const sameModules = (a: Modules, b: Modules) =>
  a.seats === b.seats && a.left === b.left && a.right === b.right && a.stool === b.stool

export interface PageState {
  config: Config
  style: HouseStyle
  lang: Lang
  address: Address
}

const endFromParam = (value: string | null, fallback: EndId) =>
  (Object.keys(END_PARAM) as EndId[]).find((id) => END_PARAM[id] === value) ?? fallback

// the last design on screen, if we still sell all of it
function lastViewed(): Config | undefined {
  const c = loadRecent()[0]
  const ends = Object.keys(END_PARAM)
  const known = c && (c.seats === 2 || c.seats === 3) && ends.includes(c.left) && ends.includes(c.right)
    && typeof c.stool === 'boolean' && MATERIALS.some((m) => m.id === c.material) && COLORS.some((x) => x.id === c.color)
  return known ? c : undefined
}

const SEAT_COUNTS = [2, 3] as const

// a link without a design opens the one they had
export function readState(params: URLSearchParams, fallback: Config): PageState {
  return {
    config: {
      seats: SEAT_COUNTS.find((count) => String(count) === params.get('zit')) ?? fallback.seats,
      left: endFromParam(params.get('links'), fallback.left),
      right: endFromParam(params.get('rechts'), fallback.right),
      stool: params.has('voetenbank') ? params.get('voetenbank') === 'ja' : fallback.stool,
      material: MATERIALS.find((material) => material.id === params.get('stof'))?.id ?? fallback.material,
      color: COLORS.find((color) => color.id === params.get('kleur'))?.id ?? fallback.color,
    },
    style: STYLES.find((style) => style === params.get('huisstijl')) ?? 'neutraal',
    lang: params.get('taal') === 'en' ? 'en' : 'nl',
    // u until the customer says je is fine
    address: params.get('aanspreek') === 'je' ? 'je' : 'u',
  }
}

export const isRenting = (params: URLSearchParams) => params.has('huur')

export function writeState({ config: c, style, lang, address }: PageState, withChoices = true, rent = false) {
  const p = new URLSearchParams(
    withChoices
      ? {
          zit: String(c.seats),
          links: END_PARAM[c.left],
          rechts: END_PARAM[c.right],
          voetenbank: c.stool ? 'ja' : 'nee',
          stof: c.material,
          kleur: c.color,
        }
      : {},
  )
  if (style !== 'neutraal') p.set('huisstijl', style)
  if (lang !== 'nl') p.set('taal', lang)
  if (address !== 'u') p.set('aanspreek', address)
  if (rent) p.set('huur', '1')
  const query = p.toString()
  return query ? `?${query}` : ''
}

// the design they were last working on, for pages that have none in the url
let rememberedDesign: Config | null = null
const listeners = new Set<() => void>()

const getRememberedDesign = () => (rememberedDesign ??= lastViewed() ?? DEFAULT_CONFIG)

export function rememberDesign(config: Config) {
  const current = getRememberedDesign()
  if (sameModules(current, config) && current.material === config.material && current.color === config.color) return
  rememberedDesign = config
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useRememberedDesign = () => useSyncExternalStore(subscribe, getRememberedDesign)
