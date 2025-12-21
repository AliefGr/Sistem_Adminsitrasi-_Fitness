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
        Schema::table('members', function (Blueprint $table) {
            //
                // Pastikan field ini ada
            // $table->string('member_code')->unique()->nullable()->after('id');
            // $table->string('card_number')->unique()->nullable()->after('member_code');
            $table->string('qr_code_path')->nullable()->after('card_number');
            $table->foreignId('user_id')->nullable()->constrained()->after('membership_plan_id');
            $table->date('birth_date')->nullable()->after('gender');
            $table->string('emergency_contact')->nullable()->after('phone');
            $table->timestamp('card_printed_at')->nullable()->after('status');
            
            // Index untuk pencarian cepat
            // $table->index('member_code');
            // $table->index('card_number');
            $table->index(['status', 'membership_expiry']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            //
        });
    }
};
