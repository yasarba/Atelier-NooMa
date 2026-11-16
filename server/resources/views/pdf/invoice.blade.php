<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 13px; color: #222; }
        h1 { font-size: 26px; margin: 0 0 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        td { padding: 4px 0; }
        .right { text-align: right; }
        .bold { font-weight: bold; }
        .soft { color: #666; }
        .totals { margin-top: 28px; }
        .test { background: #eee; padding: 8px 12px; }
    </style>
</head>
<body>
    @if ($isTest)
        <p class="test">Testbetaling. Dit is geen echte factuur.</p>
    @endif

    <h1>Factuur</h1>
    <p>
        {{ $seller['name'] }}
        @if ($seller['address'])<br>{{ $seller['address'] }}@endif
        @if ($seller['email'])<br>{{ $seller['email'] }}@endif
        @if ($seller['kvk'])<br>KvK {{ $seller['kvk'] }}@endif
        @if ($seller['vat_number'])<br>Btw-nummer {{ $seller['vat_number'] }}@endif
    </p>

    <p>
        Factuurnummer: {{ $order->formatted_invoice_number }}<br>
        Factuurdatum: {{ $order->paid_at->format('d-m-Y') }}<br>
        Bestelling: {{ $order->id }}
    </p>

    <p>
        {{ $order->customer_name }}<br>
        {{ $order->customer_street }}<br>
        {{ strtoupper($order->customer_postcode) }} {{ $order->customer_city }}
        @if ($country)<br>{{ $country }}@endif
    </p>

    @if ($description)
        <p class="bold">{{ $description }}</p>
    @endif
    <table>
        @foreach ($lines as $line)
            <tr><td>{{ $line['name'] }}</td><td class="right">{{ $line['price'] }}</td></tr>
        @endforeach
    </table>

    <table class="totals">
        <tr><td class="soft">Totaal excl. btw</td><td class="right">{{ $withoutVat }}</td></tr>
        <tr><td class="soft">Btw {{ $vatPercent }}%</td><td class="right">{{ $vat }}</td></tr>
        <tr class="bold"><td>Totaal incl. btw</td><td class="right">{{ $total }}</td></tr>
    </table>

    <p>Betaald op {{ $order->paid_at->format('d-m-Y') }}.</p>
</body>
</html>
