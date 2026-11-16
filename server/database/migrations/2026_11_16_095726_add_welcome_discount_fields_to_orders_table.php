<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('customer_email')->nullable()->index();
            $table->unsignedInteger('subtotal_cents')->nullable();
            $table->string('discount_code', 50)->nullable();
            $table->unsignedInteger('discount_cents')->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex(['customer_email']);
            $table->dropColumn([
                'customer_email',
                'subtotal_cents',
                'discount_code',
                'discount_cents',
            ]);
        });
    }
};
