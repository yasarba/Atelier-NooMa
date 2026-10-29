export type Lang = 'nl' | 'en'
export type Text = Record<Lang, string>

export type SeatCount = 2 | 3
export type EndId = 'open' | 'arm' | 'head'
export type MaterialId = 'basis' | 'comfort' | 'luxe' | 'exclusief'
export type Texture = 'weave' | 'melange' | 'boucle' | 'velvet'

export interface Config {
  seats: SeatCount
  left: EndId
  right: EndId
  stool: boolean
  material: MaterialId
  color: string
}

export type Modules = Pick<Config, 'seats' | 'left' | 'right' | 'stool'>

export type ItemId = 'armleuning' | 'hoofdsteun' | 'zitdeel' | 'voetenbank' | 'sierkussen' | 'stalen'

// a part or extra from #onderdelen. fabric only when the item has one, seats only for the zitdeel
export interface Loose {
  item: ItemId
  material?: MaterialId
  color?: string
  seats?: SeatCount
}

// orders from before onderdelen are just configs, so a line without item is a sofa
export type Line = Config | Loose
