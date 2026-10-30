# atelier noomaa prototype

klikbaar prototype van de homepage, de 2d configurator en het bestellen van bank nr. 1. team 7 doet het ontwerp, de features zijn per onderdeel verdeeld tussen team 7 en team 03 (digiminds).

de echte site wordt laravel, filament, mollie en mysql. de vormen in `src/lib/shop.ts` (mand, bestelling) liggen daar al dicht bij.

privé houden, het logo en een deel van de teksten zijn van annemarie.

## starten

```bash
npm install
npm run dev
```

homepage op `/`, configurator op `/#kiezen`, alle opstellingen op `/#kopen`, huren op `/#huren`, klantenservice op `/#service`, mand op `/#mand`, bestellingen op `/#bestellingen`, zakelijk op `/#zakelijk`, ons verhaal op `/#verhaal`, verlanglijst op `/#verlanglijst`, onderdelen en accessoires op `/#onderdelen`.

bestellen is nep: er wordt niet echt betaald, je kiest zelf of de testbetaling lukt. de formulieren (zakelijk, huren, klantenservice) versturen ook nog niks. de mand, bestellingen, laatst bekeken en de verlanglijst staan alleen in je browser (localStorage), tot de backend er is.

`npm run build:los` maakt `dist-los/index.html`, de hele site in 1 file.

## url opties

- `?huisstijl=` met `roest`, `blauw`, `olijf`, `wijnrood`, `koper` of `rustig` (standaard neutraal: zwarte titels en een zwart accent, in de configurator volgt het accent de kleur van de bank. roest, blauw en olijf zijn neutraal met een gekleurd accent)
- `?aanspreek=je` (standaard u, zo wil annemarie het)
- `?taal=en`

## waar

| wat | waar |
|---|---|
| configurator | `src/components/Configurator.tsx`, `src/components/Stage.tsx` |
| modules, prijzen, stoffen, kleuren, opstellingen, huurprijzen | `src/data/sofa.ts` |
| maten van de bank (cm) | `src/lib/geometry.ts` |
| hoe de bank getekend wordt | `src/lib/parts.ts`, `src/components/SofaFront.tsx`, `src/components/FabricDefs.tsx` |
| prijs (alleen voor op het scherm, de backend rekent hem opnieuw uit) | `src/lib/pricing.ts` |
| kop en menu | `src/components/Chrome.tsx` |
| zoeken (vergrootglas in de kop) | `src/components/Search.tsx`, `src/lib/search.ts`. in de echte site doet laravel scout dit op de server |
| icons | `src/components/Icon.tsx` |
| mand (modal en pagina), afrekenen, testbetaling | `src/components/Basket.tsx`, `src/components/Cart.tsx`, `src/components/Checkout.tsx` |
| bestelstatus, bestellingen, factuur, verlanglijst | `src/components/OrderPages.tsx`, `src/lib/shop.ts` |
| alle opstellingen met filters | `src/components/Catalog.tsx` |
| huren | `src/components/Rent.tsx` |
| onderdelen en accessoires, los te koop | `src/components/Parts.tsx`, de lijst staat in `src/data/sofa.ts` (`ITEMS`) |
| klantenservice: onderhoud, garantie, vragen, contact | `src/components/Support.tsx` |
| zakelijk, offerte aanvragen | `src/components/Business.tsx` |
| ons verhaal (over ons) | `src/components/Story.tsx` |
| invulvelden en keuzeblokken | `src/components/Fields.tsx` |
| alle teksten, nl en en, je en u | `src/lib/i18n.tsx` |
| kleuren en fonts | `src/index.css` |
| getekende interieurs | `src/components/Rooms.tsx` |
| homepage | `src/components/home/` |
| renders van de bank, de kamer, de opstellingen, de losse onderdelen en de stofstalen | `public/renders/`, op de site via `src/components/Render.tsx` |
| video bovenaan de homepage (breed en smal, h264 en av1) | `public/renders/modern/video/`, staat in `manifest.json`. bij reduced motion blijft de render staan |
| opbouw op de homepage: de bank bouwt zich stap voor stap op, 1 scroll is 1 stap, met de stof aan het eind | `src/components/home/BuildUp.tsx` (stappen, scrollen, tekst), `src/components/home/BuildRender.tsx` (speelt de frames af op een canvas, de stof erover). de frames zijn 1 h264 video per formaat (`film.mp4`) die de browser zelf uitpakt (WebCodecs), plus scherpe foto's en stoffen, in `public/renders/modern/bouw/`. zonder WebCodecs alleen de foto's, zonder renders (1 file versie) de tekening |

## afspraken

- comments alleen waar het helpt, een paar per file max. kort, kleine letters, in het engels
- titels nooit in caps, geen stapnummers, controls onder het beeld, 1 duidelijke bestelknop
- zo min mogelijk lijnen, geen randen naast tekst. wat gekozen is krijgt een vol vlak (`--chosen`), geen streepje of tekentje
- alle tekst in `src/lib/i18n.tsx`, met je en u
- elke animatie respecteert reduced motion

## foto's

de kamer op de site is een render. waar geen renders zijn (de 1 file versie, of een kamer zonder renders) staat een getekend interieur, en dat kan een echte foto worden. zet hem in `src/assets` en geef het interieur in `src/data/sofa.ts` een `photo`:

```ts
photo: { src: kamer, aspect: 3 / 2, widthCm: 560, floorAt: 0.72 }
```

`widthCm` is hoeveel cm muur er op de foto staat, `floorAt` is waar muur en vloer elkaar raken (deel van de hoogte, vanaf boven). recht van voren gefotografeerd, geen bank erop, lege plek midden tegen de muur. alleen echte foto's, eigen of van annemarie.
