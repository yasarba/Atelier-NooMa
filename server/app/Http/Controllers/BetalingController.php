<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\PrijsBerekening;
use App\Services\Prijzen;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Mollie\Api\Exceptions\ApiException;
use Mollie\Api\MollieApiClient;

class BetalingController extends Controller
{
    // Stored in the orders table. Keep the existing values so old orders stay readable.
    private const STATUS_OPEN = 'open';
    private const STATUS_PAID = 'paid';
    private const STATUS_FAILED = 'failed';
    private const STATUS_AMOUNT_MISMATCH = 'bedrag_afwijking';

    /**
     * POST /api/checkout
     * The browser only sends the choices. The amount is calculated here.
     */
    public function checkout(Request $request): JsonResponse
    {
        // Without a key we cannot create a payment; return a clear message instead of a 500.
        if (! $this->hasMollieKey()) {
            Log::warning('Mollie checkout without MOLLIE_KEY');

            return response()->json([
                'message' => 'Betalen is nog niet geconfigureerd. Neem contact op met de beheerder.',
            ], 503);
        }

        $prices = Prijzen::uitDatabase();
        $configuration = $this->validateConfiguration($request, $prices);
        $calculation = (new PrijsBerekening($prices))->bereken($configuration);
        $order = $this->createOrder($configuration, $calculation);

        return $this->createMolliePayment($order, $calculation);
    }

    /**
     * POST /api/mollie/webhook
     * Mollie only sends an id. We fetch the real status from Mollie ourselves.
     */
    public function webhook(Request $request): Response
    {
        $paymentId = $request->input('id');
        if (! is_string($paymentId) || $paymentId === '') {
            return response('', 200);
        }

        try {
            $payment = $this->createMollieClient()->payments->get($paymentId);
        } catch (ApiException $exception) {
            if ($exception->getCode() === 404) {
                return response('', 200);
            }
            throw $exception;
        }

        $order = Order::where('mollie_payment_id', $payment->id)->first();
        if (! $order || $order->status === self::STATUS_PAID) {
            return response('', 200);
        }

        $status = $payment->status; // open, paid, failed, canceled, expired ...

        // Extra check: the paid amount must match our calculation.
        if ($payment->isPaid() && $payment->amount->value !== $this->formatAmount($order->amount_cents)) {
            $status = self::STATUS_AMOUNT_MISMATCH;
        }

        $order->update([
            'status' => $status,
            'paid_at' => $payment->isPaid() ? ($order->paid_at ?? now()) : $order->paid_at,
        ]);

        return response('', 200);
    }

    /**
     * GET /api/orders/{publicId}
     * The site asks for the status after the customer returns from Mollie.
     */
    public function status(string $publicId): JsonResponse
    {
        $order = Order::where('public_id', $publicId)->firstOrFail();

        return response()->json(['status' => $order->status]);
    }

    private function hasMollieKey(): bool
    {
        $key = config('services.mollie.key');

        return is_string($key) && trim($key) !== '';
    }

    /**
     * @return array<string, mixed>
     */
    private function validateConfiguration(Request $request, array $prices): array
    {
        $validated = $request->validate([
            'config' => ['required', 'array'],
            'config.seats' => ['required', 'integer', Rule::in([2, 3])],
            'config.left' => ['required', Rule::in(['open', 'arm', 'head'])],
            'config.right' => ['required', Rule::in(['open', 'arm', 'head'])],
            'config.stool' => ['required', 'boolean'],
            'config.material' => ['required', Rule::in(array_keys($prices['materials']))],
            'config.color' => ['required', Rule::in(array_keys($prices['colors']))],
        ]);

        return $validated['config'];
    }

    /**
     * @param array<string, mixed> $configuration
     * @param array<string, mixed> $calculation
     */
    private function createOrder(array $configuration, array $calculation): Order
    {
        return Order::create([
            'public_id' => (string) Str::uuid(),
            'status' => self::STATUS_OPEN,
            'config' => $configuration,
            'amount_cents' => $calculation['totaal_cent'],
        ]);
    }

    /**
     * @param array<string, mixed> $calculation
     */
    private function createMolliePayment(Order $order, array $calculation): JsonResponse
    {
        $paymentData = [
            // iDEAL is now called iDEAL | Wero; the Mollie API method stays 'ideal'.
            'method' => 'ideal',
            'amount' => ['currency' => 'EUR', 'value' => $this->formatAmount($order->amount_cents)],
            'description' => $calculation['beschrijving'] . ' (bestelling ' . $order->id . ')',
            'redirectUrl' => rtrim(config('services.mollie.frontend_url'), '/') . '/?order=' . $order->public_id,
            'metadata' => ['order_id' => $order->id],
        ];

        // Mollie must be able to reach the webhook. Leave MOLLIE_WEBHOOK_URL empty locally.
        if (config('services.mollie.webhook_url')) {
            $paymentData['webhookUrl'] = config('services.mollie.webhook_url');
        }

        try {
            $payment = $this->createMollieClient()->payments->create($paymentData);
        } catch (ApiException $exception) {
            Log::error('Mollie checkout failed', ['order' => $order->id, 'error' => $exception->getMessage()]);
            $order->update(['status' => self::STATUS_FAILED]);

            return response()->json(['message' => 'Betalen is nu niet mogelijk. Probeer het later opnieuw.'], 502);
        }

        $order->update(['mollie_payment_id' => $payment->id]);

        return response()->json(['url' => $payment->getCheckoutUrl()]);
    }

    private function createMollieClient(): MollieApiClient
    {
        $client = new MollieApiClient();
        $client->setApiKey(config('services.mollie.key'));

        return $client;
    }

    private function formatAmount(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
