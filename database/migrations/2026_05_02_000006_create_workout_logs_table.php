<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workout_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained()->cascadeOnDelete();
            $table->foreignId('workout_schedule_id')->constrained()->cascadeOnDelete();
            $table->enum('hari', ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu']);
            $table->date('tanggal');
            $table->enum('status', ['selesai', 'dilewati'])->default('selesai');
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->index(['member_id', 'tanggal']);
            $table->index(['workout_schedule_id', 'hari']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workout_logs');
    }
};
