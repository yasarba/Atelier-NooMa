# server

laravel 13 met filament 5 en mysql, volgens het beheer plan. de site haalt stoffen, kleuren, onderdelen met prijzen en huurprijzen op via `/api/site`. zonder server gebruikt hij gewoon `src/data/sofa.ts`, dus netlify en de 1-file versie blijven werken.

## starten

- php 8.3+, composer en mysql 8
- maak in mysql een database met een gebruiker en zet die in `.env` (kopie van `.env.example`)
- vul ook `ADMIN_NAME`, `ADMIN_EMAIL` en `ADMIN_PASSWORD` in, dan maakt de seeder de eerste beheerder

```bash
composer run setup    # installeren, key, tabellen en de begindata
composer run dev      # laravel op http://127.0.0.1:8001
```

in de map erboven `npm run dev`, vite stuurt `/api` door naar :8001. het beheer staat op http://127.0.0.1:8001/beheer. beheerders hebben hun eigen tabel `admins`, los van de klanten in `users`.

## wat erin zit

- `database/migrations/` admins, stoffen (`fabrics`), kleuren (`colors`), onderdelen met prijs en breedte (`modules`), huurprijzen (`rental_prices`) en bestanden (`documents`)
- `database/data/sofa.json` de begindata, dezelfde waardes als `src/data/sofa.ts`
- `app/Http/Controllers/Api/SiteController.php` geeft alles terug in de vorm van sofa.ts, prijzen in euro
- `app/Filament/` het beheer, in het nederlands. nieuwe stoffen, kleuren of onderdelen kunnen nog niet, daar horen eerst renders en tekeningen bij
- bestanden (pdf, jpg, png tot 10 MB) upload je in het beheer onder Bestanden. ze staan privé in `storage/app/private/documents`, in de database alleen het pad. vervang of verwijder je er een, dan gaat het oude file ook van de schijf

## mollie

de mollie code van digiminds zit erin: `BetalingController` (checkout, webhook, status), `PrijsBerekening` en de tabellen `orders` en `service_requests`. de prijzen komen nu uit de database (`App\Services\Prijzen`), dus de checkout rekent wat de site laat zien. in `config/prijzen.php` staat alleen nog de formule.

- zet in `.env` een test key van mollie (`MOLLIE_KEY=test_...`), nooit een live key en nooit op github
- lokaal bereikt mollie de webhook niet, laat `MOLLIE_WEBHOOK_URL` dan leeg. online wordt het `https://<domein>/api/mollie/webhook`
- routes: `POST /api/checkout`, `POST /api/mollie/webhook`, `GET /api/orders/{publicId}`, `POST /api/service/maintenance` en `POST /api/service/support`
