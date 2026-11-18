<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Color;
use App\Models\Fabric;
use App\Models\Module;
use App\Models\RentalPrice;
use Illuminate\Database\Seeder;

// the values of data/sofa.ts in the site, exported to database/data/sofa.json
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $d = json_decode(file_get_contents(database_path('data/sofa.json')), true, flags: JSON_THROW_ON_ERROR);

        foreach ($d['materials'] as $i => $m) {
            Fabric::create([
                'key' => $m['id'], 'slug' => $m['slug'], 'number' => $m['no'], 'name' => $m['label'], 'fabric' => $m['fabric'],
                'factor' => $m['factor'], 'texture' => $m['texture'], 'care' => $m['care'], 'sort_order' => $i,
            ]);
        }

        foreach ($d['colors'] as $i => $c) {
            Color::create(['key' => $c['id'], 'slug' => $c['slug'], 'name' => $c['label'], 'hex' => $c['hex'], 'sort_order' => $i]);
        }

        $order = 0;
        $module = fn (string $kind, string $code, array $name, float $price, ?int $width) => Module::create([
            'kind' => $kind, 'code' => $code, 'name' => $name, 'price_cents' => (int) round($price * 100), 'width_cm' => $width, 'sort_order' => $order++,
        ]);
        $module('base', 'base', ['nl' => 'Onderstel', 'en' => 'Base'], $d['basePrice'], null);
        foreach ($d['seats'] as $s) {
            $module('seats', (string) $s['id'], $s['label'], $s['price'], $s['id'] * $d['sizes']['seat']);
        }
        foreach ($d['ends'] as $e) {
            $module('end', $e['id'], $e['label'], $e['price'], $d['sizes'][$e['id']] ?? 0);
        }
        $module('stool', 'stool', ['nl' => 'Voetenbank', 'en' => 'Footstool'], $d['stoolPrice'], null);

        foreach ($d['rent'] as $r) {
            RentalPrice::create(['months' => $r['months'], 'share' => $r['share']]);
        }

        // only with a password in .env, never a default one
        if (env('ADMIN_EMAIL') && env('ADMIN_PASSWORD')) {
            Admin::updateOrCreate(['email' => env('ADMIN_EMAIL')], ['name' => env('ADMIN_NAME') ?: 'Beheer', 'password' => env('ADMIN_PASSWORD')]);
        }
    }
}
