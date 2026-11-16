<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('customer_name')->nullable();
            $table->string('customer_email')->nullable();
            $table->string('customer_street')->nullable();
            $table->string('customer_postcode')->nullable();
            $table->string('customer_city')->nullable();
            $table->string('customer_country', 2)->nullable();
            // snapshot of what was charged
            $table->string('description')->nullable();
            $table->json('price_lines')->nullable();
            // only when paid so no gaps
            $table->unsignedInteger('invoice_number')->nullable()->unique();
            $table->timestamp('invoice_sent_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique(['invoice_number']);
            $table->dropColumn([
                'customer_name', 'customer_email', 'customer_street', 'customer_postcode', 'customer_city',
                'customer_country', 'description', 'price_lines', 'invoice_number', 'invoice_sent_at',
            ]);
        });
    }
};
