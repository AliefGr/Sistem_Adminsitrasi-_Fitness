<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exercises', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('kategori'); // Chest, Back, Legs, Shoulders, Arms, Core, Cardio
            $table->string('otot_target');
            $table->enum('tipe', ['strength', 'cardio', 'flexibility', 'hiit']);
            $table->enum('level_kesulitan', ['pemula', 'menengah', 'mahir']);
            $table->text('instruksi')->nullable();
            $table->string('gambar')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('kategori');
            $table->index('tipe');
            $table->index('level_kesulitan');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exercises');
    }
};
