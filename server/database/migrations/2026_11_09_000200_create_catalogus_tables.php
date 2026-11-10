<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// what every version of the site has in data/sofa.ts. the key is the id the site uses, renders and links hang on it
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fabrics', function (Blueprint $table) {
            $table->id();
            $table->string('key', 30)->unique();
            $table->string('number', 5);
            $table->json('name');
            $table->json('fabric');
            $table->decimal('factor', 4, 2)->default(1);
            $table->string('texture', 20);
            $table->json('care');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('colors', function (Blueprint $table) {
            $table->id();
            $table->string('key', 30)->unique();
            $table->json('name');
            $table->string('hex', 7);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        // seats, ends, the base frame and the stool, with their price and width
        Schema::create('modules', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 10);
            $table->string('code', 10);
            $table->json('name');
            $table->integer('price_cents');
            $table->unsignedInteger('width_cm')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->unique(['kind', 'code']);
        });

        Schema::create('rental_prices', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('months')->unique();
            $table->decimal('share', 6, 4);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['rental_prices', 'modules', 'colors', 'fabrics'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
