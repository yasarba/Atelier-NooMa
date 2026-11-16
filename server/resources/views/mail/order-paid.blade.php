<p>Beste {{ $order->customer_name }},</p>
<p>Bedankt voor uw bestelling bij {{ config('app.name') }}. We hebben uw betaling ontvangen.</p>
<p>In de bijlage vindt u de factuur, nummer {{ $order->formatted_invoice_number }}.</p>
