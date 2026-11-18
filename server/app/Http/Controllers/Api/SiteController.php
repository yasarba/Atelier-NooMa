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

        return response()->json([
            'basePrice' => $price('base'),
            'stoolPrice' => $price('stool'),
            'seats' => $modules->where('kind', 'seats')->values()->map(fn ($m) => ['id' => (int) $m->code, 'label' => $m->name, 'price' => $m->price_cents / 100]),
            'ends' => $modules->where('kind', 'end')->values()->map(fn ($m) => ['id' => $m->code, 'label' => $m->name, 'price' => $m->price_cents / 100]),
            'materials' => Fabric::orderBy('sort_order')->get()->map(fn ($f) => [
                'id' => $f->key, 'slug' => $f->slug, 'no' => $f->number, 'label' => $f->name, 'fabric' => $f->fabric, 'factor' => $f->factor, 'texture' => $f->texture, 'care' => $f->care,
            ]),
            'colors' => Color::orderBy('sort_order')->get()->map(fn ($c) => ['id' => $c->key, 'slug' => $c->slug, 'label' => $c->name, 'hex' => $c->hex]),
            'rent' => RentalPrice::orderBy('months')->get()->map(fn ($r) => ['months' => $r->months, 'share' => $r->share]),
        ], Response::HTTP_OK, [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
