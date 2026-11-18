export type Lang = 'nl' | 'en'
export type Text = Record<Lang, string>

export type SeatCount = 2 | 3
export type EndId = 'open' | 'arm' | 'head'
export type MaterialId = 'basic' | 'comfort' | 'luxury' | 'exclusive'
export type ColorId = 'wine-red' | 'old-rose' | 'copper' | 'ivory' | 'ink' | 'moss-green'
export type Texture = 'weave' | 'melange' | 'boucle' | 'velvet'

export interface Config {
  seats: SeatCount
  left: EndId
  right: EndId
  stool: boolean
  material: MaterialId
  color: ColorId
}

export type Modules = Pick<Config, 'seats' | 'left' | 'right' | 'stool'>

export type ItemId = 'armrest' | 'headrest' | 'seat' | 'footstool' | 'cushion' | 'swatches'

// fabric only when it has one, seats only for the seat part, amount only for the gift card
export interface Loose {
  item: ItemId | 'gift-card'
  material?: MaterialId
  color?: ColorId
  seats?: SeatCount
  amount?: number
}

// old orders are plain configs
export type Line = Config | Loose
