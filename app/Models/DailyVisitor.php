<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyVisitor extends Model
{
    use HasFactory;

    protected $fillable = [
        'visitor_name',
        'visitor_type',
        'price',
        'payment_method',
        'receipt_number',
        'check_in_time',
        'staff_id',
        'status',
    ];

    protected $casts = [
        'check_in_time' => 'datetime',
        'price' => 'decimal:2'
    ];

    // Relasi dengan staff
    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    // Relasi ke transaction
    public function transaction()
    {
        return $this->morphOne(Transaction::class, 'payable');
    }

    // Scope untuk hari ini
    public function scopeToday($query)
    {
        return $query->whereDate('check_in_time', today());
    }

    // Generate receipt number
    public static function generateReceiptNumber()
    {
        $date = date('Ymd');
        $random = str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        return "DV-{$date}-{$random}";
    }
}

