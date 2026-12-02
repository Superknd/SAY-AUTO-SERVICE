<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('category');
            $table->string('brand');
            $table->string('model')->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->unsignedBigInteger('price');
            $table->string('currency', 8)->default('FCFA');
            $table->text('description');
            $table->json('images');
            $table->json('tags');
            $table->string('availability', 20)->default('available');
            $table->boolean('featured')->default(false);
            $table->json('specifications')->nullable();
            $table->timestamp('published_at')->useCurrent();
            $table->timestamps();

            $table->index(['availability', 'published_at']);
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
