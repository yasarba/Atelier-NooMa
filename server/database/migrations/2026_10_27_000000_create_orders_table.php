<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique(); // this one goes in the url, never the plain id
            $table->string('mollie_payment_id')->nullable()->index();
            $table->string('status')->default('open'); // open, paid, failed, canceled, expired, amount_mismatch
            $table->json('config');
            $table->unsignedInteger('amount_cents');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
