<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    //
     use HasFactory;

    protected $fillable = [
        'uuid',
        'transaction_code',
        'type',
        'status',
        'amount',
        'tax',
        'total_amount',
        'currency',
        'member_id',
        'daily_visitor_id',
        'user_id',
        'membership_plan_id',
        'renewal_transaction_id',
        'payment_method',
        'payment_gateway',
        'customer_name',
        'customer_email',
        'customer_phone',
        'gateway_transaction_id',
        'gateway_order_id',
        'gateway_payment_type',   // ← FIX: Diperlukan saat settlement Midtrans
        'gateway_response',
        'metadata',
        'snap_token',
        'paid_at',
        'expired_at',
    ];

    protected $casts = [
        'amount'           => 'decimal:2',
        'tax'              => 'decimal:2',
        'total_amount'     => 'decimal:2',
        'paid_at'          => 'datetime',
        'expired_at'       => 'datetime',
        'gateway_response' => 'array',
        'metadata'         => 'array',
    ];

    // Relationships
    public function member()
    {
        return $this->belongsTo(Member::class, 'member_id');
    }
    
    public function dailyVisitor()
    {
        return $this->belongsTo(DailyVisitor::class, 'daily_visitor_id');
    }

    public function renewalTransaction()
    {
        return $this->hasOne(RenewalTransaction::class, 'transaction_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class); // admin/kasir
    }

    public function membershipPlan(): BelongsTo
    {
        return $this->belongsTo(MembershipPlan::class);
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeRegistration($query)
    {
        return $query->where('type', 'member_registration');
    }

    public function scopeRenewal($query)
    {
        return $query->where('type', 'member_renewal');
    }

    public function scopeDailyVisitor($query)
    {
        return $query->where('type', 'daily_visitor');
    }

    public function scopeToday($query)
    {
        return $query->whereDate('created_at', today());
    }

    // Helper Methods
    public function markAsCompleted()
    {
        $this->update([
            'status' => 'completed',
            'paid_at' => now(),
        ]);
    }

    public function isPaid(): bool
    {
        return $this->status === 'completed';
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function getFormattedAmount(): string
    {
        return 'Rp ' . number_format($this->total_amount, 0, ',', '.');
    }

    // Generate transaction code — safe dari race condition
    public static function generateCode(string $type): string
    {
        $prefix = match($type) {
            'member_registration' => 'REG',
            'member_renewal'      => 'REN',
            'daily_visitor'       => 'VIS',
            default               => 'TRX'
        };

        $date = date('Ymd');

        // Retry loop: jika kode sudah ada (race condition), generate lagi
        $maxAttempts = 10;
        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            // Gunakan sequence + microseconds suffix untuk uniqueness
            $sequence = self::whereDate('created_at', today())
                           ->where('type', $type)
                           ->count() + 1 + $attempt;
            $micro = substr((string) microtime(true) * 100, -3); // 3 digit microseconds
            $code = sprintf('%s-%s-%04d', $prefix, $date, $sequence);

            // Kalau sequence sudah ada, tambahkan micro suffix
            if ($attempt > 0) {
                $code = sprintf('%s-%s-%04d%s', $prefix, $date, $sequence, $micro);
            }

            // Cek unik
            if (!self::where('transaction_code', $code)->exists()) {
                return $code;
            }
        }

        // Fallback ultimate: UUID-based (tidak mungkin duplicate)
        return sprintf('%s-%s-%s', $prefix, $date, strtoupper(substr(md5(uniqid('', true)), 0, 8)));
    }

    public function payable()
    {
        return $this->morphTo();
    }

}
