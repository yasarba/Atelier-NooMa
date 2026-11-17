<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\PriceCalculation;
use App\Services\Prices;
use App\Services\WelcomeDiscount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;
use Mollie\Api\Exceptions\ApiException;
use Mollie\Api\MollieApiClient;

class PaymentController extends Controller
{
    /**
     * POST /api/checkout
     * De browser stuurt ALLEEN de keuzes. Het bedrag wordt hier uitgerekend.
     */
    public function checkout(Request $request): JsonResponse
    {
        // Zonder sleutel kan er geen betaling worden aangemaakt; geef een nette melding
        // in plaats van een 500. Zo blijft de checkout lokaal bruikbaar.
        $key = config('services.mollie.key');
        if (! is_string($key) || trim($key) === '') {
            Log::warning('Mollie checkout zonder MOLLIE_KEY');

            return response()->json([
                'message' => 'Betalen is nog niet geconfigureerd. Neem contact op met de beheerder.',
            ], 503);
        }

        $prices = Prices::fromDatabase();
        $data = $request->validate([
            'customer_email' => ['required', 'string', 'email', 'max:255'],
            'discount_code' => ['nullable', 'string', 'max:50'],
        ]);
        $config = $this->validateConfig($request, $prices);

        $calculation = (new PriceCalculation($prices))->calculate($config);
        $email = strtolower(trim($data['customer_email']));
        $discount = [
            'customer_email' => $email,
            'subtotal_cents' => $calculation['subtotaal_cent'],
            'discount_code' => null,
            'discount_cents' => 0,
        ];

        if (isset($data['discount_code'])) {
            $discount = app(WelcomeDiscount::class)->calculate(
                $data['discount_code'],
                $email,
                $calculation['subtotaal_cent']
            );
        }
        $bedragCent = $calculation['totaal_cent'] - $discount['discount_cents'];

        $order = Order::create([
            'public_id' => (string) Str::uuid(),
            'status' => 'open',
            'config' => $config,
            'amount_cents' => $bedragCent,
            ...$discount,
        ]);

        $data = [
            // iDEAL heet nu iDEAL | Wero; de Mollie API-methode blijft 'ideal'.
            'method' => 'ideal',
            'amount' => ['currency' => 'EUR', 'value' => $this->formatAmount($order->amount_cents)],
            'description' => $calculation['beschrijving'] . ' (bestelling ' . $order->id . ')',
            'redirectUrl' => rtrim(config('services.mollie.frontend_url'), '/') . '/?order=' . $order->public_id,
            'metadata' => ['order_id' => $order->id],
        ];

        // Mollie moet de webhook kunnen bereiken. Lokaal (localhost) laat je MOLLIE_WEBHOOK_URL leeg.
        if (config('services.mollie.webhook_url')) {
            $data['webhookUrl'] = config('services.mollie.webhook_url');
        }

        try {
            $payment = $this->mollie()->payments->create($data);
        } catch (ApiException $e) {
            Log::error('Mollie checkout mislukt', ['order' => $order->id, 'fout' => $e->getMessage()]);
            $order->update(['status' => 'failed']);

            return response()->json(['message' => 'Betalen is nu niet mogelijk. Probeer het later opnieuw.'], 502);
        }

        $order->update(['mollie_payment_id' => $payment->id]);

        return response()->json(['url' => $payment->getCheckoutUrl()]);
    }

    /**
     * POST /api/discounts/validate
     * Geeft een serverberekende korting voor één bankconfiguratie terug.
     */
    public function validateDiscount(Request $request): JsonResponse
    {
        $prices = Prices::fromDatabase();
        $data = $request->validate([
            'customer_email' => ['required', 'string', 'email', 'max:255'],
            'discount_code' => ['required', 'string', 'max:50'],
        ]);
        $config = $this->validateConfig($request, $prices);
        $calculation = (new PriceCalculation($prices))->calculate($config);
        $discount = app(WelcomeDiscount::class)->calculate(
            $data['discount_code'],
            $data['customer_email'],
            $calculation['subtotaal_cent']
        );

        return response()->json([
            'discount_code' => $discount['discount_code'],
            'subtotal_cents' => $discount['subtotal_cents'],
            'discount_cents' => $discount['discount_cents'],
            'amount_cents' => $calculation['totaal_cent'] - $discount['discount_cents'],
        ]);
    }

    /**
     * POST /api/mollie/webhook
     * Mollie stuurt alleen een id. We vragen de echte status zelf op bij Mollie.
     */
    public function webhook(Request $request): Response
    {
        $id = $request->input('id');
        if (! is_string($id) || $id === '') {
            return response('', 200);
        }

        try {
            $payment = $this->mollie()->payments->get($id);
        } catch (ApiException $e) {
            if ($e->getCode() === 404) {
                return response('', 200);
            }
            throw $e;
        }

        $order = Order::where('mollie_payment_id', $payment->id)->first();
        if (! $order || $order->status === 'paid') {
            return response('', 200);
        }

        $status = $payment->status; // open, paid, failed, canceled, expired ...

        // extra controle: het betaalde bedrag moet gelijk zijn aan onze berekening
        if ($payment->isPaid() && $payment->amount->value !== $this->formatAmount($order->amount_cents)) {
            $status = 'bedrag_afwijking';
        }

        $order->update([
            'status' => $status,
            'paid_at' => $payment->isPaid() ? ($order->paid_at ?? now()) : $order->paid_at,
        ]);

        return response('', 200);
    }

    /**
     * GET /api/orders/{publicId}
     * De webshop vraagt hiermee de status op nadat de klant terugkomt van Mollie.
     */
    public function status(string $publicId): JsonResponse
    {
        $order = Order::where('public_id', $publicId)->firstOrFail();

        return response()->json(['status' => $order->status]);
    }

    private function mollie(): MollieApiClient
    {
        $client = new MollieApiClient();
        $client->setApiKey(config('services.mollie.key'));

        return $client;
    }

    private function formatAmount(int $cent): string
    {
        return number_format($cent / 100, 2, '.', '');
    }

    private function validateConfig(Request $request, array $prices): array
    {
        return $request->validate([
            'config' => ['required', 'array'],
            'config.seats' => ['required', 'integer', Rule::in([2, 3])],
            'config.left' => ['required', Rule::in(['open', 'arm', 'head'])],
            'config.right' => ['required', Rule::in(['open', 'arm', 'head'])],
            'config.stool' => ['required', 'boolean'],
            'config.material' => ['required', Rule::in(array_keys($prices['materials']))],
            'config.color' => ['required', Rule::in(array_keys($prices['colors']))],
        ])['config'];
    }
}