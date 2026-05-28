<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fc_rules', function (Blueprint $table) {
            $table->id();
            $table->string('kode_rule', 10)->unique(); // R01–R22
            $table->enum('tujuan', ['turun_bb', 'naik_otot', 'jaga_kebugaran']);
            $table->enum('level', ['pemula', 'menengah', 'mahir', 'semua']);
            $table->integer('hari_min');
            $table->integer('hari_max');
            $table->string('nama_program');
            $table->text('deskripsi')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['tujuan', 'level']);
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fc_rules');
    }
};
