<?php

namespace App\Providers;

use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use App\Listeners\UpdateLastLogin;
use App\Services\ActivityLogger;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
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
