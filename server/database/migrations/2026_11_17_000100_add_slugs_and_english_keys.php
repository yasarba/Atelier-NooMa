<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// the code uses english ids since 17 november, the old dutch id stays as the slug in the links on the site
return new class extends Migration
{
    private const FABRICS = ['basis' => 'basic', 'luxe' => 'luxury', 'exclusief' => 'exclusive'];

    private const COLORS = ['wijnrood' => 'wine-red', 'oudroze' => 'old-rose', 'koper' => 'copper', 'ivoor' => 'ivory', 'mosgroen' => 'moss-green'];

    public function up(): void
    {
        foreach (['fabrics' => self::FABRICS, 'colors' => self::COLORS] as $table => $englishKeys) {
            Schema::table($table, function (Blueprint $columns) {
                $columns->string('slug', 30)->nullable()->unique()->after('key');
            });
            foreach (DB::table($table)->get() as $row) {
                DB::table($table)->where('id', $row->id)->update([
                    'slug' => $row->key,
                    'key' => $englishKeys[$row->key] ?? $row->key,
                ]);
            }
        }

        $this->convertOrders(self::FABRICS, self::COLORS, ['bedrag_afwijking' => 'amount_mismatch']);
    }

    public function down(): void
    {
        $this->convertOrders(array_flip(self::FABRICS), array_flip(self::COLORS), ['amount_mismatch' => 'bedrag_afwijking']);

        foreach (['fabrics', 'colors'] as $table) {
            foreach (DB::table($table)->get() as $row) {
                DB::table($table)->where('id', $row->id)->update(['key' => $row->slug ?? $row->key]);
            }
            Schema::table($table, function (Blueprint $columns) {
                $columns->dropUnique(['slug']);
                $columns->dropColumn('slug');
            });
        }
    }

    private function convertOrders(array $fabrics, array $colors, array $statuses): void
    {
        foreach (DB::table('orders')->get() as $order) {
            $config = json_decode($order->config, true);
            $config['material'] = $fabrics[$config['material'] ?? ''] ?? $config['material'] ?? null;
            $config['color'] = $colors[$config['color'] ?? ''] ?? $config['color'] ?? null;
            DB::table('orders')->where('id', $order->id)->update([
                'config' => json_encode($config),
                'status' => $statuses[$order->status] ?? $order->status,
            ]);
        }
    }
};
