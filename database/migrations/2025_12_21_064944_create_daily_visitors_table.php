<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('daily_visitors', function (Blueprint $table) {
             $table->id();
            $table->string('visitor_name');
            $table->enum('visitor_type', ['pelajar', 'umum']);
            $table->decimal('price', 10, 2);
            $table->enum('payment_method', ['cash', 'qris', 'debit'])->default('cash');
            $table->string('payment_reference')->nullable(); // untuk QRIS/debit reference
            $table->string('receipt_number')->unique();
            $table->dateTime('check_in_time')->default(now());
            $table->foreignId('staff_id')->constrained('users')->onDelete('cascade');
            $table->timestamps();
            
            // Index untuk pencarian cepat
            $table->index('visitor_name');
            $table->index('check_in_time');
            $table->index('receipt_number');
            $table->index(['check_in_time', 'visitor_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_visitors');
    }
};
