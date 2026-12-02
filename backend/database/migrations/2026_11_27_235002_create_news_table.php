<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('news', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('cover_image');
            $table->text('description');
            $table->longText('content')->nullable();
            $table->string('category', 40);
            $table->timestamp('published_at')->useCurrent();
            $table->string('video_url')->nullable();
            $table->string('video_type', 20)->nullable();
            $table->string('external_link')->nullable();
            $table->boolean('is_external')->default(false);
            $table->timestamps();

            $table->index(['category', 'published_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('news');
    }
};
