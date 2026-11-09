<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    public const KINDS = ['seats' => 'Zitting', 'end' => 'Einde', 'base' => 'Onderstel', 'stool' => 'Voetenbank'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['name' => 'array'];
    }
}
