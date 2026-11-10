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

// fabric only when it has one, seats only for the zitdeel, amount only for the cadeaubon
export interface Loose {
  item: ItemId | 'cadeaubon'
  material?: MaterialId
  color?: string
  seats?: SeatCount
  amount?: number
}

// old orders are plain configs
export type Line = Config | Loose
