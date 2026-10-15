import type { EndId, MaterialId, Modules, SeatCount, Text, Texture } from '../types'

// fictional product for now, prices incl vat

export interface SeatOption {
  id: SeatCount
  label: Text
  price: number
}

export interface EndOption {
  id: EndId
  label: Text
  price: number
}

export interface Material {
  id: MaterialId
  no: string
  label: Text
  fabric: Text
  factor: number // not applied to the base frame
  texture: Texture
}

export interface FabricColor {
  id: string
  label: Text
  hex: string
}

export interface Preset {
  id: string
  label: Text
  modules: Modules
}

export interface Interior {
  id: string
  label: Text
  photo?: { src: string; aspect: number; widthCm: number; floorAt: number } // real photos only, see readme
}

export const PRODUCT_NAME: Text = { nl: 'Bank nr. 1', en: 'Sofa no. 1' }

export const BASE_PRICE = 450
export const STOOL_PRICE = 490

export const SEATS: SeatOption[] = [
  { id: 2, label: { nl: '2-persoons', en: '2-seater' }, price: 1290 },
  { id: 3, label: { nl: '3-persoons', en: '3-seater' }, price: 1790 },
]

export const ENDS: EndOption[] = [
  { id: 'open', label: { nl: 'Open', en: 'Open' }, price: 0 },
  { id: 'arm', label: { nl: 'Armleuning', en: 'Armrest' }, price: 290 },
  { id: 'head', label: { nl: 'Hoofdsteun', en: 'Headrest' }, price: 420 },
]

export const MATERIALS: Material[] = [
  {
    id: 'basis',
    no: '01',
    label: { nl: 'Basis', en: 'Basic' },
    fabric: { nl: 'Katoen', en: 'Cotton' },
    factor: 1,
    texture: 'weave',
  },
  {
    id: 'comfort',
    no: '02',
    label: { nl: 'Comfort', en: 'Comfort' },
    fabric: { nl: 'Wolmix', en: 'Wool blend' },
    factor: 1.2,
    texture: 'melange',
  },
  {
    id: 'luxe',
    no: '03',
    label: { nl: 'Luxe', en: 'Luxury' },
    fabric: { nl: 'Bouclé', en: 'Bouclé' },
    factor: 1.45,
    texture: 'boucle',
  },
  {
    id: 'exclusief',
    no: '04',
    label: { nl: 'Exclusief', en: 'Exclusive' },
    fabric: { nl: 'Velours', en: 'Velvet' },
    factor: 1.8,
    texture: 'velvet',
  },
]

export const COLORS: FabricColor[] = [
  { id: 'wijnrood', label: { nl: 'Wijnrood', en: 'Wine red' }, hex: '#612b36' },
  { id: 'oudroze', label: { nl: 'Oudroze', en: 'Old rose' }, hex: '#d8b6b0' },
  { id: 'koper', label: { nl: 'Koper', en: 'Copper' }, hex: '#9a5d3b' },
  { id: 'ivoor', label: { nl: 'Ivoor', en: 'Ivory' }, hex: '#e6ddcf' },
  { id: 'ink', label: { nl: 'Ink', en: 'Ink' }, hex: '#35312c' },
  { id: 'mosgroen', label: { nl: 'Mosgroen', en: 'Moss green' }, hex: '#5d5f3b' },
]

export const PRESETS: Preset[] = [
  { id: 'compact', label: { nl: 'Compact', en: 'Compact' }, modules: { seats: 2, left: 'arm', right: 'arm', stool: false } },
  { id: 'familie', label: { nl: 'Familie', en: 'Family' }, modules: { seats: 3, left: 'arm', right: 'arm', stool: true } },
  { id: 'lounge', label: { nl: 'Lounge', en: 'Lounge' }, modules: { seats: 3, left: 'head', right: 'arm', stool: true } },
]

export const INTERIORS: Interior[] = [
  { id: 'jaren70', label: { nl: 'Klassiek', en: 'Classic' } },
  { id: 'jaren2020', label: { nl: 'Modern', en: 'Modern' } },
]

export function byId<T extends { id: string | number }>(list: T[], id: T['id']): T {
  return list.find((item) => item.id === id) ?? list[0]
}
