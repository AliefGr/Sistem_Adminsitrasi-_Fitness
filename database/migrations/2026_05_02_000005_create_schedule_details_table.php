<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedule_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workout_schedule_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercise_id')->constrained()->cascadeOnDelete();
            $table->enum('hari', ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu']);
            $table->integer('urutan')->default(1);
            $table->integer('jumlah_set')->default(3);
            $table->integer('jumlah_rep')->nullable();  // null untuk cardio/HIIT (pakai durasi_detik)
            $table->integer('durasi_detik')->nullable(); // untuk cardio/HIIT
            $table->integer('istirahat_detik')->default(60);
            $table->timestamps();

            $table->index(['workout_schedule_id', 'hari']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedule_details');
    }
};
