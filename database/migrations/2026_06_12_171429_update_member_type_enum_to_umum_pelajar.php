<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Mengubah enum member_type dari ['member', 'non_member'] → string ['umum', 'pelajar']
     */
    public function up(): void
    {
        // 1. Ubah kolom dari ENUM ke VARCHAR dulu (agar bisa update value)
        DB::statement("ALTER TABLE `members` MODIFY `member_type` VARCHAR(20) NOT NULL DEFAULT 'umum'");

        // 2. Migrasi data existing ke value baru
        DB::table('members')->where('member_type', 'member')->update(['member_type' => 'umum']);
        DB::table('members')->where('member_type', 'non_member')->update(['member_type' => 'umum']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Kembalikan semua value ke 'member'
        DB::table('members')->whereNotIn('member_type', ['member', 'non_member'])->update(['member_type' => 'member']);

        // Kembalikan ke ENUM
        DB::statement("ALTER TABLE `members` MODIFY `member_type` ENUM('member', 'non_member') NOT NULL DEFAULT 'member'");
    }
};
