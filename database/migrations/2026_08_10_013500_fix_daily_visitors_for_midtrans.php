<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Masalah 1: visitor_type ENUM ['pelajar','umum'] terlalu kaku — 
     *            controller menyimpan $plan->name yang bisa berisi string bebas.
     *            Solusi: ubah ke string(100).
     *
     * Masalah 2: payment_method ENUM tidak termasuk 'midtrans'.
     *            Solusi: tambah 'midtrans' ke ENUM.
     */
    public function up(): void
    {
        // Ubah visitor_type dari ENUM ke string agar bisa menyimpan nama plan apapun
        DB::statement("ALTER TABLE `daily_visitors` MODIFY `visitor_type` VARCHAR(100) NOT NULL");

        // Tambah 'midtrans' ke ENUM payment_method
        DB::statement("ALTER TABLE `daily_visitors` MODIFY `payment_method` ENUM('cash','qris','debit','midtrans') NOT NULL DEFAULT 'cash'");

        // Tambah kolom status jika belum ada
        Schema::table('daily_visitors', function (Blueprint $table) {
            if (!Schema::hasColumn('daily_visitors', 'status')) {
                $table->string('status')->default('completed')->after('payment_method');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Kembalikan visitor_type ke ENUM (data yang tidak sesuai akan ter-truncate)
        DB::statement("ALTER TABLE `daily_visitors` MODIFY `visitor_type` ENUM('pelajar','umum') NOT NULL");

        // Hapus 'midtrans' dari ENUM
        DB::statement("ALTER TABLE `daily_visitors` MODIFY `payment_method` ENUM('cash','qris','debit') NOT NULL DEFAULT 'cash'");
    }
};
