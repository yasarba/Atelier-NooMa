import type { Config, Text } from '../types'

export interface CatalogSofa {
  id: string
  name: Text
  description: Text
  config: Config
  wall: string
}

// Samenstellingen in de catalogus. Prijzen komen uit pricing.ts en worden bij afrekenen
// opnieuw op de server berekend op basis van deze keuzes.
export const CATALOG: CatalogSofa[] = [
  {
    id: 'compact', name: { nl: 'Compact', en: 'Compact' },
    description: { nl: 'Een rustige tweezitter voor kleinere ruimtes.', en: 'A calm two-seater for smaller spaces.' },
    config: { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'basis', color: 'koper' }, wall: '#eadbd2',
  },
  {
    id: 'studio', name: { nl: 'Studio', en: 'Studio' },
    description: { nl: 'Open aan beide kanten, licht en flexibel.', en: 'Open on both sides, light and flexible.' },
    config: { seats: 2, left: 'open', right: 'open', stool: false, material: 'basis', color: 'ivoor' }, wall: '#e9e1d3',
  },
  {
    id: 'duo', name: { nl: 'Duo', en: 'Duo' },
    description: { nl: 'Een tweezitter met één open zijde en zachte wolmix.', en: 'A two-seater with one open side and soft wool blend.' },
    config: { seats: 2, left: 'open', right: 'arm', stool: false, material: 'comfort', color: 'mosgroen' }, wall: '#dfe0d0',
  },
  {
    id: 'familie', name: { nl: 'Familie', en: 'Family' },
    description: { nl: 'Ruimte voor drie, met een losse voetenbank.', en: 'Room for three, with a separate footstool.' },
    config: { seats: 3, left: 'arm', right: 'arm', stool: true, material: 'comfort', color: 'mosgroen' }, wall: '#ebe3d5',
  },
  {
    id: 'arc', name: { nl: 'Arc', en: 'Arc' },
    description: { nl: 'Een open driezitter met hoge hoofdsteun.', en: 'An open three-seater with a tall headrest.' },
    config: { seats: 3, left: 'head', right: 'open', stool: false, material: 'basis', color: 'oudroze' }, wall: '#e9d9d3',
  },
  {
    id: 'lounge', name: { nl: 'Lounge', en: 'Lounge' },
    description: { nl: 'Een diepe zit met hoofdsteun en voetenbank.', en: 'A relaxed seat with a headrest and footstool.' },
    config: { seats: 3, left: 'head', right: 'arm', stool: true, material: 'luxe', color: 'oudroze' }, wall: '#5e2c37',
  },
  {
    id: 'galerie', name: { nl: 'Galerie', en: 'Gallery' },
    description: { nl: 'Velours in wijnrood als uitgesproken middelpunt.', en: 'Wine-red velvet as a confident centrepiece.' },
    config: { seats: 3, left: 'open', right: 'head', stool: false, material: 'exclusief', color: 'wijnrood' }, wall: '#e4cfc9',
  },
  {
    id: 'noir', name: { nl: 'Noir', en: 'Noir' },
    description: { nl: 'Donker velours met twee verschillende zijkanten.', en: 'Dark velvet with two different sides.' },
    config: { seats: 3, left: 'arm', right: 'head', stool: true, material: 'exclusief', color: 'ink' }, wall: '#d9d2c6',
  },
  {
    id: 'atelier', name: { nl: 'Atelier', en: 'Atelier' },
    description: { nl: 'Een royale driezitter in bouclé, met open uiteinden.', en: 'A generous bouclé three-seater with open ends.' },
    config: { seats: 3, left: 'open', right: 'open', stool: true, material: 'luxe', color: 'koper' }, wall: '#e5d6c8',
  },
]
