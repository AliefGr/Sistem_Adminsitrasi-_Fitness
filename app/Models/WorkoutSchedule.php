<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutSchedule extends Model
{
    protected $fillable = [
        'member_id',
        'fc_rule_id',
        'nama_program',
        'tanggal_mulai',
        'tanggal_selesai',
        'status',
    ];

    protected $casts = [
        'tanggal_mulai'    => 'date',
        'tanggal_selesai'  => 'date',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function fcRule(): BelongsTo
    {
        return $this->belongsTo(FcRule::class);
    }

    public function scheduleDetails(): HasMany
    {
        return $this->hasMany(ScheduleDetail::class);
    }

    public function workoutLogs(): HasMany
    {
        return $this->hasMany(WorkoutLog::class);
    }

    public function memberCheckins(): HasMany
    {
        return $this->hasMany(MemberCheckin::class);
    }

    /**
     * Scope hanya jadwal aktif.
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'aktif');
    }

    /**
     * Hitung total sesi latihan (hari unik yang ada exercise-nya).
     */
    public function getTotalSesiAttribute(): int
    {
        return $this->scheduleDetails()->distinct('hari')->count('hari');
    }

    /**
     * Hitung sesi yang sudah selesai.
     */
    public function getSesiSelesaiAttribute(): int
    {
        return $this->workoutLogs()->where('status', 'selesai')->count();
    }

    /**
     * Hitung persentase penyelesaian.
     */
    public function getPersentaseSelesaiAttribute(): int
    {
        $total = $this->workoutLogs()->count();
        if ($total === 0) return 0;
        $selesai = $this->workoutLogs()->where('status', 'selesai')->count();
        return (int) round(($selesai / $total) * 100);
    }

    /**
     * Label status yang ramah pengguna.
     */
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'aktif'       => 'Aktif',
            'selesai'     => 'Selesai',
            'dibatalkan'  => 'Dibatalkan',
            default       => $this->status,
        };
    }

    /**
     * Daftar hari latihan yang unik.
     */
    public function getHariLatihanAttribute(): array
    {
        return $this->scheduleDetails()
            ->distinct('hari')
            ->pluck('hari')
            ->toArray();
    }
}
