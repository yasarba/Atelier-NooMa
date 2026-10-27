import { createContext, useContext } from 'react'
import type { Lang, Text } from '../types'
import type { Address } from './config'

// je/u versions where we talk to the visitor, the site uses u
type Entry = string | { je: string; u: string }

const nl = {
  'nav.home': 'Atelier NooMaa, naar de homepage',
  'nav.label': 'Ontdekken, kiezen, kopen en huren',
  'nav.ontdekken': 'Ontdekken',
  'nav.kiezen': 'Kiezen',
  'nav.kopen': 'Kopen',
  'nav.huren': 'Huren',
  'nav.onderhoud': 'Onderhoud',
  'nav.support': 'Klantenservice',
  'nav.overons': 'Over ons',
  'nav.taal': 'Taal',
  'nav.mand': 'Mand',

  'intro.soort': 'Modulaire bank',
  'intro.lead': {
    je: 'Eén vast onderstel. Daarop bouw je de bank die bij jou past.',
    u: 'Eén vast onderstel. Daarop bouwt u de bank die bij u past.',
  },
  'feit.onderstel': 'Onderstel',
  'feit.onderstel.tekst': 'Verandert nooit. Levenslange garantie.',
  'feit.levering': 'Levering',
  'feit.levering.tekst': 'Binnen 2 werkdagen in Nederland, als alles op voorraad is.',
  'feit.levering.kort': 'levering binnen 2 werkdagen',
  'feit.stof': 'Stof',
  'feit.stof.tekst': 'Vier kwaliteiten, zes kleuren.',

  'presets.titel': 'Begin met een opstelling',
  'presets.sub': 'Of stel hem hieronder zelf samen, stap voor stap.',
  'presets.vanaf': 'vanaf {prijs}',

  'stap.zit': 'Zitdeel',
  'stap.zit.vraag': 'Voor twee of voor drie?',
  'stap.links': 'Links',
  'stap.links.vraag': 'Wat komt er aan de linkerkant?',
  'stap.rechts': 'Rechts',
  'stap.rechts.vraag': 'En aan de rechterkant?',
  'stap.voetenbank': 'Voetenbank',
  'stap.voetenbank.vraag': 'Los te plaatsen, midden voor de bank.',
  'stap.stof': 'Stof',
  'stap.stof.vraag': 'De stof bepaalt de prijs.',
  'stap.kleur': 'Kleur',
  'stap.kleur.vraag': 'Elke kleur kan in elke stof.',

  'optie.breed': '{cm} cm breed',
  'optie.open': 'Zonder zijkant',
  'optie.hoog': '{cm} cm, extra hoog',
  'optie.zonder': 'Zonder',
  'optie.met': 'Met voetenbank',
  'optie.voetenbank': '{w} × {d} cm',
  'optie.geen': 'Niets erbij',
  'optie.gekozen': 'Gekozen',
  'optie.geenmeerprijs': 'Geen meerprijs',

  'podium.weergave': 'Weergave',
  'podium.interieur': 'Interieur',
  'podium.tekening': 'Tekening',
  'podium.boven': 'Bovenaanzicht',
  'podium.boven.kort': 'Boven',
  'podium.interieurs': 'Kies een interieur',
  'podium.vooraanzicht': 'Vooraanzicht',
  'podium.bovenaanzicht': 'Bovenaanzicht',
  'podium.maten': 'Maten in cm',
  'podium.blad': 'Blad',
  'podium.datum': 'Datum',
  'podium.code': 'Code',
  'podium.zithoogte': 'zithoogte',

  'bank.beschrijving': '{naam}: {zit}, links {links}, rechts {rechts}, {voetenbank}. {stof} in {kleur}.',
  'bank.met': 'met voetenbank',
  'bank.zonder': 'zonder voetenbank',

  'prijs.jouwbank': { je: 'Jouw bank', u: 'Uw bank' },
  'prijs.totaal': 'Totaal',
  'prijs.btw': 'incl. btw',
  'prijs.mand': 'In winkelmand',
  'prijs.deel': { je: 'Deel je ontwerp', u: 'Deel uw ontwerp' },
  'prijs.gekopieerd': 'Link gekopieerd',
  'prijs.opbouw': 'Zo is de prijs opgebouwd',

  'regel.base': 'Onderstel',
  'regel.seats': 'Zitdeel, {zit}',
  'regel.left': '{deel} links',
  'regel.right': '{deel} rechts',
  'regel.stool': 'Voetenbank',
  'regel.fabric': 'Stof {stof}, +{pct}%',

  'vertrouwen.levering': 'Levering',
  'vertrouwen.retour': 'Retour',
  'vertrouwen.garantie': 'Garantie',
  'vertrouwen.faq': 'Veelgestelde vragen',
  'zakelijk': 'Voor hotels, kantoren, zorg en horeca: bestellen via ons zakelijke kanaal',

  'mand.stappen': 'Stappen tot het betalen',
  'mand.stap.mand': 'Mand',
  'mand.stap.gegevens': 'Gegevens',
  'mand.stap.betalen': 'Betalen',
  'mand.stap.bevestiging': 'Bevestiging',
  'mand.titel': { je: 'Je bank staat in je mand', u: 'Uw bank staat in uw mand' },
  'mand.verder': 'Verder kijken',
  'mand.afrekenen': 'Afrekenen',
  'mand.prototype':
    'WIP.',

  // homepage
  'balk.belofte': 'Levering binnen 2 werkdagen · Levenslange garantie op het onderstel',
  'balk.kort': 'Levering binnen 2 werkdagen',
  'balk.particulier': 'Particulier',
  'balk.zakelijk': 'Zakelijk',

  'held.soort': 'Nieuw · Bank nr. 1',
  'held.titel': 'Eén bank,\nelk interieur.',
  'held.lead': {
    je: 'Eén vast onderstel, met levenslange garantie. Daarop bouw je de bank die bij jou past.',
    u: 'Eén vast onderstel, met levenslange garantie. Daarop bouwt u de bank die bij u past.',
  },
  'held.cta': { je: 'Stel je bank samen', u: 'Stel uw bank samen' },
  'held.opstellingen': 'Of begin met een opstelling',
  'held.interieurs': 'Interieur',
  'held.pauze': 'Pauzeer',
  'held.speel': 'Afspelen',
  'held.foto': 'Op de foto: {opstelling}, {stof} in {kleur}',
  'held.beeld': 'Bank nr. 1 in een {kamer} interieur. Het interieur verandert langzaam, de bank blijft staan.',

  'bouw.titel': { je: 'Je bouwt hem op vanaf het onderstel.', u: 'U bouwt hem op vanaf het onderstel.' },
  'bouw.onderstel': 'Het onderstel',
  'bouw.onderstel.tekst': {
    je: 'Hier begint elke bank. Het onderstel verandert nooit, en je krijgt er levenslang garantie op.',
    u: 'Hier begint elke bank. Het onderstel verandert nooit, en u krijgt er levenslang garantie op.',
  },
  'bouw.zit': 'Het zitdeel',
  'bouw.zit.tekst': 'Voor twee of voor drie personen. Deze bank heeft er drie.',
  'bouw.zijkant': 'De zijkanten',
  'bouw.zijkant.tekst': {
    je: 'Links en rechts kies je los: open, een armleuning of een hoge hoofdsteun.',
    u: 'Links en rechts kiest u los: open, een armleuning of een hoge hoofdsteun.',
  },
  'bouw.voetenbank': 'De voetenbank',
  'bouw.voetenbank.tekst': 'Los erbij, midden voor de bank. Nu of later.',
  'bouw.stof': 'De stof',
  'bouw.stof.tekst': 'Vier stoffen, zes kleuren. Elke kleur kan in elke stof.',
  'bouw.tot': 'Tot nu toe',
  'bouw.verder': 'Verder in de configurator',
  'bouw.beeld': 'Tekening van Bank nr. 1 in opbouw. Nu: {stap}.',

  'opst.sub': 'Neem hem zoals hij is, of pas hem aan in de configurator.',
  'opst.compact': '2-persoons, twee armleuningen',
  'opst.familie': '3-persoons, twee armleuningen, voetenbank',
  'opst.lounge': '3-persoons, hoofdsteun, armleuning, voetenbank',
  'opst.breed': '{cm} cm breed',
  'opst.bekijk': 'Bekijk en pas aan',

  'over.titel': 'Ontworpen om te blijven.',
  'over.tekst':
    'Atelier NooMaa is een idee van interieurontwerper Annemarie Hogeboom-Schop (QIQOO). Haar uitgangspunt: één onderstel dat een leven lang meegaat, met alles eromheen dat mag veranderen.',
  'over.link': 'Lees ons verhaal',
  'over.blad': 'Bank nr. 1, opstelling Lounge',
  'over.ontwerp': 'Ontwerp',

  'kopen.titel': 'Goed geregeld.',
  'kopen.sub': {
    je: 'Van je eerste klik tot de bank in je kamer staat.',
    u: 'Van uw eerste klik tot de bank in uw kamer staat.',
  },
  'kopen.levering': 'Binnen 2 werkdagen in Nederland, als alles op voorraad is. Daarbuiten iets langer.',
  'kopen.betalen': 'Betalen',
  'kopen.betalen.tekst': 'Veilig met iDEAL of creditcard.',
  'kopen.retour': '14 dagen bedenktijd na levering.',
  'kopen.garantie': 'Levenslang op het onderstel.',

  'vraag.onderstel': 'Wat is het onderstel precies?',
  'antwoord.onderstel':
    'Het vaste deel onder elke bank. Daarop komen het zitdeel, de zijkanten en de voetenbank. Het onderstel verandert nooit en heeft levenslange garantie.',
  'vraag.later': 'Kan ik later nog iets veranderen?',
  'antwoord.later': {
    je: 'Ja. Een armleuning, hoofdsteun, voetenbank of nieuwe stof bestel je later gewoon los.',
    u: 'Ja. Een armleuning, hoofdsteun, voetenbank of nieuwe stof bestelt u later gewoon los.',
  },
  'vraag.levering': 'Hoe snel wordt mijn bank geleverd?',
  'antwoord.levering':
    'In Nederland binnen 2 werkdagen, als alle onderdelen op voorraad zijn. Naar het buitenland duurt het langer.',
  'vraag.retour': 'Kan ik mijn bank terugsturen?',
  'antwoord.retour': { je: 'Ja, je hebt 14 dagen bedenktijd na levering.', u: 'Ja, u heeft 14 dagen bedenktijd na levering.' },
  'vraag.betalen': 'Hoe betaal ik?',
  'antwoord.betalen': 'Met iDEAL of creditcard, in een beveiligde betaalomgeving.',
  'vraag.zakelijk': 'Bestellen voor een hotel, kantoor of zorginstelling?',
  'antwoord.zakelijk': 'Daarvoor is er ons zakelijke kanaal, los van de webshop. Neem daar contact met ons op.',

  'zakelijk.titel': 'Voor hotels, kantoren, zorg en horeca',
  'zakelijk.tekst': {
    je: 'Richt je een hele ruimte in? Bestel via ons zakelijke kanaal, los van de webshop.',
    u: 'Richt u een hele ruimte in? Bestel via ons zakelijke kanaal, los van de webshop.',
  },
  'zakelijk.link': 'Naar zakelijk',

  'voet.nieuws': 'Nieuws uit het atelier',
  'voet.nieuws.tekst': {
    je: 'Nieuwe stoffen, kleuren en modules, af en toe in je mail.',
    u: 'Nieuwe stoffen, kleuren en modules, af en toe in uw mail.',
  },
  'voet.email': 'E-mailadres',
  'voet.aanmelden': 'Aanmelden',
  'voet.dank': { je: 'Dank je wel, je staat op de lijst.', u: 'Dank u wel, u staat op de lijst.' },
  'voet.service': 'Service',
  'voet.contact': 'Contact',
  'voet.opstellingen': 'Opstellingen',
  'voet.stoffen': 'Stoffen en kleuren',
  'voet.hotels': 'Hotels en horeca',
  'voet.kantoren': 'Kantoren',
  'voet.zorg': 'Zorg',
  'voet.btw': 'Alle prijzen incl. btw',
  'voet.privacy': 'Privacy',
  'voet.voorwaarden': 'Voorwaarden',
  'voet.cookies': 'Cookies',
} satisfies Record<string, Entry>

