<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )

     ->withMiddleware(function (Middleware $middleware) {
        //
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })
    ->withSchedule(function (Illuminate\Console\Scheduling\Schedule $schedule) {
        // ✅ CHECK MEMBERSHIP RENEWAL - Daily at 9 AM
        $schedule->command('membership:check-renewal')
            ->dailyAt('09:00')
            ->timezone('Asia/Jakarta')
            ->environments(['production', 'staging'])
            ->withoutOverlapping()
            ->appendOutputTo(storage_path('logs/scheduler.log'))
            ->description('Check and send membership renewal reminders');
            
        // For development/testing, run every 5 minutes
        if (app()->environment('local')) {
            $schedule->command('membership:check-renewal')
                ->everyFiveMinutes()
                ->withoutOverlapping()
                ->appendOutputTo(storage_path('logs/scheduler-dev.log'))
                ->description('[DEV] Check membership renewal reminders');
        }
        
        // Clean old notifications every Monday at 08:00
        $schedule->command('model:prune', [
            '--model' => [\App\Models\Notification::class],
        ])->weeklyOn(1, '08:00') // Monday at 8 AM
          ->description('Clean up old notification records');
    })

    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
        ]);
        
    })

    // ->withSchedule(function (Schedule $schedule) {
    // $schedule->command('membership:check-renewal')
    //     ->dailyAt('09:00')
    //     ->timezone('Asia/Jakarta');
    // })

    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
