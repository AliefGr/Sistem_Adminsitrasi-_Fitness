<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Menambahkan kolom registration_transaction_id ke tabel members.
     * Kolom ini menghubungkan member ke transaksi registrasi awalnya.
     * Menggunakan hasColumn() agar idempotent (tidak error jika kolom sudah ada).
     */
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            if (!Schema::hasColumn('members', 'registration_transaction_id')) {
                // FK nullable ke tabel transactions (transaksi registrasi awal)
                $table->unsignedBigInteger('registration_transaction_id')->nullable()->after('user_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            if (Schema::hasColumn('members', 'registration_transaction_id')) {
                $table->dropColumn('registration_transaction_id');
            }
        });
    }
};
