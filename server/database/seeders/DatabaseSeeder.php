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
        $data = json_decode(file_get_contents(database_path('data/sofa.json')), true, flags: JSON_THROW_ON_ERROR);

        foreach ($data['materials'] as $i => $material) {
            Fabric::create([
                'key' => $material['id'], 'slug' => $material['slug'], 'number' => $material['no'], 'name' => $material['label'], 'fabric' => $material['fabric'],
                'factor' => $material['factor'], 'texture' => $material['texture'], 'care' => $material['care'], 'sort_order' => $i,
            ]);
        }

        foreach ($data['colors'] as $i => $color) {
            Color::create(['key' => $color['id'], 'slug' => $color['slug'], 'name' => $color['label'], 'hex' => $color['hex'], 'sort_order' => $i]);
        }

        $order = 0;
        $module = fn (string $kind, string $code, array $name, float $price, ?int $width) => Module::create([
            'kind' => $kind, 'code' => $code, 'name' => $name, 'price_cents' => (int) round($price * 100), 'width_cm' => $width, 'sort_order' => $order++,
        ]);
        $module('base', 'base', ['nl' => 'Onderstel', 'en' => 'Base'], $data['basePrice'], null);
        foreach ($data['seats'] as $seat) {
            $module('seats', (string) $seat['id'], $seat['label'], $seat['price'], $seat['id'] * $data['sizes']['seat']);
        }
        foreach ($data['ends'] as $end) {
            $module('end', $end['id'], $end['label'], $end['price'], $data['sizes'][$end['id']] ?? 0);
        }
        $module('stool', 'stool', ['nl' => 'Voetenbank', 'en' => 'Footstool'], $data['stoolPrice'], null);

        foreach ($data['rent'] as $rental) {
            RentalPrice::create(['months' => $rental['months'], 'share' => $rental['share']]);
        }

        // only with a password in .env, never a default one
        if (env('ADMIN_EMAIL') && env('ADMIN_PASSWORD')) {
            Admin::updateOrCreate(['email' => env('ADMIN_EMAIL')], ['name' => env('ADMIN_NAME') ?: 'Beheer', 'password' => env('ADMIN_PASSWORD')]);
        }
    }
}
