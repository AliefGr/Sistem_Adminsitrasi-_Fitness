<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FcRule extends Model
{
    protected $fillable = [
        'kode_rule',
        'tujuan',
        'level',
        'hari_min',
        'hari_max',
        'nama_program',
        'deskripsi',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'hari_min'  => 'integer',
        'hari_max'  => 'integer',
    ];

    public function workoutSchedules(): HasMany
    {
        return $this->hasMany(WorkoutSchedule::class);
    }

    /**
     * Label tujuan yang ramah pengguna.
     */
    public function getTujuanLabelAttribute(): string
    {
        return match($this->tujuan) {
            'turun_bb'       => 'Turun Berat Badan',
            'naik_otot'      => 'Naik Otot',
            'jaga_kebugaran' => 'Jaga Kebugaran',
            default          => $this->tujuan,
        };
    }

    /**
     * Label level yang ramah pengguna.
     */
    public function getLevelLabelAttribute(): string
    {
        return match($this->level) {
            'semua'    => 'Semua Level',
            default    => ucfirst($this->level),
        };
    }

    /**
     * Rentang hari yang ditampilkan.
     */
    public function getHariRangeAttribute(): string
    {
        return $this->hari_min === $this->hari_max
            ? "{$this->hari_min} hari"
            : "{$this->hari_min}–{$this->hari_max} hari";
    }

    /**
     * Scope hanya rules aktif.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
