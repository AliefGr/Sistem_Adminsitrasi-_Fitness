<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Endroid\QrCode\Color\Color;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel;
use Endroid\QrCode\RoundBlockSizeMode;
use Endroid\QrCode\Builder\Builder;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class Member extends Model
{
    use HasFactory;

    protected $fillable = [
        'member_code', // DITAMBAHKAN
        'name',
        'email',
        'phone',
        'gender',
        'address',
        'join_date',
        'membership_expiry',
        'status',
        'member_type',
        'photo',
        'card_number', // DITAMBAHKAN (jika mau pakai)
        'qr_code_path', // DITAMBAHKAN untuk path QR code
        'membership_plan_id',
        'payment_status', // DITAMBAHKAN
        'user_id', // DITAMBAHKAN jika terkait dengan user account
        'birth_date', // DITAMBAHKAN jika perlu
        'emergency_contact', // DITAMBAHKAN opsional
        'card_printed_at', // DITAMBAHKAN untuk tracking
        'last_checkin',
    ];

    protected $casts = [
        'birth_date'       => 'date',
        'date_of_birth'    => 'date',
        'join_date'        => 'date',
        'membership_expiry'=> 'datetime',
        'card_printed_at'  => 'datetime',
        'last_checkin'     => 'datetime',
    ];

    /**
     * Accessors yang otomatis disertakan saat serialisasi (toArray/toJson/Inertia)
     */
    protected $appends = ['photo_url', 'qr_code_url', 'has_photo'];


    // Relationships
    public function membershipPlan()
    {
        return $this->belongsTo(MembershipPlan::class);
    }

    // Relasi dengan user account (jika ada)
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // ✅ Relationship ke Transactions
    public function transactions()
    {
        return $this->hasMany(Transaction::class, 'member_id');
    }

    // ✅ TAMBAH INI: Relationship ke MemberCheckin
    public function checkins()
    {
        return $this->hasMany(MemberCheckin::class);
    }

    // Workout / Forward Chaining relationships
    public function fitnessProfile()
    {
        return $this->hasOne(MemberFitnessProfile::class);
    }

    public function workoutSchedules()
    {
        return $this->hasMany(WorkoutSchedule::class);
    }

    public function activeWorkoutSchedule()
    {
        return $this->hasOne(WorkoutSchedule::class)->where('status', 'aktif')->latest();
    }

    public function workoutLogs()
    {
        return $this->hasMany(WorkoutLog::class);
    }

    public function canCheckIn(): bool
    {
        return $this->isActive() && !$this->isExpired();
    }

    public function hasCheckedInToday(): bool
    {
        return MemberCheckin::where('member_id', $this->id)
            ->whereDate('check_in_time', today())
            ->exists();
    }

    // public function todayCheckInCount(): int
    // {
    //     return MemberCheckin::where('member_id', $this->id)
    //         ->whereDate('check_in_time', today())
    //         ->count();
    // }

    // public function lastCheckinToday()
    // {
    //     return MemberCheckin::where('member_id', $this->id)
    //         ->whereDate('check_in_time', today())
    //         ->latest('check_in_time')
    //         ->first();
    // }

    // ✅ Helper: get human-readable status with badge class
    public function getDisplayStatus(): array
    {
        if ($this->status === 'pending') {
            return [
                'label'  => 'Menunggu Pembayaran',
                'badge'  => 'bg-yellow-100 text-yellow-800 border border-yellow-300',
                'color'  => 'yellow',
                'status' => 'pending',
            ];
        }

        if ($this->status === 'suspended') {
            return [
                'label'  => 'Diblokir',
                'badge'  => 'bg-red-100 text-red-800 border border-red-300',
                'color'  => 'red',
                'status' => 'suspended',
            ];
        }

        if ($this->isExpired()) {
            return [
                'label'  => 'Expired',
                'badge'  => 'bg-orange-100 text-orange-800 border border-orange-300',
                'color'  => 'orange',
                'status' => 'expired',
            ];
        }

        if ($this->isActive()) {
            return [
                'label'  => 'Aktif',
                'badge'  => 'bg-green-100 text-green-800 border border-green-300',
                'color'  => 'green',
                'status' => 'active',
            ];
        }

        // Fallback: inactive
        return [
            'label'  => 'Tidak Aktif',
            'badge'  => 'bg-gray-100 text-gray-700 border border-gray-300',
            'color'  => 'gray',
            'status' => $this->status,
        ];
    }

    // ✅ TAMBAH Method untuk Inertia props
    public function toInertiaArray(): array
    {
        $displayStatus = $this->getDisplayStatus();

        return [
            'id'                          => $this->id,
            'member_code'                 => $this->member_code,
            'name'                        => $this->name,
            'email'                       => $this->email,
            'phone'                       => $this->phone,
            'gender'                      => $this->gender,
            'member_type'                 => $this->member_type,
            'photo_url'                   => $this->photo_url,
            'status'                      => $this->status,
            'payment_status'              => $this->payment_status,
            'display_status'              => $displayStatus,
            'membership_expiry'           => $this->membership_expiry?->toIso8601String(),
            'membership_expiry_formatted' => $this->membership_expiry?->format('d M Y'),
            'is_active'                   => $this->isActive(),
            'is_expired'                  => $this->isExpired(),
            'days_until_expiry'           => $this->daysUntilExpiry(),
            'membership_plan_name'        => $this->membershipPlan?->name ?? 'No Plan',
            'membership_plan_id'          => $this->membership_plan_id,
            'card_number'                 => $this->card_number,
            'qr_code_url'                 => $this->qr_code_url,
            'join_date'                   => $this->join_date?->format('d M Y'),
            'last_checkin'                => $this->last_checkin?->toIso8601String(),
            'last_checkin_formatted'      => $this->last_checkin?->format('d M Y H:i'),
            'has_checked_in_today'        => $this->hasCheckedInToday(),
            'last_checkin_today_time'     => $this->lastCheckinToday()?->check_in_time?->format('H:i'),
        ];
    }

    // ✅ TAMBAH Accessor untuk photo (pastikan ada)
    public function getPhotoUrlAttribute()
    {
        if ($this->photo && Storage::disk('public')->exists($this->photo)) {
            return Storage::url($this->photo);
        }
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="100%" height="100%" fill="#e5e7eb"/><circle cx="48" cy="36" r="18" fill="#9ca3af"/><rect x="18" y="60" width="60" height="24" rx="12" fill="#9ca3af"/></svg>';
        return 'data:image/svg+xml;utf8,' . urlencode($svg);
    }

    /**
     * Cek apakah member memiliki foto yang di-upload (bukan fallback SVG)
     */
    public function getHasPhotoAttribute(): bool
    {
        return !empty($this->photo) && Storage::disk('public')->exists($this->photo);
    }

    // ✅ TAMBAH Accessor untuk qr code
    public function getQrCodeUrlAttribute()
    {
        if ($this->qr_code_path && Storage::disk('public')->exists($this->qr_code_path)) {
            return Storage::url($this->qr_code_path);
        }
        return null;
    }

    // ✅ PERBAIKI isActive() method
    public function isActive()
    {
        return $this->status === 'active' && !$this->isExpired();
    }

    // ✅ TAMBAH isExpired() method
    public function isExpired()
    {
        if (!$this->membership_expiry) {
            return false;
        }
        return \Carbon\Carbon::parse($this->membership_expiry)->isPast();
    }

    // ✅ TAMBAH canCheckIn() method
    // public function canCheckIn()
    // {
    //     return $this->isActive() && !$this->isExpired();
    // }

    // ✅ TAMBAH daysUntilExpiry() method
    public function todayCheckInCount(): int
    {
        return MemberCheckin::where('member_id', $this->id)
            ->whereDate('check_in_time', today())
            ->count();
    }

    public function lastCheckinToday()
    {
        return MemberCheckin::where('member_id', $this->id)
            ->whereDate('check_in_time', today())
            ->latest('check_in_time')
            ->first();
    }
    public function daysUntilExpiry()
    {
        if (!$this->membership_expiry) {
            return null;
        }
        return (int) now()->diffInDays(\Carbon\Carbon::parse($this->membership_expiry), false);
    }

    // ✅ TAMBAH: Latest checkin
    public function latestCheckin()
    {
        return $this->hasOne(MemberCheckin::class)->latestOfMany();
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

    public function scopeNeedsRenewal($query, $days = 7)
    {
        return $query->where('status', 'active')
            ->where('membership_expiry', '<=', now()->addDays($days))
            ->where('membership_expiry', '>=', now());
    }

    // // Methods
    // public function isActive()
    // {
    //     return $this->status === 'active' && $this->membership_expiry >= now();
    // }

    // public function daysUntilExpiry()
    // {
    //     return now()->diffInDays($this->membership_expiry, false);
    // }

    /**
     * Generate unique member code
     */
    public function generateMemberCode()
    {
        $prefix = 'BG'; // Bandy Gym
        $year = date('y');
        $month = date('m');

        do {
            $random = str_pad(mt_rand(1, 9999), 4, '0', STR_PAD_LEFT);
            $code = $prefix . $year . $month . $random;
        } while (self::where('member_code', $code)->exists());

        return $code;
    }

    /**
     * Generate card number (jika berbeda dengan member_code)
     */
    public function generateCardNumber()
    {
        $prefix = 'BG';
        $year = date('y');

        do {
            $random = str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);
            $cardNumber = $prefix . $year . $random;
        } while (self::where('card_number', $cardNumber)->exists());

        return $cardNumber;
    }

    /**
     * Generate QR code string (untuk disimpan di database)
     */
    public function generateQRCodeString()
    {
        do {
            $qrCode = 'BG' . uniqid() . bin2hex(random_bytes(4));
        } while (self::where('qr_code', $qrCode)->exists());

        return strtoupper($qrCode);
    }

    /**
     * Generate and save QR code image (menggunakan Endroid QR Code)
     */
    public function getQRCodeImage()
    {
        try {
            $directory = storage_path('app/public/qrcodes');
            if (!file_exists($directory)) {
                mkdir($directory, 0777, true);
            }

            $qrData = json_encode([
                'member_id' => $this->id,
                'member_code' => $this->member_code,
                'name' => $this->name,
                'type' => 'bandy_gym_member',
                'timestamp' => time(),
            ]);

            $builder = new Builder(
                writer: new PngWriter(),
                writerOptions: [],
                validateResult: false,
                data: $qrData,
                encoding: new Encoding('UTF-8'),
                errorCorrectionLevel: ErrorCorrectionLevel::Low,
                size: 150,
                margin: 2,
                roundBlockSizeMode: RoundBlockSizeMode::Margin
            );

            $result = $builder->build();

            $filename = "member-{$this->id}-{$this->member_code}.png";
            $path = "qrcodes/{$filename}";

            Storage::disk('public')->put($path, $result->getString());

            $this->update(['qr_code_path' => $path]);

            return $path;

        } catch (\Exception $e) {
            Log::error('Failed to generate QR code for member ' . $this->id . ': ' . $e->getMessage());
            return $this->createSimpleQRCode();
        }
    }

    /**
     * Fallback QR code generation menggunakan GD library
     */
    private function createSimpleQRCode()
    {
        $size = 300;
        $image = imagecreatetruecolor($size, $size);

        // White background
        $white = imagecolorallocate($image, 255, 255, 255);
        $black = imagecolorallocate($image, 0, 0, 0);

        imagefill($image, 0, 0, $white);

        // Create simple pattern (bukan QR sebenarnya, tapi placeholder)
        for ($i = 0; $i < 10; $i++) {
            $x1 = rand(0, $size);
            $y1 = rand(0, $size);
            $x2 = rand(0, $size);
            $y2 = rand(0, $size);
            imageline($image, $x1, $y1, $x2, $y2, $black);
        }

        // Add text
        $text = "BG-" . $this->member_code;
        $fontSize = 5;
        $textWidth = imagefontwidth($fontSize) * strlen($text);
        $x = ($size - $textWidth) / 2;
        $y = $size / 2;

        imagestring($image, $fontSize, $x, $y, $text, $black);

        // Save image
        $directory = storage_path('app/public/qrcodes');
        if (!file_exists($directory)) {
            mkdir($directory, 0777, true);
        }

        $filename = "member-{$this->id}-simple.png";
        $path = "qrcodes/{$filename}";
        $fullPath = storage_path("app/public/{$path}");

        imagepng($image, $fullPath);
        imagedestroy($image);

        $this->update(['qr_code_path' => $path]);

        return $path;
    }

    /**
     * Get photo URL (helper untuk view)
     */
    // public function getPhotoUrlAttribute()
    // {
    //     if ($this->photo && Storage::exists('public/' . $this->photo)) {
    //         return Storage::url($this->photo);
    //     }

    //     // Return default avatar
    //     return asset('images/default-avatar.png');
    // }

    /**
     * Get QR code URL (helper untuk view)
     */
    // public function getQrCodeUrlAttribute()
    // {
    //     if ($this->qr_code_path && Storage::exists('public/' . $this->qr_code_path)) {
    //         return Storage::url($this->qr_code_path);
    //     }

    //     return null;
    // }

    /**
     * Boot method untuk auto-generate data
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-generate member code saat create
        static::creating(function ($member) {
            if (!$member->member_code) {
                $member->member_code = $member->generateMemberCode();
            }

            if (!$member->card_number) {
                $member->card_number = $member->generateCardNumber();
            }

            // Set default status: pending sampai pembayaran selesai
            if (!$member->status) {
                $member->status = 'pending';
            }

            // Set join date jika tidak ada
            if (!$member->join_date) {
                $member->join_date = now();
            }
        });

        // Generate QR code setelah member dibuat
        static::created(function ($member) {
            // QR code image generation disabled on create to avoid heavy memory usage
        });

        // Update QR code jika member_code berubah
        static::updated(function ($member) {
            if ($member->isDirty('member_code')) {
                try {
                    $member->getQRCodeImage();
                } catch (\Exception $e) {
                    Log::error('Failed to update QR code: ' . $e->getMessage());
                }
            }
        });
    }
}
