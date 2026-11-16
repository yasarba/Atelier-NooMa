<?php

namespace App\Services;

use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Number;

class InvoicePdf
{
    public function render(Order $order): string
    {
        return Pdf::loadHTML($this->buildHtml($order))
            ->setOption('isFontSubsettingEnabled', true)
            ->output();
    }

    public function buildHtml(Order $order): string
    {
        $vatPercent = config('shop.vat_percent');
        $totalCents = $order->amount_cents;
        $withoutVatCents = (int) round($totalCents / (1 + $vatPercent / 100));

        // orders from before the snapshot
        $priceLines = $order->price_lines ?? [['name' => 'Bestelling '.$order->id, 'cents' => $totalCents]];
        $lines = array_map(
            fn (array $line) => ['name' => $line['name'], 'price' => $this->formatMoney($line['cents'])],
            $priceLines,
        );

        return view('pdf.invoice', [
            'order' => $order,
            'seller' => config('shop.invoice'),
            'country' => config('shop.countries')[$order->customer_country] ?? null,
            'description' => $order->description,
            'lines' => $lines,
            'vatPercent' => $vatPercent,
            'withoutVat' => $this->formatMoney($withoutVatCents),
            'vat' => $this->formatMoney($totalCents - $withoutVatCents),
            'total' => $this->formatMoney($totalCents),
            'isTest' => ! str_starts_with((string) config('services.mollie.key'), 'live_'),
        ])->render();
    }

    private function formatMoney(int $cents): string
    {
        return Number::currency($cents / 100, in: 'EUR', locale: 'nl');
    }
}
