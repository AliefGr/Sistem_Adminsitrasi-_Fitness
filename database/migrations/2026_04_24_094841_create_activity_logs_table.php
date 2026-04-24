<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name');           // snapshot nama saat log dibuat
            $table->string('user_role');           // snapshot role saat log dibuat
            $table->string('action');              // create | update | delete | login | logout | other
            $table->string('module');              // member | kasir | payment | plan | user | report
            $table->string('description');         // ringkasan aksi yang mudah dibaca
            $table->string('subject_type')->nullable();  // App\Models\Member
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->json('properties')->nullable(); // {"before": {...}, "after": {...}}
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamp('created_at')->useCurrent();

            // Indexes untuk performa query filter
            $table->index(['user_id', 'created_at']);
            $table->index(['action', 'module']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};
