<?php

namespace App\Models;

// use BaconQrCode\Encoder\QrCode;

use BaconQrCode\Encoder\QrCode;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    use HasFactory;
    //
     protected $fillable = [
        'member_code', 
        'name', 'email', 'phone',  'gender',
        'address', 'join_date', 'membership_expiry', 'status', 'member_type',
        'photo', 
        'card_number', 'qr_code', 
        'membership_plan_id', 
    ];

    protected $casts = [
        // 'birth_date' => 'date',
        'join_date' => 'date',
        'membership_expiry' => 'date',
    ];

      // Relationships
    public function membershipPlan()
    {
        return $this->belongsTo(MembershipPlan::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // public function trainer()
    // {
    //     return $this->belongsTo(User::class, 'trainer_id');
    // }

    // public function payments()
    // {
    //     return $this->hasMany(Payment::class);
    // }

    // public function attendances()
    // {
    //     return $this->hasMany(Attendance::class);
    // }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active')
                    ->where('membership_expiry', '>=', now());
    }

    public function scopeExpired($query)
    {
        return $query->where('membership_expiry', '<', now());
    }

    // Methods
    public function isActive()
    {
        return $this->status === 'active' && $this->membership_expiry >= now();
    }

    public function daysUntilExpiry()
    {
        return now()->diffInDays($this->membership_expiry, false);
    }

    public function generateMemberCode()
    {
        $prefix = 'FIT';
        $year = date('y');
        $month = date('m');
        
        do {
            $random = str_pad(mt_rand(1, 999), 3, '0', STR_PAD_LEFT);
            $code = $prefix . $year . $month . $random;
        } while (self::where('member_code', $code)->exists());
        
        return $code;
    }

    public function generateCardNumber()
    {
        $prefix = 'FIT';
        $year = date('y');
        $month = date('m');
        
        do {
            $random = str_pad(mt_rand(1, 999), 3, '0', STR_PAD_LEFT);
            $cardNumber = $prefix . $year . $month . $random;
        } while (self::where('card_number', $cardNumber)->exists());
        
        return $cardNumber;
    }
    
    public function generateQRCode()
    {
        do {
            $qrCode = 'FIT' . uniqid();
        } while (self::where('qr_code', $qrCode)->exists());
        
        return $qrCode;
    }
    
    public function getQRCodeImage()
    {
        // Generate QR code dengan data member
        $qrData = json_encode([
            'member_id' => $this->id,
            'member_code' => $this->member_code,
            'name' => $this->name,
        ]);
        
        // Simpan QR code ke storage
        $qrPath = "qrcodes/member-{$this->id}.png";
        QrCode::format('png')
              ->size(200)
              ->generate($qrData, storage_path("app/public/{$qrPath}"));
              
        return $qrPath;
    }
    

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($member) {
            if (!$member->card_number) {
                $member->card_number = $member->generateCardNumber();
            }
            if (!$member->qr_code) {
                $member->qr_code = $member->generateQRCode();
            }
        });
        
        static::created(function ($member) {
            // Generate QR code setelah member dibuat
            $member->getQRCodeImage();
        });
    }
}
