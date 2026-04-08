<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RenewalTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'member_id',
        'membership_plan_id',
        'staff_id',
        'start_date',
        'end_date',
        'amount',
        'subtotal',
        'discount',
        'payment_method',
        'status',
        'invoice_number',
        'notes',
        'midtrans_order_id',
        'midtrans_snap_token',
        'midtrans_payment_type',
        'midtrans_transaction_id',
        'midtrans_response',
        'paid_at',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'amount' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'discount' => 'decimal:2',
        'midtrans_response' => 'array',
        'paid_at' => 'datetime',
    ];

    protected $appends = [
        'formatted_amount',
        'formatted_subtotal',
        'formatted_discount',
    ];

    public function member()
    {
        return $this->belongsTo(Member::class);
    }

    public function plan()
    {
        return $this->belongsTo(MembershipPlan::class, 'membership_plan_id');
    }

    

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function invoice()
    {
        return $this->hasOne(Invoice::class, 'renewal_transaction_id');
    }

    public function getFormattedAmountAttribute()
    {
        return 'Rp ' . number_format($this->amount, 0, ',', '.');
    }

    public function getFormattedSubtotalAttribute()
    {
        return 'Rp ' . number_format($this->subtotal, 0, ',', '.');
    }

    public function getFormattedDiscountAttribute()
    {
        return 'Rp ' . number_format($this->discount, 0, ',', '.');
    }

    public function getDurationAttribute()
    {
        $days = $this->end_date->diffInDays($this->start_date);
        
        if ($days >= 365) {
            $years = floor($days / 365);
            return $years . ' Tahun';
        } elseif ($days >= 30) {
            $months = floor($days / 30);
            return $months . ' Bulan';
        } elseif ($days >= 7) {
            $weeks = floor($days / 7);
            return $weeks . ' Minggu';
        } else {
            return $days . ' Hari';
        }
    }
    
    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }

}
