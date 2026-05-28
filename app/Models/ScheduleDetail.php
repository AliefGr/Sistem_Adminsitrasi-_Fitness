<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScheduleDetail extends Model
{
    protected $fillable = [
        'workout_schedule_id',
        'exercise_id',
        'hari',
        'urutan',
        'jumlah_set',
        'jumlah_rep',
        'durasi_detik',
        'istirahat_detik',
    ];

    protected $casts = [
        'urutan'          => 'integer',
        'jumlah_set'      => 'integer',
        'jumlah_rep'      => 'integer',
        'durasi_detik'    => 'integer',
        'istirahat_detik' => 'integer',
    ];

    public function workoutSchedule(): BelongsTo
    {
        return $this->belongsTo(WorkoutSchedule::class);
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }

    /**
     * Format durasi yang mudah dibaca.
     */
    public function getDurasiFormatAttribute(): ?string
    {
        if (!$this->durasi_detik) return null;
        $menit = intdiv($this->durasi_detik, 60);
        $detik = $this->durasi_detik % 60;

        if ($menit > 0 && $detik > 0) return "{$menit} menit {$detik} detik";
        if ($menit > 0)               return "{$menit} menit";
        return "{$detik} detik";
    }

    /**
     * Format istirahat yang mudah dibaca.
     */
    public function getIstirahatFormatAttribute(): string
    {
        $menit = intdiv($this->istirahat_detik, 60);
        $detik = $this->istirahat_detik % 60;
        return $menit > 0 ? "{$menit} menit {$detik} detik" : "{$detik} detik";
    }

    /**
     * Representasi reps/durasi yang ditampilkan.
     */
    public function getVolumeAttribute(): string
    {
        if ($this->durasi_detik) {
            return "{$this->jumlah_set} set × {$this->getDurasiFormatAttribute()}";
        }
        return "{$this->jumlah_set} set × {$this->jumlah_rep} rep";
    }
}
