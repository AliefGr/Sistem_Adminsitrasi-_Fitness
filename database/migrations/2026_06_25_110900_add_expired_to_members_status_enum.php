<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tambahkan 'expired' ke ENUM status di tabel members.
     */
    public function up(): void
    {
        // Untuk MySQL, ALTER COLUMN ENUM harus mencantumkan semua nilai
        DB::statement("ALTER TABLE `members` MODIFY COLUMN `status` ENUM('active', 'inactive', 'suspended', 'pending', 'expired') NOT NULL DEFAULT 'active'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Rollback: hapus 'expired' dari enum
        // CATATAN: data dengan status 'expired' akan hilang jika rollback
        DB::statement("ALTER TABLE `members` MODIFY COLUMN `status` ENUM('active', 'inactive', 'suspended', 'pending') NOT NULL DEFAULT 'active'");
    }
};
