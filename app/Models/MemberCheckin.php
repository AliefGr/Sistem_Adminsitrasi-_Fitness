<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MemberCheckin extends Model
{
    use HasFactory;

    protected $fillable = [
        'member_id',
        'staff_id',
        'check_in_method',
        'card_number',
        'check_in_time',
        'notes',
        'workout_schedule_id',
    ];

    protected $casts = [
        'check_in_time' => 'datetime',
    ];

    // Relationships
    public function member()
    {
        return $this->belongsTo(Member::class);
    }

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function workoutSchedule()
    {
        return $this->belongsTo(WorkoutSchedule::class);
    }

    // Method untuk Inertia
    public function toInertiaArray()
    {
        return [
            'id' => $this->id,
            'member_name' => $this->member->name,
            'member_code' => $this->member->member_code,
            'staff_name' => $this->staff->name,
            'check_in_method' => $this->check_in_method,
            'check_in_time' => $this->check_in_time->format('Y-m-d H:i:s'),
            'check_in_time_formatted' => $this->check_in_time->format('d M Y H:i'),
            'card_number' => $this->card_number,
            'notes' => $this->notes,
        ];
    }
}