<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Patch: Jadikan jumlah_rep nullable di schedule_details
     * karena exercise berbasis durasi (cardio/HIIT) tidak memiliki rep.
     */
    public function up(): void
    {
        Schema::table('schedule_details', function (Blueprint $table) {
            $table->integer('jumlah_rep')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('schedule_details', function (Blueprint $table) {
            // Kembalikan ke not null dengan default 12
            // (hati-hati: data yang sudah null akan error)
            $table->integer('jumlah_rep')->default(12)->change();
        });
    }
};
