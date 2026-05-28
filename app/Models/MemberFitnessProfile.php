<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MemberFitnessProfile extends Model
{
    protected $fillable = [
        'member_id',
        'tujuan',
        'level',
        'usia',
        'berat_badan',
        'tinggi_badan',
        'hari_tersedia',
    ];

    protected $casts = [
        'berat_badan'   => 'decimal:2',
        'tinggi_badan'  => 'decimal:2',
        'usia'          => 'integer',
        'hari_tersedia' => 'integer',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /**
     * Label tujuan yang ramah pengguna.
     */
    public function getTujuanLabelAttribute(): string
    {
        return match($this->tujuan) {
            'turun_bb'        => 'Turun Berat Badan',
            'naik_otot'       => 'Naik Otot',
            'jaga_kebugaran'  => 'Jaga Kebugaran',
            default           => $this->tujuan,
        };
    }

    /**
     * Label level yang ramah pengguna.
     */
    public function getLevelLabelAttribute(): string
    {
        return ucfirst($this->level);
    }

    /**
     * Hitung BMI.
     */
    public function getBmiAttribute(): float
    {
        if ($this->tinggi_badan <= 0) return 0;
        $heightM = $this->tinggi_badan / 100;
        return round($this->berat_badan / ($heightM * $heightM), 1);
    }
}
