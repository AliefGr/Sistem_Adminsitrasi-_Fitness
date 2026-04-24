<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class ActivityLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id', 'user_name', 'user_role',
        'action', 'module', 'description',
        'subject_type', 'subject_id', 'properties',
        'ip_address', 'user_agent', 'created_at',
    ];

    protected $casts = [
        'properties' => 'array',
        'created_at' => 'datetime',
    ];

    // ── Relations ────────────────────────────────────────────────
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ── Scopes ───────────────────────────────────────────────────
    public function scopeByAction(Builder $q, ?string $action): Builder
    {
        return $action ? $q->where('action', $action) : $q;
    }

    public function scopeByModule(Builder $q, ?string $module): Builder
    {
        return $module ? $q->where('module', $module) : $q;
    }

    public function scopeByRole(Builder $q, ?string $role): Builder
    {
        return $role ? $q->where('user_role', $role) : $q;
    }

    public function scopeByUser(Builder $q, ?int $userId): Builder
    {
        return $userId ? $q->where('user_id', $userId) : $q;
    }

    public function scopeInDateRange(Builder $q, ?string $start, ?string $end): Builder
    {
        if ($start) $q->whereDate('created_at', '>=', $start);
        if ($end)   $q->whereDate('created_at', '<=', $end);
        return $q;
    }

    // ── Helpers ──────────────────────────────────────────────────
    public static function actions(): array
    {
        return ['create', 'update', 'delete', 'login', 'logout', 'other'];
    }

    public static function modules(): array
    {
        return ['member', 'kasir', 'payment', 'plan', 'user', 'report', 'auth', 'system'];
    }
}
