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
        //
          Schema::table('members', function (Blueprint $table) {
            $table->enum('status', [
                'active', 
                'inactive', 
                'suspended', 
                'pending'  // ← TAMBAH
            ])->default('active')->change();
        });
        
        // 2. Tambah kolom user_id jika belum ada
        if (!Schema::hasColumn('members', 'user_id')) {
            Schema::table('members', function (Blueprint $table) {
                $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            });
        }

        if (!Schema::hasColumn('members', 'registration_transaction_id')) {
            Schema::table('members', function (Blueprint $table) {
                $table->foreignId('registration_transaction_id')
                      ->nullable()
                      ->constrained('transactions')
                      ->onDelete('set null');
            });
        }

         // 4. Tambah kolom payment_status untuk lebih jelas
        if (!Schema::hasColumn('members', 'payment_status')) {
            Schema::table('members', function (Blueprint $table) {
                $table->enum('payment_status', ['pending', 'paid', 'failed', 'expired'])
                      ->nullable()
                      ->after('status');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
