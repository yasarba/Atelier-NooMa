import type { Config, EndId, MaterialId, Modules, SeatCount, Text, Texture } from '../types'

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
  care: Text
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

export interface CatalogItem {
  id: string
  label: Text
  config: Config
  wall: string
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
    care: {
      nl: 'Elke week stofzuigen met een zachte borstel. Vlekken meteen deppen met lauw water, niet wrijven.',
      en: 'Vacuum weekly with a soft brush. Dab stains straight away with lukewarm water, never rub.',
    },
  },
  {
    id: 'comfort',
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
    id: 'luxe',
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
    id: 'exclusief',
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

// the kopen page. compact, familie and lounge look the same as on the homepage
export const CATALOG: CatalogItem[] = [
  { id: 'compact', label: { nl: 'Compact', en: 'Compact' }, wall: '#eadbd2', config: { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'basis', color: 'koper' } },
  { id: 'studio', label: { nl: 'Studio', en: 'Studio' }, wall: '#e9e1d3', config: { seats: 2, left: 'open', right: 'open', stool: false, material: 'basis', color: 'ivoor' } },
  { id: 'duo', label: { nl: 'Duo', en: 'Duo' }, wall: '#dfe0d0', config: { seats: 2, left: 'open', right: 'arm', stool: false, material: 'comfort', color: 'mosgroen' } },
  { id: 'familie', label: { nl: 'Familie', en: 'Family' }, wall: '#ebe3d5', config: { seats: 3, left: 'arm', right: 'arm', stool: true, material: 'basis', color: 'mosgroen' } },
  { id: 'arc', label: { nl: 'Arc', en: 'Arc' }, wall: '#e9d9d3', config: { seats: 3, left: 'head', right: 'open', stool: false, material: 'basis', color: 'oudroze' } },
  { id: 'lounge', label: { nl: 'Lounge', en: 'Lounge' }, wall: '#5e2c37', config: { seats: 3, left: 'head', right: 'arm', stool: true, material: 'basis', color: 'oudroze' } },
  { id: 'galerie', label: { nl: 'Galerie', en: 'Gallery' }, wall: '#e4cfc9', config: { seats: 3, left: 'open', right: 'head', stool: false, material: 'exclusief', color: 'wijnrood' } },
  { id: 'noir', label: { nl: 'Noir', en: 'Noir' }, wall: '#d9d2c6', config: { seats: 3, left: 'arm', right: 'head', stool: true, material: 'exclusief', color: 'ink' } },
  { id: 'atelier', label: { nl: 'Atelier', en: 'Atelier' }, wall: '#e5d6c8', config: { seats: 3, left: 'open', right: 'open', stool: true, material: 'luxe', color: 'koper' } },
]

// renting: each month a share of the price, the longer the lower. made up too
export const RENT = [
  { months: 3, share: 0.06 },
  { months: 6, share: 0.05 },
  { months: 12, share: 0.04 },
  { months: 24, share: 0.03 },
]

// klassiek comes back once it has renders too
export const INTERIORS: Interior[] = [
  { id: 'jaren2020', label: { nl: 'Modern', en: 'Modern' } },
]

export function byId<T extends { id: string | number }>(list: T[], id: T['id']): T {
  return list.find((item) => item.id === id) ?? list[0]
}
