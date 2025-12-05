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
            $table->timestamp('last_reminder_sent')->nullable()->after('status');
            $table->integer('reminder_count')->default(0)->after('last_reminder_sent');
            $table->timestamp('last_email_sent')->nullable()->after('reminder_count');
            $table->boolean('renewal_notified_7d')->default(false)->after('last_email_sent');
            $table->boolean('renewal_notified_3d')->default(false)->after('renewal_notified_7d');
            $table->boolean('renewal_notified_1d')->default(false)->after('renewal_notified_3d');
            $table->boolean('expiry_notified')->default(false)->after('renewal_notified_1d');
        });
    }

    /**
     * Reverse the migrations.
     */
   public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropColumn([
                'last_reminder_sent',
                'reminder_count',
                'last_email_sent',
                'renewal_notified_7d',
                'renewal_notified_3d',
                'renewal_notified_1d',
                'expiry_notified'
            ]);
        });
    }
};
