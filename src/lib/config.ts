import { useSyncExternalStore } from 'react'
import { COLORS, MATERIALS, SEATS, byId } from '../data/sofa'
import type { Config, EndId, Lang, Modules } from '../types'
import { loadRecent } from './shop'

export type HouseStyle = 'neutral' | 'rust' | 'blue' | 'olive' | 'burgundy' | 'calm' | 'copper'

// the code uses english names, these are the dutch words visitors see in the url
export const URL_PARAMS = {
  seats: 'zit',
  left: 'links',
  right: 'rechts',
  stool: 'voetenbank',
  material: 'stof',
  color: 'kleur',
  houseStyle: 'huisstijl',
  language: 'taal',
  address: 'aanspreek',
  rent: 'huur',
}
const YES = 'ja'
const NO = 'nee'

const STYLE_IN_URL: Record<HouseStyle, string> = {
  neutral: 'neutraal',
  rust: 'roest',
  blue: 'blauw',
  olive: 'olijf',
  burgundy: 'wijnrood',
  calm: 'rustig',
  copper: 'koper',
}
const STYLES = Object.keys(STYLE_IN_URL) as HouseStyle[]

export type Address = 'je' | 'u'

export const DEFAULT_CONFIG: Config = {
  seats: 2,
  left: 'arm',
  right: 'arm',
  stool: false,
  material: 'basic',
  color: 'ink',
}

export const DEFAULT_INTERIOR = 'modern'

// the url keys of a design, also what makes an old link without a page a share link
export const DESIGN_KEYS = [
  URL_PARAMS.seats,
  URL_PARAMS.left,
  URL_PARAMS.right,
  URL_PARAMS.stool,
  URL_PARAMS.material,
  URL_PARAMS.color,
]

const END_IN_URL: Record<EndId, string> = { open: 'open', arm: 'armleuning', head: 'hoofdsteun' }
const END_CODE: Record<EndId, string> = { open: 'O', arm: 'A', head: 'H' }

export const configCode = (config: Config) =>
  `${END_CODE[config.left]}·${config.seats}·${END_CODE[config.right]}${config.stool ? ' + V' : ''}`

export const isSameModules = (first: Modules, second: Modules) =>
  first.seats === second.seats &&
  first.left === second.left &&
  first.right === second.right &&
  first.stool === second.stool

export interface PageState {
  config: Config
  style: HouseStyle
  lang: Lang
  address: Address
}

const endFromUrl = (value: string | null, fallback: EndId) =>
  (Object.keys(END_IN_URL) as EndId[]).find((id) => END_IN_URL[id] === value) ?? fallback

// the last design on screen, if we still sell all of it
function lastViewed(): Config | undefined {
  const recent = loadRecent()[0]
  const ends = Object.keys(END_IN_URL)
  const known =
    recent &&
    SEATS.some((seat) => seat.id === recent.seats) &&
    ends.includes(recent.left) &&
    ends.includes(recent.right) &&
    typeof recent.stool === 'boolean' &&
    MATERIALS.some((material) => material.id === recent.material) &&
    COLORS.some((color) => color.id === recent.color)
  return known ? recent : undefined
}

// a link without a design opens the one they had
export function readState(params: URLSearchParams, fallback: Config): PageState {
  return {
    config: {
      seats: SEATS.find((seat) => String(seat.id) === params.get(URL_PARAMS.seats))?.id ?? fallback.seats,
      left: endFromUrl(params.get(URL_PARAMS.left), fallback.left),
      right: endFromUrl(params.get(URL_PARAMS.right), fallback.right),
      stool: params.has(URL_PARAMS.stool) ? params.get(URL_PARAMS.stool) === YES : fallback.stool,
      material:
        MATERIALS.find((material) => material.slug === params.get(URL_PARAMS.material))?.id ?? fallback.material,
      color: COLORS.find((color) => color.slug === params.get(URL_PARAMS.color))?.id ?? fallback.color,
    },
    style: STYLES.find((style) => STYLE_IN_URL[style] === params.get(URL_PARAMS.houseStyle)) ?? 'neutral',
    lang: params.get(URL_PARAMS.language) === 'en' ? 'en' : 'nl',
    // u until the customer says je is fine
    address: params.get(URL_PARAMS.address) === 'je' ? 'je' : 'u',
  }
}

export const isRenting = (params: URLSearchParams) => params.has(URL_PARAMS.rent)

export function writeState({ config, style, lang, address }: PageState, withChoices = true, rent = false) {
  const params = new URLSearchParams()
  if (withChoices) {
    params.set(URL_PARAMS.seats, String(config.seats))
    params.set(URL_PARAMS.left, END_IN_URL[config.left])
    params.set(URL_PARAMS.right, END_IN_URL[config.right])
    params.set(URL_PARAMS.stool, config.stool ? YES : NO)
    params.set(URL_PARAMS.material, byId(MATERIALS, config.material).slug)
    params.set(URL_PARAMS.color, byId(COLORS, config.color).slug)
  }
  if (style !== 'neutral') params.set(URL_PARAMS.houseStyle, STYLE_IN_URL[style])
  if (lang !== 'nl') params.set(URL_PARAMS.language, lang)
  if (address !== 'u') params.set(URL_PARAMS.address, address)
  if (rent) params.set(URL_PARAMS.rent, '1')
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
