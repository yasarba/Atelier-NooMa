<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\PriceCalculator;
use App\Services\Prices;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Mollie\Api\Exceptions\ApiException;
use Mollie\Api\MollieApiClient;

// the messages are dutch because visitors read them
class PaymentController extends Controller
{
    /**
     * POST /api/checkout
     * The browser only sends the choices, the amount is worked out here.
     */
    public function checkout(Request $request): JsonResponse
    {
        // without a key no payment can be made, a clear message beats a 500 and keeps the checkout usable locally
        $key = config('services.mollie.key');
        if (! is_string($key) || trim($key) === '') {
            Log::warning('Mollie checkout without MOLLIE_KEY');

            return response()->json([
                'message' => 'Betalen is nog niet geconfigureerd. Neem contact op met de beheerder.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        $prices = Prices::fromDatabase();
        $config = $request->validate([
            'config' => ['required', 'array'],
            'config.seats' => ['required', 'integer', Rule::in(array_keys($prices['seats']))],
            'config.left' => ['required', Rule::in(array_keys($prices['ends']))],
            'config.right' => ['required', Rule::in(array_keys($prices['ends']))],
            'config.stool' => ['required', 'boolean'],
            'config.material' => ['required', Rule::in(array_keys($prices['materials']))],
            'config.color' => ['required', Rule::in(array_keys($prices['colors']))],
        ])['config'];

        $price = (new PriceCalculator($prices))->calculate($config);

        $order = Order::create([
            'public_id' => (string) Str::uuid(),
            'status' => 'open',
            'config' => $config,
            'amount_cents' => $price['total_cents'],
        ]);

        $payment = [
            // iDEAL is called iDEAL | Wero now, the mollie api method stays 'ideal'
            'method' => 'ideal',
            'amount' => ['currency' => 'EUR', 'value' => $this->mollieAmount($order->amount_cents)],
            'description' => $price['description'].' (bestelling '.$order->id.')',
            'redirectUrl' => rtrim(config('services.mollie.frontend_url'), '/').'/?order='.$order->public_id,
            'metadata' => ['order_id' => $order->id],
        ];

        // mollie has to reach the webhook, so leave MOLLIE_WEBHOOK_URL empty on localhost
        if (config('services.mollie.webhook_url')) {
            $payment['webhookUrl'] = config('services.mollie.webhook_url');
        }

        try {
            $molliePayment = $this->mollie()->payments->create($payment);
        } catch (ApiException $exception) {
            Log::error('Mollie checkout failed', ['order' => $order->id, 'error' => $exception->getMessage()]);
            $order->update(['status' => 'failed']);

            return response()->json(['message' => 'Betalen is nu niet mogelijk. Probeer het later opnieuw.'], Response::HTTP_BAD_GATEWAY);
        }

        $order->update(['mollie_payment_id' => $molliePayment->id]);

        return response()->json(['url' => $molliePayment->getCheckoutUrl()]);
    }

    /**
     * POST /api/mollie/webhook
     * Mollie only sends an id, so the real status is asked from mollie itself.
     */
    public function webhook(Request $request): Response
    {
        $id = $request->input('id');
        if (! is_string($id) || $id === '') {
            return response('', Response::HTTP_OK);
        }

        try {
            $payment = $this->mollie()->payments->get($id);
        } catch (ApiException $exception) {
            if ($exception->getCode() === Response::HTTP_NOT_FOUND) {
                return response('', Response::HTTP_OK);
            }
            throw $exception;
        }

        $order = Order::where('mollie_payment_id', $payment->id)->first();
        if (! $order || $order->status === 'paid') {
            return response('', Response::HTTP_OK);
        }

        $status = $payment->status; // open, paid, failed, canceled, expired ...

        // a paid amount that isnt what we worked out does not count as paid
        if ($payment->isPaid() && $payment->amount->value !== $this->mollieAmount($order->amount_cents)) {
            $status = 'amount_mismatch';
        }

        $order->update([
            'status' => $status,
            'paid_at' => $payment->isPaid() ? ($order->paid_at ?? now()) : $order->paid_at,
        ]);

        return response('', Response::HTTP_OK);
    }

    /**
     * GET /api/orders/{publicId}
     * The shop asks for the status when the customer comes back from mollie.
     */
    public function status(string $publicId): JsonResponse
    {
        $order = Order::where('public_id', $publicId)->firstOrFail();

        return response()->json(['status' => $order->status]);
    }

    private function mollie(): MollieApiClient
    {
        $client = new MollieApiClient;
        $client->setApiKey(config('services.mollie.key'));

        return $client;
    }

    // mollie wants euros as a string with two decimals
    private function mollieAmount(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
