<?php

namespace App\Listeners;

use App\Services\ActivityLogger;
use Illuminate\Auth\Events\Logout;

class LogLogout
{
    /**
     * Handle the event.
     */
    public function handle(Logout $event): void
    {
        if ($event->user) {
            ActivityLogger::log(
                action:      'logout',
                module:      'auth',
                description: "Logout dari sistem",
                subject:     null,
                properties:  null,
            );
        }
    }
}
