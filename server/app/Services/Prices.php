<?php

namespace App\Services;

use App\Models\Color;
use App\Models\Fabric;
use App\Models\Module;

// the prices from the beheer in the shape PriceCalculation wants, so the checkout charges what the site shows
class Prices
{
    /**
     * @return array{
     *     base_price_cents: int,
     *     stool_price_cents: int,
     *     seats: array<int, int>,
     *     ends: array<string, int>,
     *     ends_naam: array<string, string>,
     *     materials: array<string, array{naam: string, factor_basis_points: int}>,
     *     colors: array<string, string>,
     *     maten_cm: array{seat: int, arm: int, head: int},
     *     formula: array{per_cm_breedte_cents: int, opslag_basis_points: int, levering_cents: int}
     * }
     */
    public static function fromDatabase(): array
    {
        $modules = Module::all();
        $ends = $modules->where('kind', 'end');
        $seat = $modules->where('kind', 'seats')->first();
        $formula = config('prijzen.formula');

        $basePriceCents = (int) $modules->firstWhere('kind', 'base')?->price_cents;
        $stoolPriceCents = (int) $modules->firstWhere('kind', 'stool')?->price_cents;
        $seatPricesCents = $modules
            ->where('kind', 'seats')
            ->mapWithKeys(fn ($module) => [(int) $module->code => (int) $module->price_cents])
            ->all();
        $endPricesCents = $ends
            ->mapWithKeys(fn ($module) => [$module->code => (int) $module->price_cents])
            ->all();
        $endNames = $ends
            ->mapWithKeys(fn ($module) => [$module->code => $module->name['nl'] ?? $module->code])
            ->all();
        $materials = Fabric::orderBy('sort_order')
            ->get()
            ->mapWithKeys(fn ($fabric) => [
                $fabric->key => [
                    'naam' => $fabric->name['nl'] ?? $fabric->key,
                    'factor_basis_points' => (int) round((float) $fabric->factor * 10000),
                ],
            ])
            ->all();
        $colors = Color::orderBy('sort_order')
            ->get()
            ->mapWithKeys(fn ($color) => [$color->key => $color->name['nl'] ?? $color->key])
            ->all();
        $dimensionsCm = [
            'seat' => $seat ? intdiv((int) $seat->width_cm, max(1, (int) $seat->code)) : 0,
            'arm' => (int) $ends->firstWhere('code', 'arm')?->width_cm,
            'head' => (int) $ends->firstWhere('code', 'head')?->width_cm,
        ];
        $priceFormula = [
            'per_cm_breedte_cents' => self::euroToCents($formula['per_cm_breedte'] ?? 0),
            'opslag_basis_points' => (int) round((float) ($formula['opslag_percentage'] ?? 0) * 100),
            'levering_cents' => self::euroToCents($formula['levering'] ?? 0),
        ];

        return [
            'base_price_cents' => $basePriceCents,
            'stool_price_cents' => $stoolPriceCents,
            'seats' => $seatPricesCents,
            'ends' => $endPricesCents,
            'ends_naam' => $endNames,
            'materials' => $materials,
            'colors' => $colors,
            'maten_cm' => $dimensionsCm,
            'formula' => $priceFormula,
        ];
    }

    private static function euroToCents(mixed $amount): int
    {
        return (int) round((float) $amount * 100);
    }
}
