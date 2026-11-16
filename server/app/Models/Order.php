<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'public_id',
        'mollie_payment_id',
        'status',
        'config',
        'amount_cents',
        'customer_email',
        'subtotal_cents',
        'discount_code',
        'discount_cents',
        'paid_at',
    ];

    protected $casts = [
        'config' => 'array',
        'amount_cents' => 'integer',
        'subtotal_cents' => 'integer',
        'discount_cents' => 'integer',
        'paid_at' => 'datetime',
    ];
}
