import type { Config, Text } from '../types'

export interface CatalogSofa {
  id: string
  name: Text
  description: Text
  config: Config
  wall: string
}

// Banken voor de kopenpagina.
// De server berekent de definitieve prijs opnieuw bij het afrekenen.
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
  // Extra ontwerpen
  {
    id: 'nora', name: { nl: 'Nora', en: 'Nora' },
    description: { nl: 'Een compacte tweezitter met hoofdsteun en lichte wolmix.', en: 'A compact two-seater with a headrest and soft wool blend.' },
    config: { seats: 2, left: 'head', right: 'open', stool: false, material: 'comfort', color: 'ivoor' }, wall: '#e9e1d3',
  },
  {
    id: 'linde', name: { nl: 'Linde', en: 'Linde' },
    description: { nl: 'Een zachte tweezitter met voetenbank in mosgroene bouclé.', en: 'A soft two-seater with a footstool in moss-green bouclé.' },
    config: { seats: 2, left: 'open', right: 'arm', stool: true, material: 'luxe', color: 'mosgroen' }, wall: '#dfe0d0',
  },
  {
    id: 'milo', name: { nl: 'Milo', en: 'Milo' },
    description: { nl: 'Een uitgesproken tweezitter met twee verschillende uiteinden.', en: 'A distinctive two-seater with two different ends.' },
    config: { seats: 2, left: 'head', right: 'arm', stool: false, material: 'basis', color: 'wijnrood' }, wall: '#e4cfc9',
  },
  {
    id: 'mara', name: { nl: 'Mara', en: 'Mara' },
    description: { nl: 'Een driezitter met één armleuning en een rijke bouclé stof.', en: 'A three-seater with one armrest and rich bouclé fabric.' },
    config: { seats: 3, left: 'open', right: 'arm', stool: false, material: 'luxe', color: 'ivoor' }, wall: '#e9e1d3',
  },
  {
    id: 'sora', name: { nl: 'Sora', en: 'Sora' },
    description: { nl: 'Een royale driezitter met hoofdsteunen en losse voetenbank.', en: 'A generous three-seater with headrests and a separate footstool.' },
    config: { seats: 3, left: 'head', right: 'head', stool: true, material: 'comfort', color: 'ink' }, wall: '#d9d2c6',
  },
  {
    id: 'vale', name: { nl: 'Vale', en: 'Vale' },
    description: { nl: 'Een driezitter met open zijde, uitgevoerd in koperkleurig velours.', en: 'A three-seater with an open end, finished in copper velvet.' },
    config: { seats: 3, left: 'arm', right: 'open', stool: false, material: 'exclusief', color: 'koper' }, wall: '#eadbd2',
  },
  {
    id: 'luna', name: { nl: 'Luna', en: 'Luna' },
    description: { nl: 'Een luchtige tweezitter in oudroze met een open zijde.', en: 'An airy old-rose two-seater with one open end.' },
    config: { seats: 2, left: 'open', right: 'arm', stool: false, material: 'comfort', color: 'oudroze' }, wall: '#eadbd3',
  },
  {
    id: 'cassis', name: { nl: 'Cassis', en: 'Cassis' },
    description: { nl: 'Een royale wijnrode bank in bouclé, met losse voetenbank.', en: 'A generous wine-red bouclé sofa with a separate footstool.' },
    config: { seats: 3, left: 'arm', right: 'arm', stool: true, material: 'luxe', color: 'wijnrood' }, wall: '#e9d8d2',
  },
  {
    id: 'nox', name: { nl: 'Nox', en: 'Nox' },
    description: { nl: 'Een compacte ink-kleurige tweezitter met open uiteinden.', en: 'A compact ink-coloured two-seater with open ends.' },
    config: { seats: 2, left: 'open', right: 'open', stool: false, material: 'comfort', color: 'ink' }, wall: '#ddd8cf',
  },
]
