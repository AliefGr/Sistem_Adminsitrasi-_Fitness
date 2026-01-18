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
        //
        Schema::table('renewal_transactions', function (Blueprint $table) {
        // Add new columns
        // $table->decimal('subtotal', 10, 2)->default(0)->after('amount');
        // $table->decimal('discount', 10, 2)->default(0)->after('subtotal');
        $table->string('midtrans_order_id')->nullable()->after('notes');
        $table->text('midtrans_snap_token')->nullable()->after('midtrans_order_id');
        $table->string('midtrans_payment_type')->nullable()->after('midtrans_snap_token');
        $table->string('midtrans_transaction_id')->nullable()->after('midtrans_payment_type');
        $table->json('midtrans_response')->nullable()->after('midtrans_transaction_id');
        $table->timestamp('paid_at')->nullable()->after('midtrans_response');
        
        // Update existing columns
        $table->string('status')->default('pending')->change();
        $table->decimal('amount', 10, 2)->default(0)->change();
    });
    
    Schema::table('invoices', function (Blueprint $table) {
        $table->decimal('discount', 10, 2)->default(0)->after('subtotal');
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
