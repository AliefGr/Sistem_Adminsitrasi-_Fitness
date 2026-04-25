<?php

use Illuminate\Support\Facades\Schedule;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');


// Schedule::command('membership:check-renewal')
//     ->dailyAt('09:00')
//     ->timezone('Asia/Jakarta');

Schedule::command('activity-log:cleanup --days=90')->monthly();