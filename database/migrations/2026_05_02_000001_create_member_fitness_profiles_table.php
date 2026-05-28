<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member_fitness_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('tujuan', ['turun_bb', 'naik_otot', 'jaga_kebugaran']);
            $table->enum('level', ['pemula', 'menengah', 'mahir']);
            $table->integer('usia');
            $table->decimal('berat_badan', 5, 2); // dalam kg
            $table->decimal('tinggi_badan', 5, 2); // dalam cm
            $table->integer('hari_tersedia'); // 2-5 hari per minggu
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_fitness_profiles');
    }
};
