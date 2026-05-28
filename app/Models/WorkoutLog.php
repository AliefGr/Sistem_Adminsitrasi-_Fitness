<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutLog extends Model
{
    protected $fillable = [
        'member_id',
        'workout_schedule_id',
        'hari',
        'tanggal',
        'status',
        'catatan',
    ];

    protected $casts = [
        'tanggal' => 'date',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function workoutSchedule(): BelongsTo
    {
        return $this->belongsTo(WorkoutSchedule::class);
    }

    /**
     * Label status yang ramah pengguna.
     */
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'selesai'  => 'Selesai',
            'dilewati' => 'Dilewati',
            default    => $this->status,
        };
    }

    /**
     * Scope log hari ini.
     */
    public function scopeToday($query)
    {
        return $query->where('tanggal', today());
    }

    /**
     * Scope berdasarkan status.
     */
    public function scopeSelesai($query)
    {
        return $query->where('status', 'selesai');
    }
}
