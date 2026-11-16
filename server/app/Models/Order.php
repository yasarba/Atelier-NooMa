<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'public_id',
        'mollie_payment_id',
        'status',
        'config',
        'amount_cents',
        'paid_at',
        'customer_name',
        'customer_email',
        'customer_street',
        'customer_postcode',
        'customer_city',
        'customer_country',
        'description',
        'price_lines',
        'invoice_number',
        'invoice_sent_at',
    ];

    protected $casts = [
        'config' => 'array',
        'amount_cents' => 'integer',
        'paid_at' => 'datetime',
        'price_lines' => 'array',
        'invoice_number' => 'integer',
        'invoice_sent_at' => 'datetime',
    ];

    // 2026-00012
    protected function formattedInvoiceNumber(): Attribute
    {
        return Attribute::get(function () {
            $number = str_pad((string) $this->invoice_number, 5, '0', STR_PAD_LEFT);

            return $this->paid_at->format('Y').'-'.$number;
        });
    }
}
