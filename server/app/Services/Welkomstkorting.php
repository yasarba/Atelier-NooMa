<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Validation\ValidationException;

class Welkomstkorting
{
    private const CODE = 'WELKOM10';

    private const MINIMUM_SUBTOTAAL_CENT = 14900;

    private const PERCENTAGE = 10;

    /**
     * @return array{customer_email: string, discount_code: string, subtotal_cents: int, discount_cents: int}
     */
    public function bereken(string $code, string $email, int $subtotaalCent): array
    {
        if (strtoupper(trim($code)) !== self::CODE) {
            $this->ongeldig('De kortingscode is ongeldig.');
        }

        if ($subtotaalCent < self::MINIMUM_SUBTOTAAL_CENT) {
            $this->ongeldig('De kortingscode geldt vanaf €149 aan artikelen.');
        }

        $email = strtolower(trim($email));

        $heeftBetaaldeBestelling = Order::query()
            ->where('customer_email', $email)
            ->where(function ($query) {
                $query->where('status', 'paid')
                    ->orWhereNotNull('paid_at');
            })
            ->exists();

        if ($heeftBetaaldeBestelling) {
            $this->ongeldig('De welkomstkorting geldt alleen voor je eerste betaalde bestelling.');
        }

        return [
            'customer_email' => $email,
            'discount_code' => self::CODE,
            'subtotal_cents' => $subtotaalCent,
            'discount_cents' => intdiv($subtotaalCent * self::PERCENTAGE + 50, 100),
        ];
    }

    private function ongeldig(string $message): never
    {
        throw ValidationException::withMessages([
            'discount_code' => [$message],
        ]);
    }
}
