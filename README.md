# atelier noomaa prototype

klikbaar prototype van de homepage, de 2d configurator en het bestellen van bank nr. 1. ontwerp door team 7, de backend doet team 03 (digiminds).

privé houden, het logo en een deel van de teksten zijn van annemarie.

## starten

```bash
npm install
npm run dev
```

homepage op `/`, configurator op `/#kiezen`, alle opstellingen op `/#kopen`, huren op `/#huren`, klantenservice op `/#service`, bestellingen op `/#bestellingen`, zakelijk op `/#zakelijk`.

bestellen is nep: er wordt niet echt betaald, je kiest zelf of de testbetaling lukt. de formulieren (zakelijk, huren, klantenservice) versturen ook nog niks. bestellingen, laatst bekeken en de verlanglijst staan alleen in je browser (localStorage), tot de backend er is.

`npm run build:los` maakt `dist-los/index.html`, de hele site in 1 file.

## url opties

- `?huisstijl=koper` of `?huisstijl=rustig` (standaard wijnrood)
- `?aanspreek=je` (standaard u, zo wil annemarie het)
- `?taal=en`

## waar

| wat | waar |
|---|---|
| modules, prijzen, stoffen, kleuren, opstellingen, huurprijzen | `src/data/sofa.ts` |
| maten van de bank (cm) | `src/lib/geometry.ts` |
| hoe de bank getekend wordt | `src/components/SofaFront.tsx`, `src/components/FabricDefs.tsx` |
| prijs | `src/lib/pricing.ts` |
| mand, afrekenen, testbetaling | `src/components/Basket.tsx`, `src/components/Checkout.tsx` |
| bestelstatus, bestellingen, factuur, verlanglijst | `src/components/OrderPages.tsx`, `src/lib/shop.ts` |
| alle opstellingen met filters | `src/components/Catalog.tsx` |
| huren | `src/components/Rent.tsx` |
| klantenservice: onderhoud, garantie, vragen, contact | `src/components/Support.tsx` |
| zakelijk, offerte aanvragen | `src/components/Business.tsx` |
| invulvelden en keuzeblokken | `src/components/Fields.tsx` |
| alle teksten, nl en en, je en u | `src/lib/i18n.tsx` |
| kleuren en fonts | `src/index.css` |
| interieurs | `src/components/Rooms.tsx` |
| homepage | `src/components/home/` |
| foto's van de bank, kamer, opstellingen en stofstalen | `public/renders/`, op de site via `src/components/Render.tsx` |

## afspraken

- comments alleen waar het helpt, een paar per file max. kort, kleine letters, in het engels
- titels nooit in caps, controls onder het beeld, 1 duidelijke bestelknop
- elke animatie respecteert reduced motion

## foto's

een echte foto kan een getekend interieur vervangen. zet hem in `src/assets` en geef het interieur in `src/data/sofa.ts` een `photo`:

```ts
photo: { src: jaren70, aspect: 3 / 2, widthCm: 560, floorAt: 0.72 }
```

`widthCm` is hoeveel cm muur er op de foto staat, `floorAt` is waar muur en vloer elkaar raken (deel van de hoogte, vanaf boven). recht van voren gefotografeerd, geen bank erop, lege plek midden tegen de muur. alleen echte foto's, eigen of van annemarie.
