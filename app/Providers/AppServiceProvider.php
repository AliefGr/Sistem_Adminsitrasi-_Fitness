<?php

namespace App\Providers;

use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use App\Listeners\UpdateLastLogin;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Implicitly grant "super-admin" role all permissions
        // This works in the app by using gate-related functions like auth()->user->can() and @can()
        Gate::before(function ($user, $ability) {
            return $user->hasRole('super-admin') ? true : null;
        });

        // Track last login + log aktivitas
        Event::listen(Login::class, UpdateLastLogin::class);

        // Log logout
        Event::listen(Logout::class, function (Logout $event) {
            ActivityLogger::log(
                action:      'logout',
                module:      'auth',
                description: 'Logout dari sistem',
            );
        });
    }
}
