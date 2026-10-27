# Mollie betaling (Laravel)

## Waar gaat wat heen

| Bestand hier | Zet het in |
|---|---|
| `app/Services/PrijsBerekening.php` | Laravel: `app/Services/` (nieuw) |
| `app/Models/Order.php` | Laravel: `app/Models/` |
| `app/Http/Controllers/BetalingController.php` | Laravel: `app/Http/Controllers/` |
| `config/prijzen.php` | Laravel: `config/` |
| `database/migrations/2026_10_27_000000_create_orders_table.php` | Laravel: `database/migrations/` |
| `app/Models/ServiceRequest.php` | Laravel: `app/Models/` |
| `app/Http/Controllers/ServiceRequestController.php` | Laravel: `app/Http/Controllers/` |
| `database/migrations/2026_10_27_000001_create_service_requests_table.php` | Laravel: `database/migrations/` |
| `routes_api_toevoegen.txt` | kopieer de regels in `routes/api.php` |
| `services_toevoegen.txt` | kopieer het stuk in `config/services.php` |
| `env_toevoegen.txt` | kopieer in je `.env` (nooit naar GitHub) |
| `frontend/src/lib/checkout.ts` | Webshop (React): `src/lib/checkout.ts` (vervangt het oude) |

## Commando's (in de Laravel-map)

```
composer require mollie/mollie-api-php
php artisan install:api      # alleen als routes/api.php nog niet bestaat
php artisan migrate
php artisan serve            # draait op http://localhost:8000
```

## Webshop

In de `.env` van de webshop: `VITE_API_URL=http://localhost:8000`

## Hoe het werkt

1. De webshop stuurt alleen de keuzes (zit, einden, voetenbank, stof, kleur).
2. Laravel controleert de keuzes en rekent het bedrag uit (`PrijsBerekening`).
3. Laravel maakt een bestelling (status `open`) en een Mollie-betaling, en stuurt de betaal-link terug.
4. De klant betaalt bij Mollie (iDEAL, kaart, enz. zoals aangezet in je Mollie-dashboard).
5. Mollie roept `/api/mollie/webhook` aan. Laravel vraagt de echte status op bij Mollie en zet de bestelling op `paid`, `failed`, `canceled` of `expired`.
6. De klant komt terug op de webshop met `?order=<id>`. De webshop kan de status ophalen met `orderStatus(id)`.

## Onderhoud en klantenservice

Kopieer de `ServiceRequest`-bestanden naar hun Laravel-locaties en voeg de twee regels voor `/api/service/...` uit `routes_api_toevoegen.txt` toe aan `routes/api.php`. Voer daarna `php artisan migrate` uit. Onderhoudsaanvragen en supportberichten worden gevalideerd en in `service_requests` opgeslagen. De routes zijn beperkt tot vijf aanvragen per minuut per IP-adres.

## Let op

- Lokaal bereikt Mollie je webhook niet. Laat `MOLLIE_WEBHOOK_URL` dan leeg. De status wordt dan niet automatisch bijgewerkt. Online (TransIP) vul je `https://jouwdomein.nl/api/mollie/webhook` in.
- Gebruik eerst een `test_` key van Mollie. Pas daarna een `live_` key.
- Pas prijzen alleen aan in `config/prijzen.php` EN in `src/data/sofa.ts` (webshop). Ze moeten gelijk blijven.
- Zet in `config/cors.php` (`php artisan config:publish cors`) de webshop-url bij `allowed_origins`, niet `*`.
