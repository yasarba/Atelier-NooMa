<?php

namespace App\Services;

use App\Models\Color;
use App\Models\Fabric;
use App\Models\Module;

// the prices from the admin in the shape PriceCalculator wants, so the checkout charges what the site shows
class Prices
{
    public static function fromDatabase(): array
    {
        $modules = Module::all();
        $ends = $modules->where('kind', 'end');
        $seat = $modules->where('kind', 'seats')->first();
        $euro = fn (?Module $module) => $module ? $module->price_cents / 100 : null;

        return [
            'base_price' => $euro($modules->firstWhere('kind', 'base')),
            'stool_price' => $euro($modules->firstWhere('kind', 'stool')),
            'seats' => $modules
                ->where('kind', 'seats')
                ->mapWithKeys(fn ($module) => [(int) $module->code => $euro($module)])
                ->all(),
            'ends' => $ends->mapWithKeys(fn ($module) => [$module->code => $euro($module)])->all(),
            'end_names' => $ends
                ->mapWithKeys(fn ($module) => [$module->code => $module->name['nl'] ?? $module->code])
                ->all(),
            'materials' => Fabric::orderBy('sort_order')
                ->get()
                ->mapWithKeys(
                    fn ($fabric) => [
                        $fabric->key => [
                            'name' => $fabric->name['nl'] ?? $fabric->key,
                            'fabric' => $fabric->fabric['nl'] ?? '',
                            'factor' => $fabric->factor,
                        ],
                    ],
                )
                ->all(),
            'colors' => Color::orderBy('sort_order')
                ->get()
                ->mapWithKeys(fn ($color) => [$color->key => $color->name['nl'] ?? $color->key])
                ->all(),
            'sizes_cm' => [
                'seat' => $seat ? intdiv((int) $seat->width_cm, max(1, (int) $seat->code)) : 0,
                'arm' => (int) $ends->firstWhere('code', 'arm')?->width_cm,
                'head' => (int) $ends->firstWhere('code', 'head')?->width_cm,
            ],
            'formula' => config('prices.formula'),
        ];
    }
}
