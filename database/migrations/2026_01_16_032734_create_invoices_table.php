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
        Schema::create('invoices', function (Blueprint $table) {
             $table->id();
        $table->string('invoice_number')->unique();
        $table->foreignId('renewal_transaction_id')->nullable()->constrained()->onDelete('set null');
        $table->foreignId('member_id')->constrained()->onDelete('cascade');
        $table->json('items'); // JSON array of invoice items
        $table->decimal('subtotal', 10, 2);
        $table->decimal('tax', 10, 2)->default(0);
        $table->decimal('total', 10, 2);
        $table->string('status')->default('draft'); // draft, sent, paid, cancelled, overdue
        $table->date('due_date');
        $table->timestamp('paid_at')->nullable();
        $table->text('notes')->nullable();
        $table->timestamps();
        
        $table->index(['member_id', 'status']);
        $table->index('invoice_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
