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
        'payment_reference',
        'receipt_number',
        'check_in_time',
        'staff_id'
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

    // Price berdasarkan tipe visitor
    public static function getPrice($type)
    {
        return match($type) {
            'pelajar' => 10000,
            'umum' => 15000,
            default => 15000,
        };
    }

    // Scope untuk hari ini
    public function scopeToday($query)
    {
        return $query->whereDate('check_in_time', today());
    }

    // Scope untuk bulan ini
    public function scopeThisMonth($query)
    {
        return $query->whereMonth('check_in_time', now()->month)
                    ->whereYear('check_in_time', now()->year);
    }

    // Generate receipt number
    public static function generateReceiptNumber()
    {
        $date = date('Ymd');
        $random = str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        return "DV-{$date}-{$random}";
    }

    // Hitung total revenue
    public static function getTodayRevenue()
    {
        return self::today()->sum('price');
    }

    // Hitung jumlah pengunjung hari ini
    public static function getTodayCount()
    {
        return self::today()->count();
    }

    //
}
