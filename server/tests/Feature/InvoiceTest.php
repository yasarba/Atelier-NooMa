<?php

namespace Tests\Feature;

use App\Mail\OrderPaid;
use App\Models\Order;
use App\Services\InvoicePdf;
use App\Services\Invoices;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use RuntimeException;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    private const CONFIG = [
        'seats' => 3,
        'left' => 'arm',
        'right' => 'arm',
        'stool' => false,
        'material' => 'basis',
        'color' => 'ink',
    ];

    private function createPaidOrder(array $changes = []): Order
    {
        return Order::create([
            'public_id' => (string) Str::uuid(),
            'status' => 'paid',
            'paid_at' => now(),
            'config' => self::CONFIG,
            'amount_cents' => 344000,
            'customer_name' => 'Sam de Vries',
            'customer_email' => 'sam@example.com',
            'customer_street' => 'Rue Neuve 1',
            'customer_postcode' => '1000',
            'customer_city' => 'Brussel',
            'customer_country' => 'BE',
            'description' => 'Bank nr. 1, Basis, ink',
            'price_lines' => [
                ['name' => 'Onderstel', 'cents' => 99000],
                ['name' => 'Zitting 3-persoons', 'cents' => 245000],
            ],
            ...$changes,
        ]);
    }

    public function test_a_paid_order_gets_one_mail_with_the_invoice(): void
    {
        Mail::fake();
        $order = $this->createPaidOrder();

        app(Invoices::class)->send($order);
        app(Invoices::class)->send($order);

        Mail::assertSent(OrderPaid::class, 1);
        Mail::assertSent(OrderPaid::class, fn (OrderPaid $mail) => $mail->hasTo('sam@example.com'));
        $this->assertNotNull($order->fresh()->invoice_sent_at);
    }

    public function test_numbers_follow_the_payments_without_gaps(): void
    {
        Mail::fake();
        $first = $this->createPaidOrder();
        $this->createPaidOrder(['status' => 'open', 'paid_at' => null]);
        $third = $this->createPaidOrder();

        app(Invoices::class)->send($first);
        app(Invoices::class)->send($third);

        $this->assertSame(1, $first->fresh()->invoice_number);
        $this->assertSame(2, $third->fresh()->invoice_number);
        $this->assertSame(now()->format('Y').'-00002', $third->fresh()->formatted_invoice_number);
    }

    public function test_an_order_without_mail_address_still_gets_a_number(): void
    {
        Mail::fake();
        $order = $this->createPaidOrder(['customer_email' => null]);

        app(Invoices::class)->send($order);

        Mail::assertNothingSent();
        $this->assertSame(1, $order->fresh()->invoice_number);
    }

    public function test_a_failed_mail_is_logged_and_can_go_again_later(): void
    {
        Mail::shouldReceive('to')->andThrow(new RuntimeException('smtp down'));
        Log::shouldReceive('error')->once();
        $order = $this->createPaidOrder();

        app(Invoices::class)->send($order);

        $this->assertNull($order->fresh()->invoice_sent_at);
        $this->assertSame(1, $order->fresh()->invoice_number);
    }

    public function test_the_invoice_shows_what_was_charged(): void
    {
        config(['shop.invoice.kvk' => '12345678', 'services.mollie.key' => 'test_abc']);
        $order = $this->createPaidOrder(['invoice_number' => 7]);

        $html = app(InvoicePdf::class)->buildHtml($order);

        $this->assertStringContainsString('België', $html);
        $this->assertStringContainsString('KvK 12345678', $html);
        $this->assertStringNotContainsString('Btw-nummer', $html);
        $this->assertStringContainsString('Zitting 3-persoons', $html);
        $this->assertStringContainsString('2.450,00', $html);
        $this->assertStringContainsString('3.440,00', $html);
        $this->assertStringContainsString('Testbetaling', $html);
    }

    public function test_a_live_payment_has_no_test_notice(): void
    {
        config(['services.mollie.key' => 'live_abc']);
        $order = $this->createPaidOrder(['invoice_number' => 1]);

        $this->assertStringNotContainsString('Testbetaling', app(InvoicePdf::class)->buildHtml($order));
    }

    public function test_the_pdf_renders(): void
    {
        $order = $this->createPaidOrder(['invoice_number' => 1]);

        $this->assertStringStartsWith('%PDF', app(InvoicePdf::class)->render($order));
    }

    public function test_the_mail_says_u(): void
    {
        $order = $this->createPaidOrder(['invoice_number' => 3]);
        $mail = new OrderPaid($order);

        $mail->assertSeeInHtml('uw bestelling');
        $mail->assertDontSeeInHtml(' je ');
        $this->assertStringContainsString(now()->format('Y').'-00003', $mail->envelope()->subject);
    }

    public function test_checkout_needs_the_customer(): void
    {
        $this->seed();
        config(['services.mollie.key' => 'test_abc']);

        $this->postJson('/api/checkout', ['config' => self::CONFIG])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['customer.name', 'customer.email', 'customer.country']);

        $customer = [
            'name' => 'Sam',
            'email' => 'sam@example.com',
            'street' => 'Straat 1',
            'postcode' => '10115',
            'city' => 'Berlijn',
            'country' => 'DE',
        ];
        $this->postJson('/api/checkout', ['config' => self::CONFIG, 'customer' => $customer])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['customer.country'])
            ->assertJsonMissingValidationErrors(['customer.name', 'config.color']);
    }
}
