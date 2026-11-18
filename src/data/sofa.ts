import type { ColorId, Config, EndId, ItemId, MaterialId, Modules, SeatCount, Text, Texture } from '../types'

// fictional product for now, prices incl vat

interface SeatOption {
  id: SeatCount
  label: Text
  price: number
}

interface EndOption {
  id: EndId
  label: Text
  price: number
}

export interface Material {
  id: MaterialId
  // the dutch word in the url
  slug: string
  no: string
  label: Text
  fabric: Text
  factor: number // not applied to the base frame
  texture: Texture
  care: Text
}

interface FabricColor {
  id: ColorId
  slug: string
  label: Text
  hex: string
}

export interface Preset {
  id: string
  label: Text
  modules: Modules
}

export interface CatalogItem {
  id: string
  slug: string
  label: Text
  detail: Text
  code: string
  config: Config
  wall: string
}

export interface Item {
  id: ItemId
  slug: string
  group: 'part' | 'extra'
  label: Text
  text: Text
  price: number // without fabric
  fabric: boolean
}

export interface Interior {
  id: string
  label: Text
  photo?: { src: string; aspect: number; widthCm: number; floorAt: number } // real photos only, see readme
}

export const PRODUCT_NAME: Text = { nl: 'Bank nr. 1', en: 'Sofa no. 1' }

// let, so the prices from laravel reach every import (see applyServer)
export let BASE_PRICE = 450
export let STOOL_PRICE = 490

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
    id: 'basic',
    slug: 'basis',
    no: '01',
    label: { nl: 'Basis', en: 'Basic' },
    fabric: { nl: 'Katoen', en: 'Cotton' },
    factor: 1,
    texture: 'weave',
    care: {
      nl: 'Elke week stofzuigen met een zachte borstel. Vlekken meteen deppen met lauw water, niet wrijven.',
      en: 'Vacuum weekly with a soft brush. Dab stains straight away with lukewarm water, never rub.',
    },
  },
  {
    id: 'comfort',
    slug: 'comfort',
    no: '02',
    label: { nl: 'Comfort', en: 'Comfort' },
    fabric: { nl: 'Wolmix', en: 'Wool blend' },
    factor: 1.2,
    texture: 'melange',
    care: {
      nl: 'Af en toe luchten en uitborstelen. Wol houdt vuil buiten, vaak is een vochtige doek genoeg.',
      en: 'Air and brush it now and then. Wool keeps dirt out, a damp cloth is often enough.',
    },
  },
  {
    id: 'luxury',
    slug: 'luxe',
    no: '03',
    label: { nl: 'Luxe', en: 'Luxury' },
    fabric: { nl: 'Bouclé', en: 'Bouclé' },
    factor: 1.45,
    texture: 'boucle',
    care: {
      nl: 'Stofzuigen zonder borstel, zo blijven de lusjes heel. Een losse lus afknippen, nooit trekken.',
      en: 'Vacuum without a brush so the loops stay intact. Snip a loose loop, never pull it.',
    },
  },
  {
    id: 'exclusive',
    slug: 'exclusief',
    no: '04',
    label: { nl: 'Exclusief', en: 'Exclusive' },
    fabric: { nl: 'Velours', en: 'Velvet' },
    factor: 1.8,
    texture: 'velvet',
    care: {
      nl: 'Met de vleug mee borstelen. Drukplekken verdwijnen met wat stoom van een afstand.',
      en: 'Brush with the pile. Pressure marks fade with a little steam from a distance.',
    },
  },
]

export const COLORS: FabricColor[] = [
  { id: 'wine-red', slug: 'wijnrood', label: { nl: 'Wijnrood', en: 'Wine red' }, hex: '#612b36' },
  { id: 'old-rose', slug: 'oudroze', label: { nl: 'Oudroze', en: 'Old rose' }, hex: '#d8b6b0' },
  { id: 'copper', slug: 'koper', label: { nl: 'Koper', en: 'Copper' }, hex: '#9a5d3b' },
  { id: 'ivory', slug: 'ivoor', label: { nl: 'Ivoor', en: 'Ivory' }, hex: '#e6ddcf' },
  { id: 'ink', slug: 'ink', label: { nl: 'Ink', en: 'Ink' }, hex: '#35312c' },
  { id: 'moss-green', slug: 'mosgroen', label: { nl: 'Mosgroen', en: 'Moss green' }, hex: '#5d5f3b' },
]

