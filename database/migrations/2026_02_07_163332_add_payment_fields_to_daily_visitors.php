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
        Schema::table('daily_visitors', function (Blueprint $table) {
            //
             $table->string('payment_status')->default('pending')->after('price');
            $table->unsignedBigInteger('transaction_id')->nullable()->after('payment_status');
            $table->boolean('is_active')->default(false)->after('transaction_id');
            $table->timestamp('active_until')->nullable()->after('is_active');

            $table->foreign('transaction_id')
                ->references('id')
                ->on('transactions')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('daily_visitors', function (Blueprint $table) {
            //
            $table->dropForeign(['transaction_id']);
            $table->dropColumn([
                'payment_status',
                'transaction_id',
                'is_active',
                'active_until'
            ]);

        });
    }
};
