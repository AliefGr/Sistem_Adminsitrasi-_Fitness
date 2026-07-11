<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambah kolom yang dibutuhkan tapi belum ada di tabel transactions:
     * - customer_name, customer_email, customer_phone: info pelanggan untuk Midtrans
     * - renewal_transaction_id: link ke tabel renewal_transactions
     * - metadata: JSON tambahan (e.g. renewal_months, old/new expiry dates)
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            if (!Schema::hasColumn('transactions', 'customer_name')) {
                $table->string('customer_name')->nullable()->after('payment_gateway');
            }
            if (!Schema::hasColumn('transactions', 'customer_email')) {
                $table->string('customer_email')->nullable()->after('customer_name');
            }
            if (!Schema::hasColumn('transactions', 'customer_phone')) {
                $table->string('customer_phone')->nullable()->after('customer_email');
            }
            if (!Schema::hasColumn('transactions', 'renewal_transaction_id')) {
                $table->unsignedBigInteger('renewal_transaction_id')->nullable()->after('membership_plan_id');
            }
            if (!Schema::hasColumn('transactions', 'metadata')) {
                $table->json('metadata')->nullable()->after('gateway_response');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $cols = ['customer_name', 'customer_email', 'customer_phone', 'renewal_transaction_id', 'metadata'];
            foreach ($cols as $col) {
                if (Schema::hasColumn('transactions', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