export const PRESETS: Preset[] = [
  {
    id: 'compact',
    label: { nl: 'Compact', en: 'Compact' },
    modules: { seats: 2, left: 'arm', right: 'arm', stool: false },
  },
  {
    id: 'family',
    label: { nl: 'Familie', en: 'Family' },
    modules: { seats: 3, left: 'arm', right: 'arm', stool: true },
  },
  {
    id: 'lounge',
    label: { nl: 'Lounge', en: 'Lounge' },
    modules: { seats: 3, left: 'head', right: 'arm', stool: true },
  },
]

// compact, family and lounge match the homepage
export const CATALOG: CatalogItem[] = [
  {
    id: 'compact',
    slug: 'compact',
    label: { nl: 'Compact', en: 'Compact' },
    code: 'A-2-A',
    wall: '#eadbd2',
    detail: { nl: 'Een rustige tweezitter voor kleinere ruimtes.', en: 'A calm two-seater for smaller rooms.' },
    config: { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'basic', color: 'copper' },
  },
  {
    id: 'studio',
    slug: 'studio',
    label: { nl: 'Studio', en: 'Studio' },
    code: 'O-2-O',
    wall: '#e9e1d3',
    detail: { nl: 'Open aan beide kanten, licht en flexibel.', en: 'Open on both sides, light and flexible.' },
    config: { seats: 2, left: 'open', right: 'open', stool: false, material: 'basic', color: 'ivory' },
  },
  {
    id: 'duo',
    slug: 'duo',
    label: { nl: 'Duo', en: 'Duo' },
    code: 'O-2-A',
    wall: '#dfe0d0',
    detail: {
      nl: 'Een tweezitter met één open zijde en zachte wolmix.',
      en: 'A two-seater with one open side and soft wool blend.',
    },
    config: { seats: 2, left: 'open', right: 'arm', stool: false, material: 'comfort', color: 'moss-green' },
  },
  {
    id: 'family',
    slug: 'familie',
    label: { nl: 'Familie', en: 'Family' },
    code: 'A-3-V',
    wall: '#ebe3d5',
    detail: { nl: 'Ruimte voor drie, met een losse voetenbank.', en: 'Room for three, with a loose footstool.' },
    config: { seats: 3, left: 'arm', right: 'arm', stool: true, material: 'basic', color: 'moss-green' },
  },
  {
    id: 'arc',
    slug: 'arc',
    label: { nl: 'Arc', en: 'Arc' },
    code: 'H-3-O',
    wall: '#e9d9d3',
    detail: { nl: 'Een open drieezitter met hoge hoofdsteun.', en: 'An open three-seater with a high headrest.' },
    config: { seats: 3, left: 'head', right: 'open', stool: false, material: 'basic', color: 'old-rose' },
  },
  {
    id: 'lounge',
    slug: 'lounge',
    label: { nl: 'Lounge', en: 'Lounge' },
    code: 'H-3-V',
    wall: '#5e2c37',
    detail: { nl: 'Drie zitplaatsen, hoofdsteun en voetenbank.', en: 'Three seats, headrest and footstool.' },
    config: { seats: 3, left: 'head', right: 'arm', stool: true, material: 'basic', color: 'old-rose' },
  },
  {
    id: 'gallery',
    slug: 'galerie',
    label: { nl: 'Galerie', en: 'Gallery' },
    code: 'O-3-H',
    wall: '#e4cfc9',
    detail: { nl: 'Een brede bank met hoofdsteun in velours.', en: 'A wide sofa with headrest in velvet.' },
    config: { seats: 3, left: 'open', right: 'head', stool: false, material: 'exclusive', color: 'wine-red' },
  },
  {
    id: 'noir',
    slug: 'noir',
    label: { nl: 'Noir', en: 'Noir' },
    code: 'A-3-V',
    wall: '#d9d2c6',
    detail: { nl: 'Donkere velours, hoofdsteun en voetenbank.', en: 'Dark velvet, headrest and footstool.' },
    config: { seats: 3, left: 'arm', right: 'head', stool: true, material: 'exclusive', color: 'ink' },
  },
  {
    id: 'atelier',
    slug: 'atelier',
    label: { nl: 'Atelier', en: 'Atelier' },
    code: 'O-3-V',
    wall: '#e5d6c8',
    detail: { nl: 'Ruim en zacht, met een losse voetenbank.', en: 'Spacious and soft, with a loose footstool.' },
    config: { seats: 3, left: 'open', right: 'open', stool: true, material: 'luxury', color: 'copper' },
  },
]

