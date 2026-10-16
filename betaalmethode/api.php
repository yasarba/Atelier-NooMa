<?php
// Start: composer require stripe/stripe-php vlucas/phpdotenv
// Run:   php -S localhost:8000
require __DIR__ . '/vendor/autoload.php';

Dotenv\Dotenv::createImmutable(__DIR__)->load();

$stripe  = new \Stripe\StripeClient($_ENV['STRIPE_SECRET_KEY']);
$appUrl  = $_ENV['APP_URL'];
// prijzen staan in prijzen.json (in euro, incl. btw). Aanpassen kan zonder code.
$prijzen = json_decode(file_get_contents(__DIR__ . '/prijzen.json'), true);

header('Content-Type: application/json');
$input  = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? '';

/**
 * Rekent de bank uit de configurator uit, op de server (de browser kan de prijs niet aanpassen).
 * $c = ['seats'=>2, 'left'=>'arm', 'right'=>'arm', 'stool'=>false, 'material'=>'basis', 'color'=>'ink']
 * Geeft regels terug in CENTEN.
 */
function berekenRegels(array $c, array $p): array
{
    $seats = (int) ($c['seats'] ?? 0);
    $left = $c['left'] ?? '';
    $right = $c['right'] ?? '';
    $stool = !empty($c['stool']);
    $mat = $p['materials'][$c['material'] ?? ''] ?? null;
    $kleur = $p['colors'][$c['color'] ?? ''] ?? null;

    if (!isset($p['seats'][$seats]) || !isset($p['ends'][$left]) || !isset($p['ends'][$right]) || !$mat || !$kleur) {
        throw new Exception('Ongeldige keuze');
    }

    $delen = [['Onderstel', $p['base_price']]];
    $bekleed = [["Zitting $seats-persoons", $p['seats'][$seats]]];
    if ($left !== 'open')  $bekleed[] = [$p['ends_naam'][$left] . ' links', $p['ends'][$left]];
    if ($right !== 'open') $bekleed[] = [$p['ends_naam'][$right] . ' rechts', $p['ends'][$right]];
    if ($stool)            $bekleed[] = ['Voetenbank', $p['stool_price']];

    $delen = array_merge($delen, $bekleed);

    // stoftoeslag over de beklede delen, afgerond op 5 euro (zoals pricing.ts)
    if ($mat['factor'] != 1) {
        $basis = array_sum(array_column($bekleed, 1));
        $toeslag = (int) (round($basis * ($mat['factor'] - 1) / 5) * 5);
        $delen[] = ['Stof ' . strtolower($mat['naam']), $toeslag];
    }

    // formule: alles hieronder staat in prijzen.json onder "formule" (0 = uit)
    $f = $p['formule'] ?? [];
    $m = $p['maten_cm'];
    $breedte = $seats * $m['seat'] + ($left === 'open' ? 0 : $m[$left]) + ($right === 'open' ? 0 : $m[$right]);

    if (($f['per_cm_breedte'] ?? 0) > 0) {
        $delen[] = ["Breedte $breedte cm", $breedte * $f['per_cm_breedte']];
    }
    if (($f['opslag_percentage'] ?? 0) > 0) {
        $subtotaal = array_sum(array_column($delen, 1));
        $delen[] = ['Opslag ' . $f['opslag_percentage'] . '%', $subtotaal * $f['opslag_percentage'] / 100];
    }
    if (($f['levering'] ?? 0) > 0) {
        $delen[] = ['Levering', $f['levering']];
    }

    return array_map(fn($d) => ['naam' => $d[0], 'cent' => (int) round($d[1] * 100)], $delen);
}

function beschrijving(array $c, array $p): string
{
    return 'Bank nr. 1, ' . $p['materials'][$c['material']]['naam'] . ', ' . strtolower($p['colors'][$c['color']]);
}

