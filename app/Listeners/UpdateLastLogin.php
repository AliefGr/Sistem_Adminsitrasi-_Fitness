<?php

namespace App\Listeners;

use App\Services\ActivityLogger;
use Illuminate\Auth\Events\Login;

class UpdateLastLogin
{
    public function handle(Login $event): void
    {
        $user = $event->user;

        // Update last_login_at
        $user->timestamps = false;
        $user->update(['last_login_at' => now()]);
        $user->timestamps = true;

        // Log aktivitas login
        ActivityLogger::log(
            action:      'login',
            module:      'auth',
            description: "Login ke sistem dari IP " . request()->ip(),
            subject:     null,
            properties:  null,
        );
    }
}
