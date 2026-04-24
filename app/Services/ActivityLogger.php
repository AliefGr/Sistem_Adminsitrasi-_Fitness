<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class ActivityLogger
{
    /**
     * Log sebuah aksi user yang sedang login.
     *
     * @param  string      $action      create|update|delete|login|logout|other
     * @param  string      $module      member|kasir|payment|plan|user|report|auth|system
     * @param  string      $description Kalimat ringkasan yang mudah dibaca manusia
     * @param  object|null $subject     Model target (opsional)
     * @param  array|null  $properties  ['before' => [...], 'after' => [...]]
     */
    public static function log(
        string  $action,
        string  $module,
        string  $description,
        ?object $subject    = null,
        ?array  $properties = null
    ): void {
        try {
            $user = Auth::user();

            ActivityLog::create([
                'user_id'      => $user?->id,
                'user_name'    => $user?->name ?? 'System',
                'user_role'    => $user?->roles?->first()?->name ?? 'unknown',
                'action'       => $action,
                'module'       => $module,
                'description'  => $description,
                'subject_type' => $subject ? get_class($subject) : null,
                'subject_id'   => $subject?->id,
                'properties'   => $properties,
                'ip_address'   => Request::ip(),
                'user_agent'   => substr(Request::userAgent() ?? '', 0, 255),
                'created_at'   => now(),
            ]);
        } catch (\Throwable $e) {
            // Jangan biarkan kegagalan logging mengganggu request utama
            \Illuminate\Support\Facades\Log::warning('ActivityLogger failed: ' . $e->getMessage());
        }
    }
}
