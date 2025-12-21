<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
    //  */
    //    Schema::create('email_templates', function (Blueprint $table) {
    //         $table->id();
    //         $table->string('name');
    //         $table->string('slug')->unique();
    //         $table->string('subject');
    //         $table->text('body');
    //         $table->json('variables');
    //         $table->boolean('is_active')->default(true);
    //         $table->timestamps();
    //     });
    public function up(): void
    {
        Schema::table('email_templates', function (Blueprint $table) {
            // $table->string('name'); // e.g., "Renewal Reminder - 7 Days"
            // $table->string('slug')->unique(); // e.g., "renewal_reminder_7"
            // $table->string('subject'); // Email subject with variables: {member_name}, {expiry_date}
            // $table->text('body'); // HTML content
            // $table->json('variables')->nullable(); // Available variables: ["member_name", "expiry_date", ...]
            // $table->string('type')->default('system'); // system, custom, promotional
            // $table->boolean('is_active')->default(true);
            // $table->boolean('is_system')->default(false); // System templates can't be deleted
            // $table->foreignId('created_by')->nullable()->constrained('users');
            // $table->foreignId('updated_by')->nullable()->constrained('users');
            // $table->timestamps();
            $table->softDeletes();
            $table->index(['slug', 'type', 'is_active']);
        });
        
        Schema::create('email_template_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('email_template_id')->constrained()->cascadeOnDelete();
            $table->integer('version')->default(1);
            $table->string('subject');
            $table->text('body');
            $table->json('variables')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->text('change_note')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_template_versions');
        Schema::dropIfExists('email_templates');
    }
};