try {
    switch ($action) {

        // 0. PRIJZEN: de webshop kan hier de actuele prijzen ophalen
        case 'prijzen':
            echo json_encode($prijzen);
            break;

        // 1. PAYMENTS: betalen met de keuze uit de configurator
        case 'checkout':
            $config = $input['config'] ?? [];
            $regels = berekenRegels($config, $prijzen);
            $seller = $input['seller_account'] ?? null; // Connect account (acct_...)

            $lineItems = [];
            $totaal = 0;
            foreach ($regels as $r) {
                if ($r['cent'] <= 0) continue;
                $totaal += $r['cent'];
                $lineItems[] = [
                    'quantity' => 1,
                    'price_data' => [
                        'currency' => 'eur',
                        'unit_amount' => $r['cent'],
                        'product_data' => ['name' => $r['naam'], 'description' => beschrijving($config, $prijzen)],
                    ],
                ];
            }

            $params = [
                'mode' => 'payment',
                'locale' => 'auto',
                // Geen 'payment_method_types': Stripe toont de methodes die je aanzet in het Dashboard
                // (iDEAL met ING, ABN AMRO, Rabobank enz., Bancontact, kaart, Apple Pay ...)
                'line_items' => $lineItems,
                'metadata' => ['keuze' => json_encode($config)],
                'success_url' => "$appUrl/?betaling=gelukt",
                'cancel_url'  => "$appUrl/?betaling=geannuleerd#kiezen",
            ];

            // CONNECT: geld naar verkoper, jij houdt 10% fee
            if ($seller) {
                $params['payment_intent_data'] = [
                    'application_fee_amount' => (int) round($totaal * 0.10),
                    'transfer_data' => ['destination' => $seller],
                ];
            }

            $session = $stripe->checkout->sessions->create($params);
            echo json_encode(['url' => $session->url, 'totaal' => $totaal]);
            break;

        // 2. CONNECT: verkoper account + onboarding link
        case 'connect_account':
            $account = $stripe->accounts->create([
                'type' => 'express',
                'country' => 'NL',
                'email' => $input['email'] ?? null,
                'capabilities' => [
                    'card_payments' => ['requested' => true],
                    'transfers' => ['requested' => true],
                ],
            ]);
            $link = $stripe->accountLinks->create([
                'account' => $account->id,
                'refresh_url' => "$appUrl/?connect=refresh",
                'return_url'  => "$appUrl/?connect=klaar",
                'type' => 'account_onboarding',
            ]);
            // Sla $account->id op in je database!
            echo json_encode(['account_id' => $account->id, 'url' => $link->url]);
            break;

        // 3. INVOICING: factuur maken en mailen (bv. zakelijke klanten)
        case 'invoice':
            $config = $input['config'] ?? [];
            $regels = berekenRegels($config, $prijzen);

            $customer = $stripe->customers->create([
                'name'  => $input['name'],
                'email' => $input['email'],
            ]);
            foreach ($regels as $r) {
                if ($r['cent'] <= 0) continue;
                $stripe->invoiceItems->create([
                    'customer' => $customer->id,
                    'currency' => 'eur',
                    'amount' => $r['cent'],
                    'description' => $r['naam'],
                ]);
            }
            $invoice = $stripe->invoices->create([
                'customer' => $customer->id,
                'collection_method' => 'send_invoice',
                'days_until_due' => 14,
                'description' => beschrijving($config, $prijzen),
                'pending_invoice_items_behavior' => 'include',
            ]);
            $invoice = $stripe->invoices->finalizeInvoice($invoice->id);
            $stripe->invoices->sendInvoice($invoice->id);
            echo json_encode(['invoice_id' => $invoice->id, 'url' => $invoice->hosted_invoice_url]);
            break;

        // 4. WEBHOOK: bevestiging van Stripe
        case 'webhook':
            $payload = file_get_contents('php://input');
            $sig = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
            $event = \Stripe\Webhook::constructEvent($payload, $sig, $_ENV['STRIPE_WEBHOOK_SECRET']);

            switch ($event->type) {
                case 'checkout.session.completed':
                    // Order op "betaald" zetten ($event->data->object->metadata->keuze)
                    break;
                case 'invoice.paid':
                    break;
                case 'account.updated':
                    // Verkoper klaar? check charges_enabled
                    break;
            }
            echo json_encode(['received' => true]);
            break;

        default:
            http_response_code(404);
            echo json_encode(['error' => 'Onbekende actie']);
    }
} catch (\Throwable $e) {
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
