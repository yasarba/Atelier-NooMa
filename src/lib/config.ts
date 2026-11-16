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

export const configCode = (config: Config) =>
  `${END_CODE[config.left]}·${config.seats}·${END_CODE[config.right]}${config.stool ? ' + V' : ''}`

export const isSameModules = (first: Modules, second: Modules) =>
  first.seats === second.seats && first.left === second.left && first.right === second.right && first.stool === second.stool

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
  const recent = loadRecent()[0]
  const ends = Object.keys(END_PARAM)
  const known = recent && (recent.seats === 2 || recent.seats === 3) && ends.includes(recent.left) && ends.includes(recent.right)
    && typeof recent.stool === 'boolean' && MATERIALS.some((material) => material.id === recent.material) && COLORS.some((color) => color.id === recent.color)
  return known ? recent : undefined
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

export function writeState({ config, style, lang, address }: PageState, withChoices = true, rent = false) {
  const params = new URLSearchParams(
    withChoices
      ? {
          zit: String(config.seats),
          links: END_PARAM[config.left],
          rechts: END_PARAM[config.right],
          voetenbank: config.stool ? 'ja' : 'nee',
          stof: config.material,
          kleur: config.color,
        }
      : {},
  )
  if (style !== 'neutraal') params.set('huisstijl', style)
  if (lang !== 'nl') params.set('taal', lang)
  if (address !== 'u') params.set('aanspreek', address)
  if (rent) params.set('huur', '1')
  const query = params.toString()
  return query ? `?${query}` : ''
}

// the design they were last working on, for pages that have none in the url
let rememberedDesign: Config | null = null
const listeners = new Set<() => void>()

const getRememberedDesign = () => (rememberedDesign ??= lastViewed() ?? DEFAULT_CONFIG)

export function rememberDesign(config: Config) {
  const current = getRememberedDesign()
  if (isSameModules(current, config) && current.material === config.material && current.color === config.color) return
  rememberedDesign = config
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useRememberedDesign = () => useSyncExternalStore(subscribe, getRememberedDesign)
