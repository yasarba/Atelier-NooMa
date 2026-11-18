# atelier noomaa prototype

klikbaar prototype van de homepage, de 2d configurator en het bestellen van bank nr. 1. Team 1 doet het ontwerp, de features zijn per onderdeel verdeeld tussen Team 1 en Team 3.

de laravel-backend staat in `server/` (laravel 13, filament 5, mollie). de databaseconfiguratie ondersteunt mysql; zonder `.env` is de code-default sqlite. de react-app is nog niet gekoppeld aan de laravel-checkout of de service-endpoints. de vormen in `src/lib/shop.ts` (mand, bestelling) liggen daar al dicht bij.

privé houden, het logo en een deel van de teksten zijn van annemarie.

## starten

```bash
npm install
npm run dev
```

homepage op `/`, configurator op `/#/kiezen`, alle opstellingen op `/#/kopen`, huren op `/#/huren`, klantenservice op `/#/service`, mand op `/#/mand`, bestellingen op `/#/bestellingen`, zakelijk op `/#/zakelijk`, ons verhaal op `/#/verhaal`, verlanglijst op `/#/verlanglijst`, onderdelen en accessoires op `/#/onderdelen`. de routing is react router (`HashRouter`), alle adressen staan in `src/lib/route.ts`: engelse namen in de code, nederlandse woorden in de url. oude links (`/#kiezen`, `?zit=2#kiezen`) worden bij het openen omgezet.

bestellen is in de react-app nog nep: er wordt niet echt betaald, je kiest zelf of de testbetaling lukt. de formulieren (zakelijk, huren, klantenservice) versturen ook nog niks. de mand, bestellingen, laatst bekeken en de verlanglijst staan alleen in je browser (localStorage). de laravel-api heeft wel endpoints voor checkout en serviceaanvragen, maar deze app roept die niet aan. `/api/site` wordt bij het opstarten gebruikt voor een deel van de productdata.

## status

- de react-checkout is lokaal en niet gekoppeld aan laravel of mollie.
- de laravel-checkout (`POST /api/checkout`) bestaat, maar de react-app roept hem niet aan. zonder `MOLLIE_KEY` geeft die route een 503.
- de backend stuurt `method: ideal`; 'iDEAL | Wero' is de ui-naam, geen aparte `wero`-backendmethode.
- filament beheert kleuren, stoffen, onderdelen/prijzen en huurprijzen. orders en serviceaanvragen staan niet in filament.
- productdata staat deels in `src/data/sofa.ts`, deels in `server/database/data/sofa.json` en de database. `/api/site` vervangt alleen de configuratorgegevens: basisprijs, voetenbankprijs, zitplaatsen, uiteinden, stoffen, kleuren en huurprijzen.
- de 3d-foutweergave toont een melding, geen statische modelweergave.
- de meeste teksten staan in `src/lib/i18n.tsx`; enkele teksten staan nog hardcoded in `Rent.tsx` en `Footer.tsx`.
- `server/.env.example` zet mysql; `server/config/database.php` valt zonder `.env` terug op sqlite.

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
| kop en menu | `src/components/Header.tsx` |
| zoeken (vergrootglas in de kop) | `src/components/Search.tsx`, `src/lib/search.ts`. server-side zoeken is nog niet gebouwd; laravel scout staat niet in de dependencies |
| icons | `src/components/Icon.tsx` |
| mand (modal en pagina), afrekenen, testbetaling | `src/components/Basket.tsx`, `src/components/Cart.tsx`, `src/components/Checkout.tsx` |
| bestelstatus, bestellingen, factuur, verlanglijst | `src/components/OrderPages.tsx`, `src/lib/shop.ts` |
| alle opstellingen met filters | `src/components/Catalog.tsx` |
| huren | `src/components/Rent.tsx` |
| onderdelen en accessoires, los te koop | `src/components/Parts.tsx`, de lijst staat in `src/data/sofa.ts` (`ITEMS`) |
| klantenservice: onderhoud, garantie, vragen, contact | `src/components/Support.tsx` |
| zakelijk, offerte aanvragen | `src/components/Rent.tsx`, zelfde pagina als huren |
| ons verhaal (over ons) | `src/components/Story.tsx` |
| invulvelden en keuzeblokken | `src/components/Fields.tsx` |
| de meeste teksten, nl en en, je en u | `src/lib/i18n.tsx`; enkele teksten staan nog hardcoded in `src/components/Rent.tsx` en `src/components/home/Footer.tsx` |
| kleuren en fonts | `src/index.css` |
| getekende interieurs | `src/components/Rooms.tsx` |
| homepage | `src/components/home/` |
| renders van de bank, de kamer, de opstellingen, de losse onderdelen en de stofstalen | `public/renders/`, op de site via `src/components/Render.tsx` |
| video bovenaan de homepage (wide en narrow, h264 en av1) | `public/renders/modern/video/`, staat in `manifest.json`. bij reduced motion blijft de render staan |
| opbouw op de homepage: de bank bouwt zich stap voor stap op, 1 scroll is 1 stap, met de stof aan het eind | `src/components/home/BuildUp.tsx` (stappen, scrollen, tekst), `src/components/home/BuildRender.tsx` (speelt per stap een korte video af, de scherpe foto en de stof erover). per stap een mp4 heen (`forward-<n>.mp4`) en terug (`back-<n>.mp4`), plus scherpe foto's en stoffen, in `public/renders/modern/build/`. bij reduced motion alleen de foto's, zonder renders (1 file versie) de tekening |

## afspraken

- comments alleen waar het helpt, een paar per file max. kort, kleine letters, in het engels
- titels nooit in caps, geen stapnummers, controls onder het beeld, 1 duidelijke bestelknop
- zo min mogelijk lijnen, geen randen naast tekst. wat gekozen is krijgt een vol vlak (`--chosen`), geen streepje of tekentje
- de meeste tekst in `src/lib/i18n.tsx`, met je en u; een paar teksten staan nog hardcoded in `src/components/Rent.tsx` en `src/components/home/Footer.tsx`
- elke animatie respecteert reduced motion

## foto's

de kamer op de site is een render. waar geen renders zijn (de 1 file versie, of een kamer zonder renders) staat een getekend interieur, en dat kan een echte foto worden. zet hem in `src/assets` en geef het interieur in `src/data/sofa.ts` een `photo`:

```ts
photo: { src: kamer, aspect: 3 / 2, widthCm: 560, floorAt: 0.72 }
```

`widthCm` is hoeveel cm muur er op de foto staat, `floorAt` is waar muur en vloer elkaar raken (deel van de hoogte, vanaf boven). recht van voren gefotografeerd, geen bank erop, lege plek midden tegen de muur. alleen echte foto's, eigen of van annemarie.
