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

export function readState(search: string): PageState {
  const p = new URLSearchParams(search)
  // a link without a design opens the one they had
  const d = lastViewed() ?? DEFAULT_CONFIG
  return {
    config: {
      seats: p.get('zit') === '3' ? 3 : p.get('zit') === '2' ? 2 : d.seats,
      left: endFromParam(p.get('links'), d.left),
      right: endFromParam(p.get('rechts'), d.right),
      stool: p.has('voetenbank') ? p.get('voetenbank') === 'ja' : d.stool,
      material: MATERIALS.find((m) => m.id === p.get('stof'))?.id ?? d.material,
      color: COLORS.find((c) => c.id === p.get('kleur'))?.id ?? d.color,
    },
    style: STYLES.find((s) => s === p.get('huisstijl')) ?? 'neutraal',
    lang: p.get('taal') === 'en' ? 'en' : 'nl',
    // u until the customer says je is fine
    address: p.get('aanspreek') === 'je' ? 'je' : 'u',
  }
}

export const readRent = (search: string) => new URLSearchParams(search).has('huur')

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
