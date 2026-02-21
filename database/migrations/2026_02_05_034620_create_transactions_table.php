<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
             $table->uuid('uuid')->unique();
            
            // Transaction Info
            $table->string('transaction_code')->unique(); // TRX-20250125-001
            $table->enum('type', [
                'member_registration',
                'member_renewal', 
                'daily_visitor',
                'product_sale',
                'other'
            ]);
            $table->enum('status', ['pending', 'completed', 'failed', 'cancelled'])->default('pending');
            
            // Financial Info
            $table->decimal('amount', 12, 2);
            $table->decimal('tax', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2);
            $table->string('currency')->default('IDR');
            
            // Relationships
            $table->foreignId('member_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('daily_visitor_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null'); // admin/kasir
            $table->foreignId('membership_plan_id')->nullable()->constrained()->onDelete('set null');
            
            // Payment Gateway
            $table->string('payment_method')->nullable(); // midtrans, cash, qris, transfer
            $table->string('payment_gateway')->nullable(); // midtrans, xendit, dll
            $table->string('gateway_transaction_id')->nullable();
            $table->string('gateway_order_id')->nullable();
            $table->text('gateway_response')->nullable();
            $table->string('snap_token')->nullable();
            
            // Timestamps
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expired_at')->nullable();
            $table->timestamps();
            
            // Indexes
            $table->index(['member_id', 'type']);
            $table->index(['status', 'created_at']);
            $table->index('transaction_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
