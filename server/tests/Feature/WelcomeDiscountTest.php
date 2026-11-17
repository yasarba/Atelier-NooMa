<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Services\PriceCalculation;
use App\Services\Prices;
use App\Services\WelcomeDiscount;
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
            ...$this->validRequest(),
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
        $discount = app(WelcomeDiscount::class)->calculate(' welkom10 ', ' KOPER@EXAMPLE.COM ', 14900);

        $this->assertSame([
            'customer_email' => 'koper@example.com',
            'discount_code' => 'WELKOM10',
            'subtotal_cents' => 14900,
            'discount_cents' => 1490,
        ], $discount);
    }

    public function test_discount_rejects_subtotals_below_the_minimum(): void
    {
        try {
            app(WelcomeDiscount::class)->calculate('WELKOM10', 'koper@example.com', 14899);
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
            'config' => $this->validRequest()['config'],
            'amount_cents' => 174000,
            'customer_email' => 'koper@example.com',
            'subtotal_cents' => 174000,
            'discount_cents' => 0,
            'paid_at' => now(),
        ]);

        $this->postJson('/api/discounts/validate', $this->validRequest())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('discount_code');
    }

    public function test_merchandise_subtotal_excludes_delivery(): void
    {
        config(['prijzen.formula.levering' => 25]);
        $prices = Prices::fromDatabase();
        $calculation = (new PriceCalculation($prices))->calculate($this->validRequest()['config']);

        $this->assertSame(2500, $calculation['totaal_cent'] - $calculation['subtotaal_cent']);
    }

    public function test_price_calculation_rounds_fabric_surcharge_to_nearest_five_euros(): void
    {
        $request = $this->validRequest();
        $request['config']['left'] = 'arm';
        $request['config']['material'] = 'luxe';

        $prices = Prices::fromDatabase();
        $calculation = (new PriceCalculation($prices))->calculate($request['config']);

        $fabricLine = collect($calculation['regels'])->firstWhere('naam', 'Stof luxe');

        $this->assertSame(['naam' => 'Stof luxe', 'cent' => 71000], $fabricLine);
    }

    public function test_price_calculation_applies_width_markup_and_delivery_in_cents(): void
    {
        config([
            'prijzen.formula.per_cm_breedte' => 1.25,
            'prijzen.formula.opslag_percentage' => 10,
            'prijzen.formula.levering' => 3.5,
        ]);
        $prices = Prices::fromDatabase();
        $calculation = (new PriceCalculation($prices))->calculate($this->validRequest()['config']);

        $this->assertSame(215875, $calculation['subtotaal_cent']);
        $this->assertSame(216225, $calculation['totaal_cent']);
        $this->assertSame(
            ['naam' => 'Levering', 'cent' => 350],
            collect($calculation['regels'])->last()
        );
    }

    private function validRequest(): array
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
