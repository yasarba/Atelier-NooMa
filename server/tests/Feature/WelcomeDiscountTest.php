<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Services\PrijsBerekening;
use App\Services\Prijzen;
use App\Services\Welkomstkorting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class WelcomeDiscountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_discount_validation_uses_the_server_calculated_sofa_subtotal(): void
    {
        $this->postJson('/api/discounts/validate', [
            ...$this->geldigeAanvraag(),
            'subtotal_cents' => 1,
        ])
            ->assertOk()
            ->assertExactJson([
                'discount_code' => 'WELKOM10',
                'subtotal_cents' => 174000,
                'discount_cents' => 17400,
                'amount_cents' => 156600,
            ]);
    }

    public function test_discount_applies_at_the_minimum_threshold(): void
    {
        $korting = app(Welkomstkorting::class)->bereken(' welkom10 ', ' KOPER@EXAMPLE.COM ', 14900);

        $this->assertSame([
            'customer_email' => 'koper@example.com',
            'discount_code' => 'WELKOM10',
            'subtotal_cents' => 14900,
            'discount_cents' => 1490,
        ], $korting);
    }

    public function test_discount_rejects_subtotals_below_the_minimum(): void
    {
        try {
            app(Welkomstkorting::class)->bereken('WELKOM10', 'koper@example.com', 14899);
            $this->fail('A subtotal below €149 must not qualify.');
        } catch (ValidationException $exception) {
            $this->assertSame(
                'De kortingscode geldt vanaf €149 aan artikelen.',
                $exception->errors()['discount_code'][0]
            );
        }
    }

    public function test_discount_is_rejected_after_a_paid_order_for_the_email(): void
    {
        Order::create([
            'public_id' => (string) Str::uuid(),
            'status' => 'paid',
            'config' => $this->geldigeAanvraag()['config'],
            'amount_cents' => 174000,
            'customer_email' => 'koper@example.com',
            'subtotal_cents' => 174000,
            'discount_cents' => 0,
            'paid_at' => now(),
        ]);

        $this->postJson('/api/discounts/validate', $this->geldigeAanvraag())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('discount_code');
    }

    public function test_merchandise_subtotal_excludes_delivery(): void
    {
        config(['prijzen.formule.levering' => 25]);
        $prijzen = Prijzen::uitDatabase();
        $berekening = (new PrijsBerekening($prijzen))->bereken($this->geldigeAanvraag()['config']);

        $this->assertSame(2500, $berekening['totaal_cent'] - $berekening['subtotaal_cent']);
    }

    private function geldigeAanvraag(): array
    {
        return [
            'customer_email' => 'koper@example.com',
            'discount_code' => 'WELKOM10',
            'config' => [
                'seats' => 2,
                'left' => 'open',
                'right' => 'open',
                'stool' => false,
                'material' => 'basis',
                'color' => 'wijnrood',
            ],
        ];
    }
}
