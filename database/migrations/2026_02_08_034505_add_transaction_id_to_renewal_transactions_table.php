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
        Schema::table('renewal_transactions', function (Blueprint $table) {
            //
            // ✅ Tambah kolom transaction_id
            $table->unsignedBigInteger('transaction_id')->nullable()->after('id');
            
            // ✅ Tambah foreign key (optional tapi recommended)
            $table->foreign('transaction_id')
                  ->references('id')
                  ->on('transactions')
                  ->onDelete('set null');
                  
            // ✅ Tambah index untuk performa
            $table->index('transaction_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('renewal_transactions', function (Blueprint $table) {
            //
             $table->dropForeign(['transaction_id']);
            $table->dropColumn('transaction_id');
        });
    }
};
