<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Color;
use App\Models\Fabric;
use App\Models\Module;
use App\Models\RentalPrice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

// what the admin can change, in the shape of data/sofa.ts. prices in euros like the site
class SiteController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $modules = Module::orderBy('sort_order')->get();
        $price = fn (string $kind) => $modules->firstWhere('kind', $kind)?->price_cents / 100;

        return response()->json(
            [
                'basePrice' => $price('base'),
                'stoolPrice' => $price('stool'),
                'seats' => $modules
                    ->where('kind', 'seats')
                    ->values()
                    ->map(
                        fn ($module) => [
                            'id' => (int) $module->code,
                            'label' => $module->name,
                            'price' => $module->price_cents / 100,
                        ],
                    ),
                'ends' => $modules
                    ->where('kind', 'end')
                    ->values()
                    ->map(
                        fn ($module) => [
                            'id' => $module->code,
                            'label' => $module->name,
                            'price' => $module->price_cents / 100,
                        ],
                    ),
                'materials' => Fabric::orderBy('sort_order')->get()->map(
                    fn ($fabric) => [
                        'id' => $fabric->key,
                        'slug' => $fabric->slug,
                        'no' => $fabric->number,
                        'label' => $fabric->name,
                        'fabric' => $fabric->fabric,
                        'factor' => $fabric->factor,
                        'texture' => $fabric->texture,
                        'care' => $fabric->care,
                    ],
                ),
                'colors' => Color::orderBy('sort_order')
                    ->get()
                    ->map(
                        fn ($color) => [
                            'id' => $color->key,
                            'slug' => $color->slug,
                            'label' => $color->name,
                            'hex' => $color->hex,
                        ],
                    ),
                'rent' => RentalPrice::orderBy('months')
                    ->get()
                    ->map(fn ($rental) => ['months' => $rental->months, 'share' => $rental->share]),
            ],
            Response::HTTP_OK,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }
}
