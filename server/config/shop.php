<?php

// the site reads this file too
$shared = json_decode(file_get_contents(resource_path('shop.json')), true, flags: JSON_THROW_ON_ERROR);

return [
    'countries' => $shared['countries'],
    'vat_percent' => $shared['vatPercent'],

    // still to come from her
    'invoice' => [
        'name' => env('INVOICE_SELLER') ?: env('APP_NAME'),
        'address' => env('INVOICE_ADDRESS'),
        'email' => env('INVOICE_EMAIL'),
        'kvk' => env('INVOICE_KVK'),
        'vat_number' => env('INVOICE_VAT_NUMBER'),
    ],
];
