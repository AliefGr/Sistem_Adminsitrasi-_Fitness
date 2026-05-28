<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('member_checkins', function (Blueprint $table) {
            $table->foreignId('workout_schedule_id')
                ->nullable()
                ->constrained('workout_schedules')
                ->nullOnDelete()
                ->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('member_checkins', function (Blueprint $table) {
            $table->dropForeign(['workout_schedule_id']);
            $table->dropColumn('workout_schedule_id');
        });
    }
};
