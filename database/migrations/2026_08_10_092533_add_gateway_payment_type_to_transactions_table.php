<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambah kolom gateway_payment_type yang diperlukan saat Midtrans settlement.
     * Kolom ini menyimpan tipe pembayaran dari Midtrans (qris, credit_card, bank_transfer, dll).
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            if (!Schema::hasColumn('transactions', 'gateway_payment_type')) {
                $table->string('gateway_payment_type', 100)->nullable()->after('payment_gateway')
                    ->comment('Midtrans payment type: qris, credit_card, bank_transfer, echannel, dll');
            }
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            if (Schema::hasColumn('transactions', 'gateway_payment_type')) {
                $table->dropColumn('gateway_payment_type');
            }
        });
    }
};
