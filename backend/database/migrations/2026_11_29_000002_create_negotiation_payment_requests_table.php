<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('negotiation_payment_requests', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('negotiation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('amount');
            $table->string('status', 32)->default('pending');
            $table->timestamps();
            $table->index(['negotiation_id', 'status']);
        });

        Schema::table('negotiation_messages', function (Blueprint $table): void {
            $table->foreignId('payment_request_id')
                ->nullable()
                ->constrained('negotiation_payment_requests')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('negotiation_messages', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('payment_request_id');
        });

        Schema::dropIfExists('negotiation_payment_requests');
    }
};
