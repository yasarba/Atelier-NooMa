<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RentalPrice extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['share' => 'float'];
    }
}
