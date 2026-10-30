import type { Loose, Text } from '../types'
import { COLORS, byId } from './sofa'
import { loosePrice } from '../lib/pricing'

export type AccessoryCategory = 'kussen' | 'plaid' | 'poef' | 'verzorging' | 'onderdeel'

export interface Accessory {
  id: string
  category: AccessoryCategory
  name: Text
  description: Text
  story: Text
  material: Text
  size: Text
  care: Text
  features: Text[]
  price: number
  tone: string // kleur-id uit COLORS
  part?: Loose
  nieuw?: boolean
}

export const ACCESSORY_CATEGORIES: { id: 'alle' | AccessoryCategory; label: Text }[] = [
  { id: 'alle', label: { nl: 'Alles', en: 'All' } },
  { id: 'kussen', label: { nl: 'Kussens', en: 'Cushions' } },
  { id: 'plaid', label: { nl: 'Plaids', en: 'Throws' } },
  { id: 'poef', label: { nl: 'Poef', en: 'Footstool' } },
  { id: 'verzorging', label: { nl: 'Verzorging', en: 'Care' } },
  { id: 'onderdeel', label: { nl: 'Bankonderdelen', en: 'Sofa parts' } },
]

// placeholder catalogue, fake data for now
export const accessories: Accessory[] = [
  {
    id: 'kussen-wijnrood', category: 'kussen', name: { nl: 'Kussen Wijnrood', en: 'Wine red cushion' },
    description: { nl: 'Bouclé · 50 × 50 cm', en: 'Bouclé · 50 × 50 cm' },
    story: { nl: 'Een zacht kussen in dezelfde bouclé als de bank, in het wijnrood van het atelier. Leg hem alleen of stapel hem, hij maakt elke opstelling af.', en: 'A soft cushion in the same bouclé as the sofa, in the atelier’s wine red. Use it alone or stack a few, it finishes any arrangement.' },
    material: { nl: 'Bouclé van gerecycled katoen', en: 'Recycled cotton bouclé' },
    size: { nl: '50 × 50 cm', en: '50 × 50 cm' },
    care: { nl: 'Afneembare hoes, wasbaar op 30 °C', en: 'Removable cover, washable at 30 °C' },
    features: [
      { nl: 'Afneembare hoes met rits', en: 'Removable zip cover' },
      { nl: 'Zelfde stof als de bank', en: 'Same fabric as the sofa' },
      { nl: 'Gevuld met zachte kussenvulling', en: 'Filled with a soft cushion filling' },
    ],
    price: 79, tone: 'wijnrood',
  },
  {
    id: 'kussen-oudroze', category: 'kussen', name: { nl: 'Kussen Oudroze', en: 'Old rose cushion' },
    description: { nl: 'Wolmix · 50 × 50 cm', en: 'Wool blend · 50 × 50 cm' },
    story: { nl: 'Een warm kussen in een zachte wolmix. Het oudroze geeft de kamer een rustige, zachte toon die mooi combineert met hout en linnen.', en: 'A warm cushion in a soft wool blend. The old rose brings a calm, gentle tone that pairs beautifully with wood and linen.' },
    material: { nl: 'Wolmix met een vleugje kasjmier', en: 'Wool blend with a touch of cashmere' },
    size: { nl: '50 × 50 cm', en: '50 × 50 cm' },
    care: { nl: 'Alleen chemisch reinigen', en: 'Dry clean only' },
    features: [
      { nl: 'Zacht en warm van structuur', en: 'Soft and warm texture' },
      { nl: 'Verkrijgbaar in alle bankkleuren', en: 'Available in every sofa colour' },
      { nl: 'Geweven met subtiel melange', en: 'Woven with a subtle mélange' },
    ],
    price: 79, tone: 'oudroze',
  },
  {
    id: 'kussen-mosgroen', category: 'kussen', name: { nl: 'Kussen Mosgroen', en: 'Moss green cushion' },
    description: { nl: 'Katoen · 50 × 50 cm', en: 'Cotton · 50 × 50 cm' },
    story: { nl: 'Een fris kussen van stevig katoen. Het mosgroen brengt de kleur van buiten naar binnen en is heerlijk koel in de zomer.', en: 'A crisp cushion in sturdy cotton. The moss green brings the outdoors in and stays pleasantly cool in summer.' },
    material: { nl: '100% katoen', en: '100% cotton' },
    size: { nl: '50 × 50 cm', en: '50 × 50 cm' },
    care: { nl: 'Wasbaar op 40 °C, geschikt voor de droger', en: 'Washable at 40 °C, tumble-dry safe' },
    features: [
      { nl: 'Sterk en onderhoudsvriendelijk', en: 'Strong and easy to look after' },
      { nl: 'Ademend, koel in de zomer', en: 'Breathable, cool in summer' },
      { nl: 'Mooi bij hout en groen', en: 'Pairs well with wood and greenery' },
    ],
    price: 69, tone: 'mosgroen',
  },
  {
    id: 'kussen-koper', category: 'kussen', name: { nl: 'Kussen Koper', en: 'Copper cushion' },
    description: { nl: 'Velours · 50 × 50 cm', en: 'Velvet · 50 × 50 cm' },
    story: { nl: 'Een rijke koperkleur in zacht velours. Het kussen vangt het licht op en geeft de zithoek een warme, luxe gloed.', en: 'A rich copper in soft velvet. The cushion catches the light and gives the seating area a warm, luxurious glow.' },
    material: { nl: 'Katoenvelours', en: 'Cotton velvet' },
    size: { nl: '50 × 50 cm', en: '50 × 50 cm' },
    care: { nl: 'Afneembare hoes, wasbaar op 30 °C', en: 'Removable cover, washable at 30 °C' },
    features: [
      { nl: 'Zachte, glanzende velours', en: 'Soft, lustrous velvet' },
      { nl: 'Past bij koperen details', en: 'Matches copper accents' },
      { nl: 'Diepe, warme kleur', en: 'Deep, warm colour' },
    ],
    price: 89, tone: 'koper', nieuw: true,
  },
  {
    id: 'plaid-wijnrood', category: 'plaid', name: { nl: 'Plaid Wijnrood', en: 'Wine red throw' },
    description: { nl: 'Bouclé · 130 × 180 cm', en: 'Bouclé · 130 × 180 cm' },
    story: { nl: 'Een ruime plaid in zachte bouclé om over de bank of over je heen te slaan. Het wijnrood maakt van de zithoek een warme plek.', en: 'A generous throw in soft bouclé to drape over the sofa or around you. The wine red makes the seating area feel cosy.' },
    material: { nl: 'Bouclé van gerecycled katoen', en: 'Recycled cotton bouclé' },
    size: { nl: '130 × 180 cm', en: '130 × 180 cm' },
    care: { nl: 'Wasbaar op 30 °C', en: 'Washable at 30 °C' },
    features: [
      { nl: 'Lekker groot voor twee', en: 'Roomily sized for two' },
      { nl: 'Zelfde stof als de bank', en: 'Same fabric as the sofa' },
      { nl: 'Zacht en ademend', en: 'Soft and breathable' },
    ],
    price: 129, tone: 'wijnrood',
  },
  {
    id: 'plaid-ivoor', category: 'plaid', name: { nl: 'Plaid Ivoor', en: 'Ivory throw' },
    description: { nl: 'Wolmix · 130 × 180 cm', en: 'Wool blend · 130 × 180 cm' },
    story: { nl: 'Een lichte plaid in een warme wolmix. Het ivoor verzacht de kamer en is heerlijk op een frisse avond.', en: 'A light throw in a warm wool blend. The ivory softens the room and is lovely on a cool evening.' },
    material: { nl: 'Wolmix met een vleugje kasjmier', en: 'Wool blend with a touch of cashmere' },
    size: { nl: '130 × 180 cm', en: '130 × 180 cm' },
    care: { nl: 'Alleen chemisch reinigen', en: 'Dry clean only' },
    features: [
      { nl: 'Zacht en warm', en: 'Soft and warm' },
      { nl: 'Lichte, rustige kleur', en: 'Light, calm colour' },
      { nl: 'Past overal bij', en: 'Goes with everything' },
    ],
    price: 119, tone: 'ivoor',
  },
  {
    id: 'plaid-ink', category: 'plaid', name: { nl: 'Plaid Ink', en: 'Ink throw' },
    description: { nl: 'Katoen · 130 × 180 cm', en: 'Cotton · 130 × 180 cm' },
    story: { nl: 'Een stoere plaid in diep inktblauw, van stevig katoen. Geeft contrast op een lichte bank en is makkelijk in onderhoud.', en: 'A bold throw in deep ink, in sturdy cotton. Adds contrast to a light sofa and is easy to look after.' },
    material: { nl: '100% katoen', en: '100% cotton' },
    size: { nl: '130 × 180 cm', en: '130 × 180 cm' },
    care: { nl: 'Wasbaar op 40 °C, geschikt voor de droger', en: 'Washable at 40 °C, tumble-dry safe' },
    features: [
      { nl: 'Diep, krachtig contrast', en: 'Deep, striking contrast' },
      { nl: 'Stevig geweven', en: 'Tightly woven' },
      { nl: 'Wasbaar en slijtvast', en: 'Washable and hard-wearing' },
    ],
    price: 129, tone: 'ink',
  },
  {
    id: 'poef-ivoor', category: 'poef', name: { nl: 'Poef Ivoor', en: 'Ivory footstool' },
    description: { nl: 'Past bij elk onderstel', en: 'Fits every base' },
    story: { nl: 'Een losse poef die bij elk onderstel past. Gebruik hem als voetenbank, bijzetplek of extra zitplek.', en: 'A separate footstool that fits every base. Use it as a footrest, a side table spot or an extra seat.' },
    material: { nl: 'Bouclé · massief beukenhout', en: 'Bouclé · solid beech' },
    size: { nl: '45 × 45 × 40 cm', en: '45 × 45 × 40 cm' },
    care: { nl: 'Stof afnemen met een vochtige doek', en: 'Wipe the fabric with a damp cloth' },
    features: [
      { nl: 'Past bij elk onderstel', en: 'Fits every base' },
      { nl: 'Los te plaatsen', en: 'Can be moved freely' },
      { nl: 'Ook als bijzettafel te gebruiken', en: 'Doubles as a side table' },
    ],
    price: 490, tone: 'ivoor',
  },
  {
    id: 'poef-wijnrood', category: 'poef', name: { nl: 'Poef Wijnrood', en: 'Wine red footstool' },
    description: { nl: 'Past bij elk onderstel', en: 'Fits every base' },
    story: { nl: 'Een losse poef in het wijnrood van het atelier. Geeft kleur aan de hoek en is tegelijk voetenbank en zitplek.', en: 'A separate footstool in the atelier’s wine red. Brings colour to the corner and works as both footrest and seat.' },
    material: { nl: 'Velours · massief beukenhout', en: 'Velvet · solid beech' },
    size: { nl: '45 × 45 × 40 cm', en: '45 × 45 × 40 cm' },
    care: { nl: 'Stof afnemen met een vochtige doek', en: 'Wipe the fabric with a damp cloth' },
    features: [
      { nl: 'Past bij elk onderstel', en: 'Fits every base' },
      { nl: 'Warme, rijke kleur', en: 'Warm, rich colour' },
      { nl: 'Zacht velours', en: 'Soft velvet' },
    ],
    price: 490, tone: 'wijnrood', nieuw: true,
  },
  {
    id: 'verzorging-spray', category: 'verzorging', name: { nl: 'Stofspray', en: 'Fabric spray' },
    description: { nl: 'Beschermt en verfrist de stof', en: 'Protects and freshens the fabric' },
    story: { nl: 'Een spray die de stof beschermt tegen vlekken en hem zacht verfrist, zonder de kleur aan te tasten.', en: 'A spray that protects the fabric against stains and gently freshens it, without affecting the colour.' },
    material: { nl: 'Waterbasis, geschikt voor alle stoffen', en: 'Water-based, safe for all fabrics' },
    size: { nl: '250 ml', en: '250 ml' },
    care: { nl: 'Voor gebruik testen op een onzichtbare plek', en: 'Test on a hidden spot before use' },
    features: [
      { nl: 'Beschermt tegen vlekken', en: 'Protects against stains' },
      { nl: 'Verfrist de stof', en: 'Freshens the fabric' },
      { nl: 'Veilig voor alle bankstoffen', en: 'Safe for every sofa fabric' },
    ],
    price: 15, tone: 'ivoor',
  },
  {
    id: 'verzorging-pil', category: 'verzorging', name: { nl: 'Pillenscheerder', en: 'Fabric shaver' },
    description: { nl: 'Houdt de stof zacht en gaaf', en: 'Keeps the fabric soft and smooth' },
    story: { nl: 'Een oplaadbare pillenscheerder die pluisjes zachtjes van de stof haalt, zodat je bank er als nieuw uit blijft zien.', en: 'A rechargeable fabric shaver that gently lifts pills from the fabric, so your sofa keeps looking new.' },
    material: { nl: 'Oplaadbaar via usb-c', en: 'Rechargeable via usb-c' },
    size: { nl: 'Compact · 12 cm', en: 'Compact · 12 cm' },
    care: { nl: 'Reservoir legen na gebruik', en: 'Empty the chamber after use' },
    features: [
      { nl: 'Verwijdert pluisjes zacht', en: 'Gently removes pills' },
      { nl: 'Oplaadbaar via usb-c', en: 'Rechargeable via usb-c' },
      { nl: 'Zacht voor alle stoffen', en: 'Gentle on all fabrics' },
    ],
    price: 12, tone: 'ink',
  },
  {
    id: 'onderdeel-armleuning', category: 'onderdeel', name: { nl: 'Reserve-armleuning', en: 'Replacement armrest' },
    description: { nl: 'Vervangt of vult een open zijkant aan', en: 'Replace or add to an open sofa end' },
    story: { nl: 'Een losse armleuning om een beschadigd onderdeel te vervangen of uw bank later uit te breiden.', en: 'A separate armrest to replace a worn part or expand your sofa later.' },
    material: { nl: 'Bekleed in de stof en kleur van uw keuze', en: 'Upholstered in your chosen fabric and colour' },
    size: { nl: 'Past links en rechts', en: 'Fits left and right' },
    care: { nl: 'Volg het onderhoudsadvies van de gekozen stof', en: 'Follow the care advice for the selected fabric' },
    features: [
      { nl: 'Past op de modulaire bank', en: 'Fits the modular sofa' },
      { nl: 'Stof en kleur zelf te kiezen', en: 'Choose the fabric and colour' },
      { nl: 'Geschikt als vervanging of uitbreiding', en: 'Suitable as a replacement or an addition' },
    ],
    price: loosePrice({ item: 'armleuning', material: 'basis' }), tone: 'ink', part: { item: 'armleuning', material: 'basis', color: 'ink' },
  },
  {
    id: 'onderdeel-hoofdsteun', category: 'onderdeel', name: { nl: 'Reserve-hoofdsteun', en: 'Replacement headrest' },
    description: { nl: 'Extra steun voor de zijkant van uw bank', en: 'Extra support at the side of your sofa' },
    story: { nl: 'Een losse hoofdsteun om uw bank comfortabeler te maken of een bestaand onderdeel te vervangen.', en: 'A separate headrest to make your sofa more comfortable or replace an existing part.' },
    material: { nl: 'Bekleed in de stof en kleur van uw keuze', en: 'Upholstered in your chosen fabric and colour' },
    size: { nl: 'Past links en rechts', en: 'Fits left and right' },
    care: { nl: 'Volg het onderhoudsadvies van de gekozen stof', en: 'Follow the care advice for the selected fabric' },
    features: [
      { nl: 'Past op de modulaire bank', en: 'Fits the modular sofa' },
      { nl: 'Stof en kleur zelf te kiezen', en: 'Choose the fabric and colour' },
      { nl: 'Los te plaatsen', en: 'Can be placed on either side' },
    ],
    price: loosePrice({ item: 'hoofdsteun', material: 'basis' }), tone: 'koper', part: { item: 'hoofdsteun', material: 'comfort', color: 'koper' },
  },
  {
    id: 'onderdeel-zitdeel', category: 'onderdeel', name: { nl: 'Nieuwe zitdelen', en: 'Replacement seat cushions' },
    description: { nl: 'Nieuwe zit- en rugkussens voor uw bank', en: 'Fresh seat and back cushions for your sofa' },
    story: { nl: 'Geef uw bank een tweede leven met nieuwe zitdelen. Kies een andere stof of kleur voor een frisse uitstraling.', en: 'Give your sofa a second life with new seat cushions. Choose another fabric or colour for a fresh look.' },
    material: { nl: 'Bekleed in de stof en kleur van uw keuze', en: 'Upholstered in your chosen fabric and colour' },
    size: { nl: 'Verkrijgbaar voor twee- en driezitsbanken', en: 'Available for two- and three-seat sofas' },
    care: { nl: 'Volg het onderhoudsadvies van de gekozen stof', en: 'Follow the care advice for the selected fabric' },
    features: [
      { nl: 'Zit- en rugkussens als set', en: 'Seat and back cushions as a set' },
      { nl: 'Stof en kleur zelf te kiezen', en: 'Choose the fabric and colour' },
      { nl: 'Behoud het bestaande onderstel', en: 'Keep your existing sofa base' },
    ],
    price: loosePrice({ item: 'zitdeel', seats: 2, material: 'basis' }), tone: 'oudroze', part: { item: 'zitdeel', seats: 2, material: 'luxe', color: 'oudroze' },
  },
  {
    id: 'onderdeel-voetenbank', category: 'onderdeel', name: { nl: 'Voetenbank op maat', en: 'Matching footstool' },
    description: { nl: 'Los te plaatsen en in uw bankstof', en: 'Free-standing and covered in your sofa fabric' },
    story: { nl: 'Een bijpassende voetenbank die u los neerzet. Kies de stof en kleur die bij uw bank passen.', en: 'A matching footstool that can be placed wherever you like. Choose the fabric and colour to suit your sofa.' },
    material: { nl: 'Bekleed in de stof en kleur van uw keuze', en: 'Upholstered in your chosen fabric and colour' },
    size: { nl: '45 × 65 cm', en: '45 × 65 cm' },
    care: { nl: 'Volg het onderhoudsadvies van de gekozen stof', en: 'Follow the care advice for the selected fabric' },
    features: [
      { nl: 'Los te plaatsen', en: 'Free-standing' },
      { nl: 'Past bij de hoogte van de bank', en: 'Matches the sofa seat height' },
      { nl: 'Stof en kleur zelf te kiezen', en: 'Choose the fabric and colour' },
    ],
    price: loosePrice({ item: 'voetenbank', material: 'basis' }), tone: 'mosgroen', part: { item: 'voetenbank', material: 'basis', color: 'mosgroen' },
  },
  {
    id: 'onderdeel-sierkussen', category: 'onderdeel', name: { nl: 'Sierkussen op maat', en: 'Matching cushion' },
    description: { nl: 'In dezelfde stof als uw bank', en: 'In the same fabric as your sofa' },
    story: { nl: 'Een extra sierkussen in de stof van uw bank of juist in een andere kleur.', en: 'An extra cushion in your sofa fabric, or in a different colour for contrast.' },
    material: { nl: 'Bekleed in de stof en kleur van uw keuze', en: 'Upholstered in your chosen fabric and colour' },
    size: { nl: '50 × 50 cm', en: '50 × 50 cm' },
    care: { nl: 'Afneembare hoes; volg het wasadvies van de stof', en: 'Removable cover; follow the fabric washing advice' },
    features: [
      { nl: 'Past bij de stoffen van de bank', en: 'Matches the sofa fabrics' },
      { nl: 'Stof en kleur zelf te kiezen', en: 'Choose the fabric and colour' },
      { nl: 'Afneembare hoes', en: 'Removable cover' },
    ],
    price: loosePrice({ item: 'sierkussen', material: 'basis' }), tone: 'wijnrood', part: { item: 'sierkussen', material: 'exclusief', color: 'wijnrood' },
  },
  {
    id: 'onderdeel-stalen', category: 'onderdeel', name: { nl: 'Stalenpakket', en: 'Fabric swatch set' },
    description: { nl: 'Bekijk de stoffen thuis in uw eigen licht', en: 'See the fabrics at home in your own light' },
    story: { nl: 'Voel de stoffen en vergelijk kleuren voordat u een keuze maakt. Zo ziet u hoe ze combineren met uw interieur.', en: 'Feel the fabrics and compare colours before choosing. See how they work with your own interior.' },
    material: { nl: 'Alle vier stoffen en zes kleuren', en: 'All four fabrics and six colours' },
    size: { nl: '24 stalen', en: '24 swatches' },
    care: { nl: 'Bewaar de stalen om later nog eens te vergelijken', en: 'Keep the swatches for future reference' },
    features: [
      { nl: 'Alle stoffen en kleuren inbegrepen', en: 'Includes every fabric and colour' },
      { nl: 'Handig om thuis te vergelijken', en: 'Easy to compare at home' },
      { nl: 'Voor het kiezen van uw bank', en: 'For choosing your sofa' },
    ],
    price: loosePrice({ item: 'stalen' }), tone: 'ivoor', part: { item: 'stalen' },
  },
]

export const toneHex = (tone: string) => byId(COLORS, tone).hex
