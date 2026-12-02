<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->string('payment_status', 20)->default('unpaid');
            $table->timestamp('paid_at')->nullable();
            $table->string('receipt_reference')->nullable()->unique();
            $table->foreignId('payment_confirmed_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('negotiation_messages', function (Blueprint $table): void {
            $table->foreignId('payment_receipt_order_id')->nullable()->constrained('orders')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('negotiation_messages', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('payment_receipt_order_id');
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('payment_confirmed_by');
            $table->dropUnique(['receipt_reference']);
            $table->dropColumn(['payment_status', 'paid_at', 'receipt_reference']);
        });
    }
};
