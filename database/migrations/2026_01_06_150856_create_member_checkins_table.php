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
        Schema::create('member_checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained('members')->cascadeOnDelete();
            $table->foreignId('staff_id')->constrained('users')->cascadeOnDelete();
            $table->string('check_in_method'); // 'scan', 'manual', 'qr'
            $table->string('card_number')->nullable(); // Simpan card number yang discan
            $table->timestamp('check_in_time')->useCurrent();
            $table->text('notes')->nullable();
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['member_id', 'check_in_time']);
            $table->index(['card_number', 'check_in_time']);
            $table->index(['staff_id', 'check_in_time']);
        });
        
        // ✅ TAMBAH column last_checkin ke members table
        if (!Schema::hasColumn('members', 'last_checkin')) {
            Schema::table('members', function (Blueprint $table) {
                $table->timestamp('last_checkin')->nullable()->after('membership_expiry');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('member_checkins');
    }
};