export type Key = keyof typeof nl

const en: Record<Key, string> = {
  'nav.home': 'Atelier NooMaa, to the homepage',
  'nav.label': 'Discover, choose, buy and rent',
  'nav.ontdekken': 'Discover',
  'nav.kiezen': 'Choose',
  'nav.kopen': 'Buy',
  'nav.huren': 'Rent',
  'nav.onderhoud': 'Maintenance',
  'nav.support': 'Customer support',
  'nav.overons': 'About us',
  'nav.taal': 'Language',
  'nav.mand': 'Basket',

  'intro.soort': 'Modular sofa',
  'intro.lead': 'One fixed base. On it, you build the sofa that suits you.',
  'feit.onderstel': 'Base',
  'feit.onderstel.tekst': 'Never changes. Lifetime guarantee.',
  'feit.levering': 'Delivery',
  'feit.levering.tekst': 'Within 2 working days in the Netherlands, when everything is in stock.',
  'feit.levering.kort': 'delivered within 2 working days',
  'feit.stof': 'Fabric',
  'feit.stof.tekst': 'Four qualities, six colours.',

  'presets.titel': 'Start from a layout',
  'presets.sub': 'Or build it yourself below, step by step.',
  'presets.vanaf': 'from {prijs}',

  'stap.zit': 'Seats',
  'stap.zit.vraag': 'For two or for three?',
  'stap.links': 'Left',
  'stap.links.vraag': 'What goes on the left?',
  'stap.rechts': 'Right',
  'stap.rechts.vraag': 'And on the right?',
  'stap.voetenbank': 'Footstool',
  'stap.voetenbank.vraag': 'Loose, in the middle in front of the sofa.',
  'stap.stof': 'Fabric',
  'stap.stof.vraag': 'The fabric sets the price.',
  'stap.kleur': 'Colour',
  'stap.kleur.vraag': 'Every colour comes in every fabric.',

  'optie.breed': '{cm} cm wide',
  'optie.open': 'No side piece',
  'optie.hoog': '{cm} cm, extra high',
  'optie.zonder': 'Without',
  'optie.met': 'With footstool',
  'optie.voetenbank': '{w} × {d} cm',
  'optie.geen': 'Nothing added',
  'optie.gekozen': 'Selected',
  'optie.geenmeerprijs': 'No extra cost',

  'podium.weergave': 'View',
  'podium.interieur': 'Interior',
  'podium.tekening': 'Drawing',
  'podium.boven': 'Top view',
  'podium.boven.kort': 'Top',
  'podium.interieurs': 'Choose a room',
  'podium.vooraanzicht': 'Front view',
  'podium.bovenaanzicht': 'Top view',
  'podium.maten': 'Dimensions in cm',
  'podium.blad': 'Sheet',
  'podium.datum': 'Date',
  'podium.code': 'Code',
  'podium.zithoogte': 'seat height',

  'bank.beschrijving': '{naam}: {zit}, left {links}, right {rechts}, {voetenbank}. {stof} in {kleur}.',
  'bank.met': 'with footstool',
  'bank.zonder': 'without footstool',

  'prijs.jouwbank': 'Your sofa',
  'prijs.totaal': 'Total',
  'prijs.btw': 'incl. VAT',
  'prijs.mand': 'Add to basket',
  'prijs.deel': 'Share your design',
  'prijs.gekopieerd': 'Link copied',
  'prijs.opbouw': 'How the price is built up',

  'regel.base': 'Base',
  'regel.seats': 'Seats, {zit}',
  'regel.left': '{deel}, left',
  'regel.right': '{deel}, right',
  'regel.stool': 'Footstool',
  'regel.fabric': 'Fabric {stof}, +{pct}%',

  'vertrouwen.levering': 'Delivery',
  'vertrouwen.retour': 'Returns',
  'vertrouwen.garantie': 'Guarantee',
  'vertrouwen.faq': 'Questions',
  'zakelijk': 'Hotels, offices, care and hospitality: order through our business channel',

  'mand.stappen': 'Steps to payment',
  'mand.stap.mand': 'Basket',
  'mand.stap.gegevens': 'Details',
  'mand.stap.betalen': 'Payment',
  'mand.stap.bevestiging': 'Confirmation',
  'mand.titel': 'Your sofa is in your basket',
  'mand.verder': 'Keep looking',
  'mand.afrekenen': 'Checkout',
  'mand.prototype':
    'The prototype stops here. Details, payment (Mollie, in test mode) and confirmation are planned for December.',

  // homepage
  'balk.belofte': 'Delivered within 2 working days · Lifetime guarantee on the base',
  'balk.kort': 'Delivered within 2 working days',
  'balk.particulier': 'Private',
  'balk.zakelijk': 'Business',

  'held.soort': 'New · Sofa no. 1',
  'held.titel': 'One sofa,\nevery interior.',
  'held.lead': 'One fixed base, with a lifetime guarantee. On it, you build the sofa that suits you.',
  'held.cta': 'Build your sofa',
  'held.opstellingen': 'Or start from a layout',
  'held.interieurs': 'Interior',
  'held.pauze': 'Pause',
  'held.speel': 'Play',
  'held.foto': 'Pictured: {opstelling}, {stof} in {kleur}',
  'held.beeld': 'Sofa no. 1 in a {kamer} interior. The room slowly changes, the sofa stays.',

  'bouw.titel': 'You build it up from the base.',
  'bouw.onderstel': 'The base',
  'bouw.onderstel.tekst': 'Every sofa starts here. The base never changes, and it comes with a lifetime guarantee.',
  'bouw.zit': 'The seats',
  'bouw.zit.tekst': 'For two or for three. This sofa has three.',
  'bouw.zijkant': 'The ends',
  'bouw.zijkant.tekst': 'Left and right are chosen separately: open, an armrest or a high headrest.',
  'bouw.voetenbank': 'The footstool',
  'bouw.voetenbank.tekst': 'A loose extra, in the middle in front of the sofa. Now or later.',
  'bouw.stof': 'The fabric',
  'bouw.stof.tekst': 'Four fabrics, six colours. Every colour comes in every fabric.',
  'bouw.tot': 'So far',
  'bouw.verder': 'Continue in the configurator',
  'bouw.beeld': 'Drawing of Sofa no. 1 being built up. Now: {stap}.',

  'opst.sub': 'Take it as it is, or adjust it in the configurator.',
  'opst.compact': '2-seater, two armrests',
  'opst.familie': '3-seater, two armrests, footstool',
  'opst.lounge': '3-seater, headrest, armrest, footstool',
  'opst.breed': '{cm} cm wide',
  'opst.bekijk': 'View and adjust',

  'over.titel': 'Designed to stay.',
  'over.tekst':
    'Atelier NooMaa is an idea by interior designer Annemarie Hogeboom-Schop (QIQOO). Her starting point: one base that lasts a lifetime, with everything around it free to change.',
  'over.link': 'Read our story',
  'over.blad': 'Sofa no. 1, Lounge layout',
  'over.ontwerp': 'Design',

  'kopen.titel': 'All taken care of.',
  'kopen.sub': 'From your first click until the sofa is in your room.',
  'kopen.levering': 'Within 2 working days in the Netherlands, when everything is in stock. A little longer elsewhere.',
  'kopen.betalen': 'Payment',
  'kopen.betalen.tekst': 'Safely with iDEAL or credit card.',
  'kopen.retour': '14 days to change your mind after delivery.',
  'kopen.garantie': 'Lifetime, on the base.',

  'vraag.onderstel': 'What exactly is the base?',
  'antwoord.onderstel':
    'The fixed part under every sofa. The seats, the ends and the footstool go on top of it. The base never changes and has a lifetime guarantee.',
  'vraag.later': 'Can I change things later?',
  'antwoord.later': 'Yes. An armrest, headrest, footstool or new fabric can simply be ordered separately later.',
  'vraag.levering': 'How quickly is my sofa delivered?',
  'antwoord.levering': 'In the Netherlands within 2 working days, when all parts are in stock. Abroad it takes longer.',
  'vraag.retour': 'Can I send my sofa back?',
  'antwoord.retour': 'Yes, you have 14 days to change your mind after delivery.',
  'vraag.betalen': 'How do I pay?',
  'antwoord.betalen': 'With iDEAL or credit card, in a secure payment environment.',
  'vraag.zakelijk': 'Ordering for a hotel, office or care home?',
  'antwoord.zakelijk': 'For that we have our business channel, separate from the shop. Get in touch with us there.',

  'zakelijk.titel': 'For hotels, offices, care and hospitality',
  'zakelijk.tekst': 'Furnishing a whole space? Order through our business channel, separate from the shop.',
  'zakelijk.link': 'Go to business',

  'voet.nieuws': 'News from the atelier',
  'voet.nieuws.tekst': 'New fabrics, colours and modules, now and then in your inbox.',
  'voet.email': 'Email address',
  'voet.aanmelden': 'Sign up',
  'voet.dank': "Thank you, you're on the list.",
  'voet.service': 'Service',
  'voet.contact': 'Contact',
  'voet.opstellingen': 'Layouts',
  'voet.stoffen': 'Fabrics and colours',
  'voet.hotels': 'Hotels and hospitality',
  'voet.kantoren': 'Offices',
  'voet.zorg': 'Care',
  'voet.btw': 'All prices incl. VAT',
  'voet.privacy': 'Privacy',
  'voet.voorwaarden': 'Terms',
  'voet.cookies': 'Cookies',
}

const money: Record<Lang, Intl.NumberFormat> = {
  nl: new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
}

export const I18nContext = createContext<{ lang: Lang; address: Address }>({ lang: 'nl', address: 'u' })

export function useI18n() {
  const { lang, address } = useContext(I18nContext)

  const t = (key: Key, vars: Record<string, string | number> = {}) => {
    const entry: Entry = lang === 'nl' ? nl[key] : en[key]
    const text = typeof entry === 'string' ? entry : entry[address]
    return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''))
  }

  const formatMoney = (n: number) => money[lang].format(n)

  return {
    t,
    lang,
    pick: (text: Text) => text[lang],
    money: formatMoney,
    signed: (n: number) => `${n < 0 ? '−' : '+'} ${formatMoney(Math.abs(n))}`,
  }
}
