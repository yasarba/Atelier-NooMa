import type { Config, Text } from '../types'

// de banken op de Kopen-pagina. Voeg gerust een bank toe: kopieer een blok en pas aan.
// De prijs wordt automatisch berekend uit de configuratie (zelfde als in de configurator).

export interface CatalogSofa {
  id: string
  name: Text
  tagline: Text
  config: Config
  wall: string // achtergrondkleur van de kaart
  floor: string
}

export const CATALOG: CatalogSofa[] = [
  {
    id: 'compact',
    name: { nl: 'Compact', en: 'Compact' },
    tagline: { nl: 'Voor kleine ruimtes en eerste huizen.', en: 'For small spaces and first homes.' },
    config: { seats: 2, left: 'arm', right: 'arm', stool: false, material: 'basis', color: 'koper' },
    wall: '#eadbd2',
    floor: '#d8c0b2',
  },
  {
    id: 'studio',
    name: { nl: 'Studio', en: 'Studio' },
    tagline: { nl: 'Open en licht, zonder zijkanten.', en: 'Open and light, without sides.' },
    config: { seats: 2, left: 'open', right: 'open', stool: false, material: 'basis', color: 'ivoor' },
    wall: '#e9e1d3',
    floor: '#d6c8b2',
  },
  {
    id: 'familie',
    name: { nl: 'Familie', en: 'Family' },
    tagline: { nl: 'Ruim voor drie, met voetenbank.', en: 'Room for three, with a footstool.' },
    config: { seats: 3, left: 'arm', right: 'arm', stool: true, material: 'comfort', color: 'mosgroen' },
    wall: '#ebe3d5',
    floor: '#d6c8b2',
  },
  {
    id: 'lounge',
    name: { nl: 'Lounge', en: 'Lounge' },
    tagline: { nl: 'Hoofdsteun links, om lang in te zakken.', en: 'Headrest on the left, made for sinking in.' },
    config: { seats: 3, left: 'head', right: 'arm', stool: true, material: 'luxe', color: 'oudroze' },
    wall: '#5e2c37',
    floor: '#4a222b',
  },
  {
    id: 'galerie',
    name: { nl: 'Galerie', en: 'Gallery' },
    tagline: { nl: 'Velours in wijnrood, een echt statement.', en: 'Wine red velvet, a real statement.' },
    config: { seats: 3, left: 'open', right: 'head', stool: false, material: 'exclusief', color: 'wijnrood' },
    wall: '#e4cfc9',
    floor: '#cdb2aa',
  },
  {
    id: 'noir',
    name: { nl: 'Noir', en: 'Noir' },
    tagline: { nl: 'Donker, strak en volledig uitgerust.', en: 'Dark, sleek and fully equipped.' },
    config: { seats: 3, left: 'arm', right: 'head', stool: true, material: 'exclusief', color: 'ink' },
    wall: '#d9d2c6',
    floor: '#bfb5a4',
  },
]
