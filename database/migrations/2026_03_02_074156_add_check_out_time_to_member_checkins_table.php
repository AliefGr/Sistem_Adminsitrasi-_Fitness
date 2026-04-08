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
       Schema::table('member_checkins', function (Blueprint $table) { $table->timestamp('check_out_time')->nullable(); });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('member_checkins', function (Blueprint $table) {
            //
        });
    }
};