// amounts from annemarie, 9 nov
export const GIFT_AMOUNTS = [50, 100, 150, 200, 400]

// placeholder, same for everyone
export const SALE_START = '2026-12-01T00:00:00+01:00'

export const ITEMS: Item[] = [
  {
    id: 'armrest',
    slug: 'armleuning',
    group: 'part',
    label: { nl: 'Armleuning', en: 'Armrest' },
    price: 290,
    fabric: true,
    text: {
      nl: 'Maakt van een open kant een armleuning, of vervangt een oude. Past links en rechts.',
      en: 'Turns an open end into an armrest, or replaces an old one. Fits left and right.',
    },
  },
  {
    id: 'headrest',
    slug: 'hoofdsteun',
    group: 'part',
    label: { nl: 'Hoofdsteun', en: 'Headrest' },
    price: 420,
    fabric: true,
    text: {
      nl: 'Hoog aan de buitenkant en laag bij de zit, om tegenaan te liggen. Past links en rechts.',
      en: 'High on the outside and low by the seat, to lean back against. Fits left and right.',
    },
  },
  {
    // price 0, the seat part takes its price from SEATS
    id: 'seat',
    slug: 'zitdeel',
    group: 'part',
    label: { nl: 'Zitdeel', en: 'Seat' },
    price: 0,
    fabric: true,
    text: {
      nl: 'Nieuwe zit- en rugkussens op hetzelfde onderstel. Zo krijgt de bank een andere stof of kleur.',
      en: 'New seat and back cushions on the same base. That gives the sofa another fabric or colour.',
    },
  },
  {
    id: 'footstool',
    slug: 'voetenbank',
    group: 'part',
    label: { nl: 'Voetenbank', en: 'Footstool' },
    price: STOOL_PRICE,
    fabric: true,
    text: {
      nl: 'Even hoog als de zit en los te zetten. Ook later nog bij te kopen.',
      en: 'As high as the seat and free standing. Can be added later too.',
    },
  },
  {
    id: 'cushion',
    slug: 'sierkussen',
    group: 'extra',
    label: { nl: 'Sierkussen', en: 'Cushion' },
    price: 65,
    fabric: true,
    text: {
      nl: 'In dezelfde stof als de bank, of juist in een andere.',
      en: 'In the same fabric as the sofa, or a different one.',
    },
  },
  {
    id: 'swatches',
    slug: 'stalen',
    group: 'extra',
    label: { nl: 'Stalenset', en: 'Swatch set' },
    price: 10,
    fabric: false,
    text: {
      nl: 'Alle vier de stoffen in alle zes kleuren. Om thuis te voelen en naast de vloer en de muur te leggen.',
      en: 'All four fabrics in all six colours. To feel at home and hold against the floor and the wall.',
    },
  },
]

// made up share of the price per month
export const RENT = [
  { months: 3, share: 0.06 },
  { months: 6, share: 0.05 },
  { months: 12, share: 0.04 },
  { months: 24, share: 0.03 },
]

// the classic room comes back once it has renders too
export const INTERIORS: Interior[] = [{ id: 'modern', label: { nl: 'Modern', en: 'Modern' } }]

export interface ServerData {
  basePrice: number | null
  stoolPrice: number | null
  seats: SeatOption[]
  ends: EndOption[]
  materials: Material[]
  colors: FabricColor[]
  rent: { months: number; share: number }[]
}

// what the admin changed in laravel, before the first render. the lists keep their identity, so imports see it too
export function applyServer(data: ServerData) {
  const replace = <T>(list: T[], next?: T[]) => {
    if (next?.length) list.splice(0, list.length, ...next)
  }
  if (data.basePrice != null) BASE_PRICE = data.basePrice
  if (data.stoolPrice != null) STOOL_PRICE = data.stoolPrice
  replace(SEATS, data.seats)
  replace(ENDS, data.ends)
  replace(MATERIALS, data.materials)
  replace(COLORS, data.colors)
  replace(RENT, data.rent)
  byId(ITEMS, 'footstool').price = STOOL_PRICE
}

export function byId<T extends { id: string | number }>(list: T[], id: T['id']): T {
  return list.find((item) => item.id === id) ?? list[0]
}
