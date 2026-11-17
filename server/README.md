# server

laravel 13 met filament 5. de configuratie ondersteunt mysql; `server/.env.example` zet `DB_CONNECTION=mysql`, maar `config/database.php` valt zonder `.env` terug op sqlite. de site haalt stoffen, kleuren, onderdelen met prijzen en huurprijzen op via `/api/site`. zonder server gebruikt hij gewoon `src/data/sofa.ts`, dus netlify en de 1-file versie blijven werken.

## starten

- php 8.3+, composer en mysql 8 als je de voorbeeldconfiguratie gebruikt; zonder `.env` werkt de code-default met sqlite
- kopieer `.env.example` naar `.env` en maak in mysql een database met een gebruiker. voor sqlite is geen aparte database-server nodig.
- vul ook `ADMIN_NAME`, `ADMIN_EMAIL` en `ADMIN_PASSWORD` in, dan maakt de seeder de eerste beheerder

```bash
composer run setup    # installeren, key, tabellen en de begindata
composer run dev      # laravel op http://127.0.0.1:8001
```

in de map erboven `npm run dev`, vite stuurt `/api` door naar :8001. het beheer staat op http://127.0.0.1:8001/beheer. beheerders hebben hun eigen tabel `admins`, los van de klanten in `users`.

## wat erin zit

- `database/migrations/` admins, stoffen (`fabrics`), kleuren (`colors`), onderdelen met prijs en breedte (`modules`), huurprijzen (`rental_prices`), orders (`orders`), serviceaanvragen (`service_requests`) en bestanden (`documents`)
- `database/data/sofa.json` de begindata, dezelfde waardes als `src/data/sofa.ts`
- `app/Http/Controllers/Api/SiteController.php` geeft de configuratorgegevens terug in de vorm van sofa.ts, prijzen in euro
- `app/Filament/` het beheer, in het nederlands. beheer gaat over stoffen, kleuren, onderdelen/prijzen, huurprijzen en bestanden. nieuwe stoffen, kleuren of onderdelen kunnen nog niet, daar horen eerst renders en tekeningen bij. orders en serviceaanvragen zijn niet in filament opgenomen.
- bestanden (pdf, jpg, png tot 10 MB) upload je in het beheer onder Bestanden. ze staan privé in `storage/app/private/documents`, in de database alleen het pad. vervang of verwijder je er een, dan gaat het oude file ook van de schijf

## mollie

de mollie code zit erin: `BetalingController` (checkout, webhook, status), `PriceCalculation` en de tabellen `orders` en `service_requests`. de laravel-checkout rekent met prijzen uit de database (`App\Services\Prices`). de react-app roept `/api/checkout` nog niet aan; de react-checkout blijft lokaal. `/api/site` levert de configuratorprijzen aan de site, met `src/data/sofa.ts` als fallback. in `config/prijzen.php` staat alleen nog de formule.

- zet in `.env` een test key van mollie (`MOLLIE_KEY=test_...`), nooit een live key en nooit op github
- de laravel-checkout stuurt `method: ideal`; 'iDEAL | Wero' is de ui-naam, geen aparte `wero`-methode in de backend. zonder `MOLLIE_KEY` geeft `POST /api/checkout` een nette 503 met uitleg in plaats van een crash. de react-app roept deze route niet aan.
- lokaal bereikt mollie de webhook niet, laat `MOLLIE_WEBHOOK_URL` dan leeg. online wordt het `https://<domein>/api/mollie/webhook`
- `POST /api/discounts/validate` controleert `WELKOM10` server-side voor een bankconfiguratie; stuur `config`, `customer_email` en `discount_code`. De server rekent subtotaal en korting opnieuw uit en geeft bedragen in centen terug. `/api/checkout` vereist `customer_email` en accepteert optioneel `discount_code`; ook daar worden bedrag en korting opnieuw berekend. De korting geldt vanaf €149 aan artikelen, exclusief levering, voor de eerste betaalde bestelling per e-mailadres.
- routes: `POST /api/discounts/validate`, `POST /api/checkout`, `POST /api/mollie/webhook`, `GET /api/orders/{publicId}`, `POST /api/service/maintenance` en `POST /api/service/support`

## wat nog niet is aangesloten

- de react-checkout en de react-formulieren sturen niets naar laravel; ze blijven lokaal. De kortings-API ondersteunt op dit moment alleen één bankconfiguratie, niet de volledige mand.
- de laravel-checkout slaat configuratie, bedrag, status en e-mailadres op; naam- en bezorggegevens worden nog niet opgeslagen.
- serviceaanvragen kunnen via de api worden opgeslagen, maar de react-formulieren roepen die endpoints niet aan.
- filament beheert geen orders of serviceaanvragen.
- productdata staat deels in `src/data/sofa.ts`, deels in `database/data/sofa.json` en de database; `/api/site` vervangt alleen de configuratorgegevens.
- prijsberekening staat in `src/lib/pricing.ts` en `app/Services/PriceCalculation.php`; de frontend is voor weergave, de backend rekent opnieuw.
- de 3d-foutweergave toont een melding, geen statische modelweergave.
- niet alle zichtbare teksten staan in `src/lib/i18n.tsx`; enkele teksten staan nog hardcoded in `Rent.tsx` en `Footer.tsx`.
